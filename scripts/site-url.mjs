/**
 * Sumber tunggal URL kanonik situs.
 *
 * Presedensi (sama dengan repo Astro lain di server ini):
 *   1. SITE_URL            (override lokal/staging)
 *   2. VERCEL_PROJECT_PRODUCTION_URL (build Vercel)
 *   3. PRODUCTION_SITE_URL (build biasa)
 *
 * Fallback wajib domain produksi; domain `.lan` tidak boleh bocor ke sitemap,
 * canonical, og:url, maupun JSON-LD.
 */
export const PRODUCTION_SITE_URL = 'https://www.adyuta.id';

export function resolveSiteUrl(env = process.env) {
  const explicit = env.SITE_URL?.trim();
  if (explicit) return explicit;

  const vercelProductionUrl = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProductionUrl) return `https://${vercelProductionUrl}`;

  return PRODUCTION_SITE_URL;
}
