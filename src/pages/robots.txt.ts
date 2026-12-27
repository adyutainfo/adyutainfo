import type { APIRoute } from 'astro';
import { resolveSiteUrl } from '../../scripts/site-url.mjs';

export const GET: APIRoute = ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? resolveSiteUrl();
  return new Response(`User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
