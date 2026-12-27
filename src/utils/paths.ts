import { resolveSiteUrl } from '../../scripts/site-url.mjs';

export function canonicalUrl(path: string, domain?: string): string {
  const cleanPath = path.startsWith('/') ? path : '/' + path;
  const base = domain || resolveSiteUrl();
  return new URL(cleanPath, base).toString();
}

export function breadcrumbTrail(items: { label: string; href: string }[]): { label: string; href: string }[] {
  return items;
}
