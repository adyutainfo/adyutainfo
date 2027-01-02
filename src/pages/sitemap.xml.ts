import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { loadScheduleData, loadTrainingCatalog } from '../lib/training-catalog';
import { resolveSiteUrl } from '../../scripts/site-url.mjs';
import { hasTrainingEditorialContent } from '../lib/training-editorial';

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? resolveSiteUrl();
  const urls = new Map<string, string | undefined>();
  const isIndexable = (data: { draft?: boolean; robots?: string }) => !data.draft && !/\b(?:noindex|none)\b/i.test(data.robots ?? '');
  const add = (path: string, lastmod?: string) => urls.set(`${origin}${path}`, lastmod);
  const addCanonical = (path: string, lastmod?: string, canonicalURL?: string) => {
    const expectedCanonical = new URL(path, origin).href;
    if (canonicalURL && canonicalURL !== expectedCanonical) return;
    add(path, lastmod);
  };

  const [programs, schedules, trainingEntries, articles, services, pages] = await Promise.all([
    loadTrainingCatalog(),
    loadScheduleData(),
    getCollection('trainings'),
    getCollection('articles', ({ data }) => isIndexable(data)),
    getCollection('services', ({ data }) => isIndexable(data)),
    getCollection('pages'),
  ]);

  const pageEntry = (slug: string) => pages.find((entry) => entry.data.pageSlug === slug);
  const pageLastmod = (slug: string) => pageEntry(slug)?.data.updatedDate ?? pageEntry(slug)?.data.pubDate;
  const addPage = (slug: string, path: string) => {
    const page = pageEntry(slug);
    if (page && !isIndexable(page.data)) return;
    addCanonical(path, pageLastmod(slug), page?.data.canonicalURL);
  };

  addPage('beranda', '/');
  addPage('pelatihan', '/pelatihan/');
  addPage('kategori', '/kategori/');
  addPage('jadwal', '/jadwal/');
  addPage('artikel', '/artikel/');
  addPage('layanan', '/layanan/');
  addPage('kontak', '/kontak/');

  const indexableTrainings = trainingEntries.filter((entry) => isIndexable(entry.data) && hasTrainingEditorialContent(entry));
  const indexableProgramSlugs = new Set(indexableTrainings.map((entry) => entry.id));
  const trainingLastmodBySlug = new Map(indexableTrainings.map((entry) => [entry.id, entry.data.updatedDate ?? entry.data.pubDate]));
  const trainingCanonicalBySlug = new Map(indexableTrainings.map((entry) => [entry.id, entry.data.canonicalURL]));
  for (const program of programs) if (indexableProgramSlugs.has(program.slug)) addCanonical(`/pelatihan/${program.slug}/`, trainingLastmodBySlug.get(program.slug), trainingCanonicalBySlug.get(program.slug));
  const indexablePrograms = programs.filter((program) => indexableProgramSlugs.has(program.slug));
  for (const category of new Set(indexablePrograms.map((program) => program.categorySlug))) add(`/kategori/${category}/`);

  const years = new Set<string>();
  const months = new Set<string>();
  const days = new Set<string>();
  for (const schedule of schedules.filter(isIndexable)) {
    const [year, month, day] = schedule.startDate.split('-');
    years.add(year);
    months.add(`${year}/${month}`);
    days.add(`${year}/${month}/${day}`);
    addCanonical(`/jadwal/${year}/${month}/${day}/${schedule.slug}/`, schedule.updatedDate ?? schedule.pubDate, schedule.canonicalURL);
  }
  const latestScheduleLastmod = (items: typeof schedules) => items.reduce<string | undefined>((latest, schedule) => {
    const candidate = schedule.updatedDate ?? schedule.pubDate;
    return candidate && (!latest || candidate > latest) ? candidate : latest;
  }, undefined);
  const indexableSchedules = schedules.filter(isIndexable);
  for (const year of years) {
    const yearSchedules = indexableSchedules.filter((schedule) => schedule.startDate.startsWith(`${year}-`));
    add(`/jadwal/${year}/`, latestScheduleLastmod(yearSchedules));
  }
  for (const month of months) {
    const monthKey = month.replace('/', '-');
    const monthSchedules = indexableSchedules.filter((schedule) => schedule.startDate.startsWith(`${monthKey}-`));
    add(`/jadwal/${month}/`, latestScheduleLastmod(monthSchedules));
  }
  for (const day of days) {
    const daySchedules = indexableSchedules.filter((schedule) => schedule.startDate.startsWith(day.replaceAll('/', '-') ));
    add(`/jadwal/${day}/`, latestScheduleLastmod(daySchedules));
  }

  for (const article of articles) addCanonical(`/artikel/${article.id}/`, article.data.updatedDate ?? article.data.pubDate, article.data.canonicalURL);
  for (let page = 2; page <= Math.ceil(articles.length / 9); page++) add(`/artikel/halaman/${page}/`);
  for (const service of services) addCanonical(`/layanan/${service.data.serviceSlug}/`, service.data.updatedDate ?? service.data.pubDate, service.data.canonicalURL);

  const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls.entries()].map(([url, lastmod]) => `  <url><loc>${escapeXml(url)}</loc>${lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
