import { site } from '../config/site';

export interface BreadcrumbItem {
  name: string;
  item: string;
}

export interface MentionedTerm {
  id: string;
  title: string;
  description: string;
  termCode?: string;
  alternateNames?: string[];
}

export interface PageGraphOptions {
  url: string;
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  primaryEntity?: Record<string, unknown>;
  mentionedTerms?: MentionedTerm[];
  pageType?: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';
  primaryImage?: string;
}

export interface CourseInstanceInput {
  id: string;
  name: string;
  url: string;
  startDate: string;
  endDate: string;
  courseMode?: string;
  location?: Record<string, unknown>;
}

export interface TrainingEventInput {
  id: string;
  name: string;
  description: string;
  url: string;
  startDate: string;
  endDate: string;
  image?: string;
  aboutId: string;
}

export interface CourseGraphOptions {
  page: PageGraphOptions;
  course: {
    id: string;
    name: string;
    description: string;
    url: string;
    image?: string;
    courseCode?: string;
  };
  instances?: CourseInstanceInput[];
  definition?: string;
  glossary?: Array<{ term: string; definition: string }>;
  faq?: Array<{ question: string; answer: string }>;
  howTo?: { name: string; description: string; steps: Array<{ name: string; text: string; url?: string }> };
}

const homeUrl = new URL('/', site.domain).href;
export const organizationId = `${homeUrl}#organization`;
export const websiteId = `${homeUrl}#website`;

export function trainingVenuePlace(): Record<string, unknown> {
  return {
    '@type': 'Place',
    name: site.trainingVenue.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.trainingVenue.streetAddress,
      addressLocality: site.trainingVenue.addressLocality,
      addressRegion: site.trainingVenue.addressRegion,
      postalCode: site.trainingVenue.postalCode,
      addressCountry: site.trainingVenue.addressCountry,
    },
  };
}

export function createTrainingEvent(input: TrainingEventInput): Record<string, unknown> {
  return {
    '@type': 'Event',
    '@id': input.id,
    name: input.name,
    description: input.description,
    url: input.url,
    startDate: input.startDate,
    endDate: input.endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: trainingVenuePlace(),
    organizer: { '@id': organizationId },
    performer: { '@id': organizationId },
    about: { '@id': input.aboutId },
    ...(input.image ? { image: input.image } : {}),
  };
}

function organizationNode(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': organizationId,
    name: site.legalName,
    alternateName: site.alternateName,
    legalName: site.legalName,
    url: homeUrl,
    taxID: site.taxId,
    identifier: site.nib,
    logo: {
      '@type': 'ImageObject',
      url: new URL(site.logo.mark, site.domain).href,
    },
    image: new URL(site.logo.mark, site.domain).href,
    email: site.email,
    telephone: site.whatsappDisplay,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.province,
      addressCountry: site.address.country,
      ...(site.address.postalCode ? { postalCode: site.address.postalCode } : {}),
    },
    sameAs: Object.values(site.socials),
  };
}

function websiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    name: site.legalName,
    url: homeUrl,
    inLanguage: 'id-ID',
    publisher: { '@id': organizationId },
  };
}

function termFragmentId(pageUrl: string, termId: string): string {
  const safeId = termId.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  return `${pageUrl}#term-${safeId}`;
}

/** Creates the shared, connected graph used by every page rendered through SiteLayout. */
export function createPageGraph({
  url,
  title,
  description,
  breadcrumbs = [],
  primaryEntity,
  mentionedTerms = [],
  pageType = 'WebPage',
  primaryImage,
}: PageGraphOptions): Record<string, unknown> {
  const pageId = url;
  const graph: Record<string, unknown>[] = [
    organizationNode(),
    websiteNode(),
    {
      '@type': pageType === 'CollectionPage' ? ['CollectionPage', 'WebPage'] : pageType,
      '@id': pageId,
      url,
      name: title,
      description,
      inLanguage: 'id-ID',
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
      ...(primaryImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: primaryImage } } : {}),
      ...(breadcrumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      ...(primaryEntity?.['@id'] ? { mainEntity: { '@id': primaryEntity['@id'] } } : {}),
      ...(mentionedTerms.length ? { mentions: mentionedTerms.map((term) => ({ '@id': termFragmentId(url, term.id) })) } : {}),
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
    graph.push({
      ...primaryEntity,
      ...(mentionedTerms.length
        ? { mentions: mentionedTerms.map((term) => ({ '@id': termFragmentId(url, term.id) })) }
        : {}),
    });
  }

  // DefinedTerm nodes are page-local: no standalone glossary URL or route is implied.
  for (const term of mentionedTerms) {
    graph.push({
      '@type': 'DefinedTerm',
      '@id': termFragmentId(url, term.id),
      name: term.title,
      description: term.description,
      ...(term.termCode ? { termCode: term.termCode } : {}),
      ...(term.alternateNames?.length ? { alternateName: term.alternateNames } : {}),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Adds Course and CourseInstance nodes to the shared page graph. */
export function createCourseGraph({
  page,
  course,
  instances = [],
  definition,
  glossary = [],
  faq = [],
  howTo,
}: CourseGraphOptions): Record<string, unknown> {
  const courseNode: Record<string, unknown> = {
    '@type': 'Course',
    '@id': course.id,
    name: course.name,
    description: course.description,
    url: course.url,
    inLanguage: 'id-ID',
    provider: { '@id': organizationId },
    ...(course.image ? { image: course.image } : {}),
    ...(course.courseCode ? { courseCode: course.courseCode } : {}),
    ...(instances.length ? { hasCourseInstance: instances.map((instance) => ({ '@id': instance.id })) } : {}),
  };

  const graph = createPageGraph({
    ...page,
    primaryEntity: courseNode,
  });
  const nodes = graph['@graph'] as Record<string, unknown>[];
  if (definition) {
    const terms = [
      { id: 'definition', name: course.name, description: definition },
      ...glossary.map((item) => ({
        id: item.term,
        name: item.term,
        description: item.definition,
      })),
    ];
    const termIds = terms.map((term) => termFragmentId(page.url, term.id));
    nodes.push({
      '@type': 'DefinedTermSet',
      '@id': `${page.url}#glossary`,
      name: `Glosarium ${course.name}`,
      description: `Definisi utama dan istilah teknis yang berkaitan dengan ${course.name}.`,
      inLanguage: 'id-ID',
      about: { '@id': course.id },
      hasDefinedTerm: termIds.map((id) => ({ '@id': id })),
    });
    const courseNodeInGraph = nodes.find((node) => node['@id'] === course.id);
    if (courseNodeInGraph) courseNodeInGraph.mentions = termIds.map((id) => ({ '@id': id }));
    for (const term of terms) {
      nodes.push({
        '@type': 'DefinedTerm',
        '@id': termFragmentId(page.url, term.id),
        name: term.name,
        description: term.description,
        inDefinedTermSet: { '@id': `${page.url}#glossary` },
      });
    }
  }
  for (const instance of instances) {
    nodes.push({
      '@type': 'CourseInstance',
      '@id': instance.id,
      name: instance.name,
      url: instance.url,
      startDate: instance.startDate,
      endDate: instance.endDate,
      inLanguage: 'id-ID',
      about: { '@id': course.id },
      ...(instance.courseMode ? { courseMode: instance.courseMode } : {}),
      location: instance.location ?? trainingVenuePlace(),
    });
  }
  if (howTo && howTo.steps.length >= 2) {
    nodes.push({
      '@type': 'HowTo',
      '@id': `${page.url}#how-to-register`,
      name: howTo.name,
      description: howTo.description,
      inLanguage: 'id-ID',
      mainEntityOfPage: { '@id': page.url },
      step: howTo.steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
        ...(step.url ? { url: step.url } : {}),
      })),
    });
  }
  if (faq.length) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${page.url}#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
  return graph;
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
      url: item.url,
    })),
  };
}
