import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { loadScheduleData, loadTrainingCatalog, slugify } from '../lib/training-catalog';

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? 'https://adyuta.info';
  const urls = new Map<string, string | undefined>();
  const add = (path: string, lastmod?: string) => urls.set(`${origin}${path}`, lastmod);

  add('/');
  add('/pelatihan/');
  add('/kategori/');
  add('/jadwal/');
  add('/artikel/');
  add('/glosarium/');
  add('/panduan/');

  const [programs, schedules, trainingEntries, articles, glossary, guides] = await Promise.all([
    loadTrainingCatalog(),
    loadScheduleData(),
    getCollection('trainings'),
    getCollection('articles', ({ data }) => !data.draft),
    getCollection('glossary', ({ data }) => !data.draft),
    getCollection('guides', ({ data }) => !data.draft),
  ]);

  const indexableProgramSlugs = new Set(trainingEntries.filter((entry) => !entry.data.draft && Boolean(entry.body?.trim())).map((entry) => slugify(entry.data.title)));
  for (const program of programs) if (indexableProgramSlugs.has(program.slug)) add(`/pelatihan/${program.slug}/`);
  for (const category of new Set(programs.map((program) => program.categorySlug))) add(`/kategori/${category}/`);

  const years = new Set<string>();
  const months = new Set<string>();
  const days = new Set<string>();
  for (const schedule of schedules) {
    const [year, month, day] = schedule.startDate.split('-');
    years.add(year);
    months.add(`${year}/${month}`);
    days.add(`${year}/${month}/${day}`);
    add(`/jadwal/${year}/${month}/${day}/${schedule.slug}/`);
  }
  for (const year of years) add(`/jadwal/${year}/`);
  for (const month of months) add(`/jadwal/${month}/`);
  for (const day of days) add(`/jadwal/${day}/`);

  for (const article of articles) add(`/artikel/${article.id}/`, article.data.updatedDate?.toISOString() ?? article.data.pubDate?.toISOString());
  for (const term of glossary) add(`/glosarium/${term.id}/`, term.data.reviewedAt?.toISOString());
  for (const guide of guides) add(`/panduan/${guide.id}/`, guide.data.updatedDate?.toISOString() ?? guide.data.pubDate?.toISOString());

  const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls.entries()].map(([url, lastmod]) => `  <url><loc>${escapeXml(url)}</loc>${lastmod ? `<lastmod>${lastmod.slice(0,10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
