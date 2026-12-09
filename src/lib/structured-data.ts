import { site } from '../config/site';

export interface BreadcrumbItem {
  name: string;
  item: string;
}

interface PageGraphOptions {
  url: string;
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  primaryEntity?: Record<string, unknown>;
  mentionedTerms?: Array<{ id: string; title: string; description: string; termCode?: string; alternateNames?: string[] }>;
}

const homeUrl = new URL('/', site.domain).href;
const organizationId = `${homeUrl}#organization`;
const websiteId = `${homeUrl}#website`;

export function createPageGraph({
  url,
  title,
  description,
  breadcrumbs = [],
  primaryEntity,
  mentionedTerms = [],
}: PageGraphOptions): Record<string, unknown> {
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: site.name,
      url: homeUrl,
      logo: new URL(site.logo.horizontalDark, site.domain).href,
      email: site.email,
      telephone: site.whatsappDisplay,
      address: {
        '@type': 'PostalAddress',
        streetAddress: site.address.street,
        addressLocality: site.address.city,
        addressRegion: site.address.province,
        addressCountry: site.address.country,
      },
      sameAs: Object.values(site.socials),
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: site.name,
      url: homeUrl,
      inLanguage: 'id-ID',
      publisher: { '@id': organizationId },
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: 'id-ID',
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
      ...(breadcrumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      ...(primaryEntity ? { mainEntity: { '@id': (primaryEntity['@id'] as string) || url + '#primary' } } : {}),
      ...(mentionedTerms.length ? { mentions: mentionedTerms.map((term) => ({ '@id': new URL(`/glosarium/${term.id}/#term`, site.domain).href })) } : {}),
    },
  ];

  if (breadcrumbs.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.item,
      })),
    });
  }

  if (primaryEntity) {
    if (mentionedTerms.length) {
      primaryEntity.mentions = mentionedTerms.map((term) => ({ '@id': new URL(`/glosarium/${term.id}/#term`, site.domain).href }));
    }
    graph.push(primaryEntity);
  }
  for (const term of mentionedTerms) {
    const termUrl = new URL(`/glosarium/${term.id}/`, site.domain).href;
    graph.push({
      '@type': 'DefinedTerm',
      '@id': `${termUrl}#term`,
      name: term.title,
      description: term.description,
      url: termUrl,
      ...(term.termCode ? { termCode: term.termCode } : {}),
      ...(term.alternateNames?.length ? { alternateName: term.alternateNames } : {}),
      inDefinedTermSet: { '@id': new URL('/glosarium/#defined-term-set', site.domain).href },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function createItemList(items: Array<{ name: string; url: string }>, id: string) {
  return {
    '@type': 'ItemList',
    '@id': id,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
