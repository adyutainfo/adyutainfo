import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { loadScheduleData, loadTrainingCatalog, slugify } from '../lib/training-catalog';

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? 'https://adyuta.info';
  const urls = new Map<string, string | undefined>();
  const add = (path: string, lastmod?: string) => urls.set(`${origin}${path}`, lastmod);

  const [programs, schedules, trainingEntries, articles, guides, services, pages] = await Promise.all([
    loadTrainingCatalog(),
    loadScheduleData(),
    getCollection('trainings'),
    getCollection('articles', ({ data }) => !data.draft),
    getCollection('guides', ({ data }) => !data.draft),
    getCollection('services', ({ data }) => !data.draft),
    getCollection('pages', ({ data }) => !data.draft),
  ]);

  const pageLastmod = (slug: string) => {
    const page = pages.find((entry) => entry.data.pageSlug === slug);
    return page?.data.updatedDate ?? page?.data.pubDate;
  };

  add('/', pageLastmod('beranda'));
  add('/pelatihan/', pageLastmod('pelatihan'));
  add('/kategori/', pageLastmod('kategori'));
  add('/jadwal/', pageLastmod('jadwal'));
  add('/artikel/', pageLastmod('artikel'));
  add('/panduan/', pageLastmod('panduan'));
  add('/layanan/', pageLastmod('layanan'));
  add('/kontak/', pageLastmod('kontak'));

  const indexableTrainings = trainingEntries.filter((entry) => !entry.data.draft && Boolean(entry.body?.trim()));
  const indexableProgramSlugs = new Set(indexableTrainings.map((entry) => slugify(entry.data.title)));
  const trainingLastmodBySlug = new Map(indexableTrainings.map((entry) => [slugify(entry.data.title), entry.data.updatedDate ?? entry.data.pubDate]));
  for (const program of programs) if (indexableProgramSlugs.has(program.slug)) add(`/pelatihan/${program.slug}/`, trainingLastmodBySlug.get(program.slug));
  for (const category of new Set(programs.map((program) => program.categorySlug))) add(`/kategori/${category}/`);

  const years = new Set<string>();
  const months = new Set<string>();
  const days = new Set<string>();
  for (const schedule of schedules) {
    const [year, month, day] = schedule.startDate.split('-');
    years.add(year);
    months.add(`${year}/${month}`);
    days.add(`${year}/${month}/${day}`);
    add(`/jadwal/${year}/${month}/${day}/${schedule.slug}/`, schedule.updatedDate ?? schedule.pubDate);
  }
  for (const year of years) add(`/jadwal/${year}/`);
  for (const month of months) add(`/jadwal/${month}/`);
  for (const day of days) add(`/jadwal/${day}/`);

  for (const article of articles) add(`/artikel/${article.id}/`, article.data.updatedDate ?? article.data.pubDate);
  for (const guide of guides) add(`/panduan/${guide.id}/`, guide.data.updatedDate ?? guide.data.pubDate);
  for (const service of services) add(`/layanan/${service.data.serviceSlug}/`, service.data.updatedDate ?? service.data.pubDate);

  const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls.entries()].map(([url, lastmod]) => `  <url><loc>${escapeXml(url)}</loc>${lastmod ? `<lastmod>${lastmod.slice(0,10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
