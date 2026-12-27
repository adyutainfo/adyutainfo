import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { PRODUCTION_SITE_URL } from './site-url.mjs';
import { isVerificationHtml } from './is-verification-html.mjs';

const root = path.resolve('dist');
const failures = [];
let pagesChecked = 0;
let jsonLdChecked = 0;
let socialImagesChecked = 0;
let rasterFallbackChecked = false;
const canonicalUrls = new Set();
const canonicalOwners = new Map();
const descriptionOwners = new Map();
let robotsSitemapUrl = null;

try {
  await stat(root);
} catch {
  console.error('SEO output check failed: "dist" does not exist. Run the Astro build first.');
  process.exit(1);
}

const files = await walk(root);
const pages = files.filter((file) => file.endsWith('.html') && !isVerificationHtml(file, root));
if (pages.length === 0) failures.push('No HTML pages found in build output.');

for (const file of pages) {
  const html = await readFile(file, 'utf8');
  const page = path.relative(root, file).split(path.sep).join('/');
  pagesChecked++;

  const titleTags = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titleTags.length !== 1) failures.push(`${page}: expected exactly one <title>, found ${titleTags.length}`);
  const titleText = decodeHtmlEntities(titleTags[0]?.[1].replace(/<[^>]*>/g, '')).trim();
  if (!titleText) failures.push(`${page}: <title> must not be empty`);
  const titleParts = titleText.split(' | ');
  const suffix = titleParts.at(-1);
  if (titleParts.length > 1 && suffix && titleParts.slice(0, -1).join(' | ').includes(suffix)) {
    failures.push(`${page}: document title repeats its final suffix`);
  }

  const noindex = /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\b(?:noindex|none)\b)[^>]*>/i.test(html);

  const descriptionTags = (html.match(/<meta\b[^>]*>/gi) ?? [])
    .filter((tag) => getAttr(tag, 'name')?.toLowerCase() === 'description');
  if (descriptionTags.length !== 1) {
    failures.push(`${page}: expected exactly one meta description, found ${descriptionTags.length}`);
  }
  const description = descriptionTags.length === 1
    ? decodeHtmlEntities(getAttr(descriptionTags[0], 'content') ?? '').trim()
    : null;
  if (descriptionTags.length === 1 && !description) failures.push(`${page}: meta description must not be empty`);
  if (description && !noindex) {
    const normalizedDescription = description.replace(/\s+/g, ' ').toLocaleLowerCase('id-ID');
    const previousPage = descriptionOwners.get(normalizedDescription);
    if (previousPage && previousPage !== page) {
      failures.push(`${page}: meta description duplicates ${previousPage}`);
    } else {
      descriptionOwners.set(normalizedDescription, page);
    }
  }

  const ogTitle = findMeta(html, 'property', 'og:title');
  const twitterTitle = findMeta(html, 'name', 'twitter:title');
  const ogDescription = findMeta(html, 'property', 'og:description');
  const twitterDescription = findMeta(html, 'name', 'twitter:description');
  if (ogTitle !== titleText) failures.push(`${page}: og:title must match title`);
  if (twitterTitle !== titleText) failures.push(`${page}: twitter:title must match title`);
  if (description && ogDescription !== description) failures.push(`${page}: og:description must match meta description`);
  const ogImage = findMeta(html, 'property', 'og:image');
  const twitterImage = findMeta(html, 'name', 'twitter:image');

  const canonicals = [...html.matchAll(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi)];
  if (noindex && canonicals.length > 0) {
    failures.push(`${page}: noindex page must not include a canonical link`);
  } else if (!noindex && canonicals.length !== 1) {
    failures.push(`${page}: expected exactly one canonical link, found ${canonicals.length}`);
  }

  const canonicalTag = canonicals[0]?.[0];
  const canonicalHref = canonicalTag ? getAttr(canonicalTag, 'href')?.trim() : null;
  if (!noindex && canonicals.length === 1 && !canonicalHref) {
    failures.push(`${page}: canonical link must have a non-empty href`);
  }
  if (!noindex && canonicalHref && isAbsoluteHttpUrl(canonicalHref)) {
    const previousPage = canonicalOwners.get(canonicalHref);
    if (previousPage && previousPage !== page) {
      failures.push(`${page}: canonical URL is already assigned to ${previousPage}: ${canonicalHref}`);
    } else {
      canonicalOwners.set(canonicalHref, page);
    }
    canonicalUrls.add(canonicalHref);
  }
  if (canonicalHref && !isAbsoluteHttpUrl(canonicalHref)) {
    failures.push(`${page}: canonical URL must be absolute HTTP(S): ${canonicalHref}`);
  }
  const ogUrl = findMeta(html, 'property', 'og:url');
  if (canonicalHref && ogUrl && canonicalHref !== ogUrl) {
    failures.push(`${page}: og:url does not match canonical URL`);
  }

  for (const [attribute, value] of [
    ['property', 'og:title'],
    ['property', 'og:description'],
    ['property', 'og:url'],
    ['property', 'og:image'],
    ['name', 'twitter:card'],
    ['name', 'twitter:title'],
    ['name', 'twitter:description'],
    ['name', 'twitter:image'],
  ]) {
    const matchingTags = (html.match(/<meta\b[^>]*>/gi) ?? [])
      .filter((tag) => getAttr(tag, attribute)?.toLowerCase() === value.toLowerCase());
    if (matchingTags.length === 0) {
      failures.push(`${page}: missing ${value} metadata`);
    } else if (matchingTags.length > 1) {
      failures.push(`${page}: expected exactly one ${value} metadata tag, found ${matchingTags.length}`);
    } else if (!decodeHtmlEntities(getAttr(matchingTags[0], 'content') ?? '').trim()) {
      failures.push(`${page}: ${value} metadata content must not be empty`);
    }
  }

  const canonicalOrigin = canonicalHref && isAbsoluteHttpUrl(canonicalHref) ? new URL(canonicalHref).origin : null;
  for (const [label, imageUrlValue] of [
    ['og:image', findMeta(html, 'property', 'og:image')],
    ['twitter:image', findMeta(html, 'name', 'twitter:image')],
  ]) {
    if (imageUrlValue && !/\.(png|jpe?g|webp|gif)$/i.test(imageUrlValue.split(/[?#]/)[0])) {
      failures.push(`${page}: ${label} must be a raster image (PNG/JPEG/WebP/GIF); social crawlers do not render SVG: ${imageUrlValue}`);
    }
    if (!imageUrlValue || !canonicalOrigin) continue;
    try {
      const imageUrl = new URL(imageUrlValue, canonicalHref);
      if (imageUrl.origin !== canonicalOrigin) continue;
      const pathname = decodeURIComponent(imageUrl.pathname);
      const imagePath = path.resolve(root, `.${pathname}`);
      if (!imagePath.startsWith(root + path.sep)) {
        failures.push(`${page}: ${label} path escapes build output: ${imageUrlValue}`);
      } else {
        try {
          if (!(await stat(imagePath)).isFile()) failures.push(`${page}: ${label} file is missing: ${imageUrlValue}`);
          else socialImagesChecked++;
        } catch {
          failures.push(`${page}: ${label} file is missing: ${imageUrlValue}`);
        }
      }
    } catch {
      failures.push(`${page}: invalid ${label} URL: ${imageUrlValue}`);
    }
  }

  const jsonLdBlocks = [...html.matchAll(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)];
  const pageJsonLdObjects = [];
  for (const block of jsonLdBlocks) {
    try {
      const data = JSON.parse(block[1]);
      jsonLdChecked++;
      validateJsonLd(data, page, failures);
      collectJsonLdObjects(data, pageJsonLdObjects);
    } catch (error) {
      failures.push(`${page}: invalid JSON-LD (${error instanceof Error ? error.message : String(error)})`);
    }
  }
  const webPageNode = pageJsonLdObjects.find((node) =>
    node['@type'] === 'WebPage' || (Array.isArray(node['@type']) && node['@type'].includes('WebPage'))
  );
  if (!webPageNode || webPageNode.name !== titleText) failures.push(`${page}: JSON-LD WebPage.name must match title`);
  if (!webPageNode || webPageNode.description !== description) failures.push(`${page}: JSON-LD WebPage.description must match meta description`);

  const expectedTermsByPage = {
    'layanan/konsultasi-perizinan-lingkungan/index.html': [
      'Perizinan Lingkungan',
      'Konsultan Perizinan Lingkungan',
    ],
    'layanan/laboratorium-lingkungan/index.html': [
      'Laboratorium Lingkungan',
    ],
    'layanan/pemantauan-kualitas-air-limbah/index.html': [
      'Pemantauan Kualitas Air Limbah',
    ],
    'layanan/riksa-uji-k3-lingkungan-kerja/index.html': [
      'Riksa Uji K3 Lingkungan Kerja',
    ],
    'layanan/biomonitoring/index.html': [
      'Biomonitoring Paparan Bahan Kimia',
    ],
    'layanan/greenship-building-assessment/index.html': [
      'Greenship',
    ],
    'layanan/rohs-soc-test/index.html': [
      'RoHS',
      'Substances of Concern (SoC)',
    ],
    'layanan/konsultasi-perizinan-lingkungan/amdal/index.html': [
      'Analisis Mengenai Dampak Lingkungan (AMDAL)',
    ],
    'layanan/konsultasi-perizinan-lingkungan/ukl-upl/index.html': [
      'Upaya Pengelolaan Lingkungan dan Upaya Pemantauan Lingkungan (UKL–UPL)',
    ],
    'layanan/konsultasi-perizinan-lingkungan/persetujuan-teknis-air-limbah/index.html': [
      'Persetujuan Teknis Air Limbah',
    ],
    'layanan/laboratorium-lingkungan/uji-air-limbah/index.html': [
      'Pengujian Air Limbah',
    ],
    'layanan/laboratorium-lingkungan/uji-kualitas-air/index.html': [
      'Pengujian Kualitas Air',
    ],
    'layanan/laboratorium-lingkungan/uji-udara-ambien/index.html': [
      'Udara Ambien',
    ],
    'layanan/laboratorium-lingkungan/uji-emisi-cerobong/index.html': [
      'Emisi Cerobong',
    ],
    'layanan/laboratorium-lingkungan/uji-kebisingan-getaran/index.html': [
      'Kebisingan dan Getaran Lingkungan',
    ],
    'layanan/riksa-uji-k3-lingkungan-kerja/faktor-fisika/iklim-kerja/index.html': [
      'Iklim kerja',
      'Tekanan panas',
      'Tekanan dingin',
      'ISBB / WBGT',
      'Aklimatisasi',
    ],
  };
  const expectedTerms = expectedTermsByPage[page];
  if (expectedTerms) {
    const definedTerms = pageJsonLdObjects.filter((item) => item['@type'] === 'DefinedTerm');
    if (definedTerms.length !== expectedTerms.length) {
      failures.push(`${page}: expected exactly ${expectedTerms.length} DefinedTerm JSON-LD nodes, found ${definedTerms.length}`);
    }
    for (const name of expectedTerms) {
      const term = definedTerms.find((item) => item.name === name);
      if (!term) failures.push(`${page}: missing DefinedTerm JSON-LD for "${name}"`);
      else {
        if (typeof term.description !== 'string' || !term.description.trim()) failures.push(`${page}: DefinedTerm "${name}" must have a non-empty description`);
        if ('inLanguage' in term) failures.push(`${page}: DefinedTerm "${name}" must not have inLanguage (not valid for DefinedTerm)`);
      }
    }
  }
}

const socialFallbacks = [
  { path: 'images/og-default.webp', type: 'WEBP' },
  { path: 'images/og-default.svg', type: 'SVG' },
];
for (const fallback of socialFallbacks) {
  const target = path.join(root, fallback.path);
  try {
    const info = await stat(target);
    if (!info.isFile()) { failures.push(`Missing social image fallback: ${fallback.path}`); continue; }
    if (fallback.type === 'WEBP') rasterFallbackChecked = true;
  } catch { failures.push(`Missing social image fallback: ${fallback.path}`); }
}

for (const requiredFile of ['robots.txt', 'sitemap.xml']) {
  const target = path.join(root, requiredFile);
  try {
    if (!(await stat(target)).isFile()) failures.push(`Missing generated ${requiredFile}`);
  } catch {
    failures.push(`Missing generated ${requiredFile}`);
  }
}

try {
  const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
  const sitemapDirectives = [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gim)];
  if (sitemapDirectives.length !== 1) {
    failures.push(`robots.txt must declare exactly one Sitemap URL, found ${sitemapDirectives.length}.`);
  }
  for (const [, sitemapValue] of sitemapDirectives) {
    if (!isAbsoluteHttpUrl(sitemapValue)) {
      failures.push(`robots.txt Sitemap URL must be absolute HTTP(S): ${sitemapValue}`);
      continue;
    }
    robotsSitemapUrl = new URL(sitemapValue);
    if (!robotsSitemapUrl.pathname.endsWith('/sitemap.xml')) {
      failures.push(`robots.txt Sitemap URL must point to sitemap.xml: ${sitemapValue}`);
    }
  }
} catch {
  // Missing file is already reported above.
}

try {
  const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
  if (!sitemap.includes('<urlset') || !sitemap.includes('</urlset>')) failures.push('sitemap.xml has an invalid urlset envelope.');
  const locations = [...sitemap.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)];
  if (locations.length === 0) failures.push('sitemap.xml contains no <loc> entries.');
  for (const [, rawLastmod] of sitemap.matchAll(/<lastmod>([\s\S]*?)<\/lastmod>/gi)) {
    const lastmod = decodeXml(rawLastmod.trim());
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(lastmod) || Number.isNaN(Date.parse(lastmod)) || new Date(lastmod).toISOString().replace(/\.000Z$/, 'Z') !== lastmod) {
      failures.push(`sitemap.xml lastmod must be a valid UTC timestamp with second precision: ${lastmod}`);
    }
  }
  const seenLocations = new Set();
  const sitemapOrigins = new Set();
  for (const [, location] of locations) {
    const decodedLocation = decodeXml(location.trim());
    if (!isAbsoluteHttpUrl(decodedLocation)) {
      failures.push(`sitemap.xml contains a non-absolute URL: ${location}`);
      continue;
    }
    let sitemapUrl;
    try {
      sitemapUrl = new URL(decodedLocation);
    } catch {
      failures.push(`sitemap.xml contains an invalid URL: ${location}`);
      continue;
    }
    if (seenLocations.has(sitemapUrl.href)) failures.push(`sitemap.xml contains a duplicate URL: ${sitemapUrl.href}`);
    seenLocations.add(sitemapUrl.href);
    sitemapOrigins.add(sitemapUrl.origin);
    if (canonicalUrls.size > 0 && !canonicalUrls.has(sitemapUrl.href)) {
      failures.push(`sitemap.xml URL has no matching indexable page canonical: ${sitemapUrl.href}`);
    }
  }
  for (const canonicalUrl of canonicalUrls) {
    if (!seenLocations.has(canonicalUrl)) failures.push(`Indexable page canonical is missing from sitemap.xml: ${canonicalUrl}`);
  }
  if (sitemapOrigins.size > 1) failures.push('sitemap.xml URLs must all use the same origin.');
  if (robotsSitemapUrl && sitemapOrigins.size === 1 && robotsSitemapUrl.origin !== [...sitemapOrigins][0]) {
    failures.push('robots.txt Sitemap URL origin does not match sitemap.xml URL origin.');
  }
  if (robotsSitemapUrl && canonicalUrls.size > 0) {
    const canonicalOrigins = new Set([...canonicalUrls].map((url) => new URL(url).origin));
    if (canonicalOrigins.size === 1 && robotsSitemapUrl.origin !== [...canonicalOrigins][0]) {
      failures.push('robots.txt Sitemap URL origin does not match the indexable page canonical origin.');
    }
  }
  if (sitemapOrigins.size === 1 && canonicalUrls.size > 0) {
    const canonicalOrigins = new Set([...canonicalUrls].map((url) => new URL(url).origin));
    if (canonicalOrigins.size === 1 && !canonicalOrigins.has([...sitemapOrigins][0])) {
      failures.push('sitemap.xml origin does not match the indexable page canonical origin.');
    }
  }
} catch {
  // Missing file is already reported above.
}

// Build produksi tidak boleh memakai origin placeholder (localhost/.lan/.example).
// Kegagalan ini senyap karena semua pemeriksaan lain hanya menguji konsistensi origin, bukan kebenarannya.
if (process.env.VERCEL_ENV === 'production' || process.env.REQUIRE_PUBLIC_SITE_URL === '1') {
  const placeholderHosts = new Set();
  for (const url of [...canonicalUrls, ...(robotsSitemapUrl ? [robotsSitemapUrl.href] : [])]) {
    const { hostname } = new URL(url);
    if (hostname === 'localhost' || hostname === '127.0.0.1' || /\.(lan|local|localhost|invalid|test|example)$/i.test(hostname)) placeholderHosts.add(hostname);
  }
  if (placeholderHosts.size > 0) {
    failures.push(`Production build uses a placeholder site origin (${[...placeholderHosts].join(', ')}). Set SITE_URL to the public URL (or expose VERCEL_PROJECT_PRODUCTION_URL) before deploying.`);
  }
  if (process.env.VERCEL_ENV === 'production' && robotsSitemapUrl?.origin !== new URL(PRODUCTION_SITE_URL).origin) {
    failures.push(`Production build must use ${PRODUCTION_SITE_URL} for canonical URLs and sitemap.xml. Check SITE_URL in the hosting environment.`);
  }
}

if (failures.length) {
  console.error(`SEO output check failed: ${failures.length} issue(s) across ${pagesChecked} HTML pages.\n`);
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`SEO output check passed: ${pagesChecked} HTML pages, ${jsonLdChecked} valid JSON-LD blocks, ${socialImagesChecked} local social images, ${rasterFallbackChecked ? 'WebP and SVG social fallbacks' : 'social fallback validation incomplete'}, robots.txt, and sitemap.xml.`);
}

function collectJsonLdObjects(value, output) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectJsonLdObjects(item, output));
    return;
  }
  if (!value || typeof value !== 'object') return;
  output.push(value);
  if (Array.isArray(value['@graph'])) value['@graph'].forEach((item) => collectJsonLdObjects(item, output));
}

function validateJsonLd(data, page, failures) {
  const objects = [];
  const visit = (value) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;
    objects.push(value);
    if (Array.isArray(value['@graph'])) value['@graph'].forEach(visit);
  };
  visit(data);
  if (objects.length === 0) {
    failures.push(`${page}: JSON-LD must contain an object or array of objects`);
    return;
  }

  for (const item of objects) {
    // Skip container objects that only have @context/@graph (structural wrappers)
    const keys = Object.keys(item).filter((k) => !k.startsWith('@'));
    if (keys.length === 0) continue;

    const typeValue = item['@type'];
    const types = Array.isArray(typeValue) ? typeValue : [typeValue];
    if (!types.some((type) => typeof type === 'string')) {
      failures.push(`${page}: JSON-LD object is missing a valid @type`);
      continue;
    }
    if (types.some((type) => ['Article', 'BlogPosting', 'TechArticle', 'NewsArticle'].includes(type))) {
      for (const key of ['headline', 'datePublished', 'mainEntityOfPage', 'url']) {
        if (!item[key]) failures.push(`${page}: Article JSON-LD is missing required field "${key}"`);
      }
      if (item.datePublished && !Number.isFinite(Date.parse(item.datePublished))) {
        failures.push(`${page}: Article JSON-LD has an invalid datePublished value`);
      }
      if (item.dateModified && !Number.isFinite(Date.parse(item.dateModified))) {
        failures.push(`${page}: Article JSON-LD has an invalid dateModified value`);
      }
      if (item.url && !isAbsoluteHttpUrl(item.url)) {
        failures.push(`${page}: Article JSON-LD url must be an absolute HTTP(S) URL`);
      }
    }
    if (types.includes('Service')) {
      for (const key of ['name', 'url', 'provider']) {
        if (!item[key]) failures.push(`${page}: Service JSON-LD is missing required field "${key}"`);
      }
      if (item.url && !isAbsoluteHttpUrl(item.url)) {
        failures.push(`${page}: Service JSON-LD url must be an absolute HTTP(S) URL`);
      }
      
      // Lewati validasi FAQ/HowTo untuk halaman induk direktori utama "/layanan/"
      const isLayananRoot = page === 'layanan/index.html';
      
      if (!isLayananRoot) {
        // Pastikan setiap halaman layanan memiliki FAQPage dan HowTo
        const hasFaq = objects.some((obj) => {
          const t = obj['@type'];
          return Array.isArray(t) ? t.includes('FAQPage') : t === 'FAQPage';
        });
        const hasHowTo = objects.some((obj) => {
          const t = obj['@type'];
          return Array.isArray(t) ? t.includes('HowTo') : t === 'HowTo';
        });

        if (!hasFaq) {
          failures.push(`${page}: Service page is missing FAQPage JSON-LD (set "faq" blocks in frontmatter)`);
        }
        if (!hasHowTo) {
          failures.push(`${page}: Service page is missing HowTo JSON-LD (set "process-timeline" or "steps" blocks in frontmatter)`);
        }
      }
    }
    if (types.includes('BreadcrumbList')) {
      if (!Array.isArray(item.itemListElement) || item.itemListElement.length === 0) {
        failures.push(`${page}: BreadcrumbList JSON-LD must contain itemListElement`);
      } else {
        for (const [index, entry] of item.itemListElement.entries()) {
          if (!entry || typeof entry !== 'object' || !entry.name || !entry.item) {
            failures.push(`${page}: BreadcrumbList item ${index + 1} must contain name and item`);
          } else if (!isAbsoluteHttpUrl(typeof entry.item === 'string' ? entry.item : entry.item['@id'])) {
            failures.push(`${page}: BreadcrumbList item ${index + 1} must use an absolute HTTP(S) URL`);
          }
        }
      }
    }
  }
}

function findMeta(html, key, value) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const tag = tags.find((candidate) => getAttr(candidate, key)?.toLowerCase() === value.toLowerCase());
  return tag ? decodeHtmlEntities(getAttr(tag, 'content')) : null;
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function getAttr(tag, name) {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'));
  return match?.[2] ?? null;
}

function isAbsoluteHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function decodeXml(value) {
  return value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await walk(fullPath));
    else if (entry.isFile()) found.push(fullPath);
  }
  return found;
}
