import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const failures = [];
let pagesChecked = 0;

try {
  await stat(root);
} catch {
  console.error('Schedule output check failed: "dist" does not exist. Run the Astro build first.');
  process.exit(1);
}

const files = await walk(root);
const schedulePages = files.filter((file) => /\/jadwal\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/index\.html$/.test(file.split(path.sep).join('/')));

for (const file of schedulePages) {
  const html = await readFile(file, 'utf8');
  const page = path.relative(root, file).split(path.sep).join('/');
  pagesChecked++;

  const h1 = matchOne(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1) {
    failures.push(`${page}: missing <h1>`);
  } else {
    const h1Text = clean(h1);
    if (!h1Text.startsWith('Jadwal ')) failures.push(`${page}: H1 must start with "Jadwal "`);
  }

  const lead = matchOne(html, /<p\b[^>]*class="[^"]*\bcatalog-lead\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
  if (!lead) {
    failures.push(`${page}: missing .catalog-lead`);
  } else {
    const leadText = clean(lead);
    if (!leadText.startsWith('Jadwal Pelatihan ')) failures.push(`${page}: catalog-lead must start with "Jadwal Pelatihan "`);
    if (!leadText.includes(' Tanggal ')) failures.push(`${page}: catalog-lead must include " Tanggal "`);
  }

  const title = matchOne(html, /<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const titleText = clean(title ?? '');
  if (!titleText) {
    failures.push(`${page}: missing <title>`);
  } else {
    if (!titleText.startsWith('Jadwal ')) failures.push(`${page}: title must start with "Jadwal "`);
    if (h1 && !titleText.startsWith(`${clean(h1)} | `)) failures.push(`${page}: title must match H1 with the site suffix`);
    const parts = titleText.split(' | ').map((p) => p.trim()).filter(Boolean);
    const seen = new Set();
    for (const part of parts) {
      const key = part.toLocaleLowerCase('id-ID');
      if (seen.has(key)) failures.push(`${page}: title contains duplicate segment "${part}"`);
      seen.add(key);
    }
  }

  const description = findMeta(html, 'name', 'description');
  if (!description) failures.push(`${page}: missing meta description`);
  else if (!description.includes('Jadwal Pelatihan ')) failures.push(`${page}: meta description must include "Jadwal Pelatihan "`);

  const ogTitle = findMeta(html, 'property', 'og:title');
  const twitterTitle = findMeta(html, 'name', 'twitter:title');
  const ogDescription = findMeta(html, 'property', 'og:description');
  if (titleText && ogTitle && titleText !== ogTitle) failures.push(`${page}: og:title does not match title`);
  if (titleText && twitterTitle && titleText !== twitterTitle) failures.push(`${page}: twitter:title does not match title`);
  if (description && ogDescription !== description) failures.push(`${page}: og:description does not match meta description`);

  const jsonLdBlocks = [...html.matchAll(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const block of jsonLdBlocks) {
    try {
      const payload = JSON.parse(block[1]);
      const nodes = collectNodes(payload);
      const webPage = nodes.find((n) => hasType(n, 'WebPage'));
      if (!webPage || webPage.name !== titleText) failures.push(`${page}: JSON-LD WebPage.name must match title`);
      if (!webPage || webPage.description !== description) failures.push(`${page}: JSON-LD WebPage.description must match meta description`);
      for (const event of nodes.filter((n) => hasType(n, 'Event'))) {
        if (event.name !== clean(h1 ?? '')) failures.push(`${page}: JSON-LD Event.name must match H1`);
      }
      for (const instance of nodes.filter((n) => hasType(n, 'CourseInstance'))) {
        if (instance.name !== clean(h1 ?? '')) failures.push(`${page}: JSON-LD CourseInstance.name must match H1`);
      }
    } catch (error) {
      failures.push(`${page}: invalid JSON-LD (${error instanceof Error ? error.message : String(error)})`);
    }
  }
}

if (failures.length) {
  console.error(`Schedule output check failed: ${failures.length} issue(s) across ${pagesChecked} schedule pages.\n`);
  console.error(failures.map((f) => `- ${f}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Schedule output check passed: ${pagesChecked} schedule pages.`);
}

function matchOne(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : null;
}

function clean(value) {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function findMeta(html, attrName, attrValue) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const name = getAttr(tag, attrName)?.toLowerCase();
    if (name !== attrValue.toLowerCase()) continue;
    const content = getAttr(tag, 'content');
    if (content) return decodeHtmlEntities(content).trim();
  }
  return null;
}

function getAttr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? null;
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)));
}

function collectNodes(value, output = []) {
  if (Array.isArray(value)) { value.forEach((v) => collectNodes(v, output)); return output; }
  if (!value || typeof value !== 'object') return output;
  if (value['@type']) output.push(value);
  if (Array.isArray(value['@graph'])) value['@graph'].forEach((v) => collectNodes(v, output));
  return output;
}

function hasType(node, type) {
  const value = node?.['@type'];
  return Array.isArray(value) ? value.includes(type) : value === type;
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
