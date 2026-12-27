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
  description?: string;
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
  aboutId?: string;
  offerPrice?: string;
  registrationUrl?: string;
}

export interface HowToInput {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string; url?: string }>;
}

export interface FaqInput {
  question: string;
  answer: string;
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

export interface ServiceGraphOptions {
  page: PageGraphOptions;
  service: {
    id: string;
    name: string;
    description: string;
    url: string;
    image?: string;
    serviceType?: string;
    areaServed?: string;
  };
  definition?: string;
  glossary?: Array<{ term: string; definition: string }>;
  faq?: Array<{ question: string; answer: string }>;
  howTo?: { name: string; description: string; steps: Array<{ name: string; text: string; url?: string }> };
}

const homeUrl = new URL('/', site.domain).href;
export const organizationId = `${homeUrl}#organization`;
export const websiteId = `${homeUrl}#website`;

export function courseInstanceId(courseUrl: string, startDate: string): string {
  return `${courseUrl}#course-instance-${startDate}`;
}

export function courseEventId(courseUrl: string, startDate: string): string {
  return `${courseUrl}#event-${startDate}`;
}

export function createHowToNode(input: HowToInput, pageUrl: string): Record<string, unknown> {
  return {
    '@type': 'HowTo',
    '@id': `${pageUrl}#how-to-register`,
    name: input.name,
    description: input.description,
    inLanguage: 'id-ID',
    mainEntityOfPage: { '@id': pageUrl },
    step: input.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      ...(step.url ? { url: step.url } : {}),
    })),
  };
}

export function createFaqNode(items: FaqInput[], pageUrl: string): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function createRequirementListNode(items: string[], pageUrl: string, programName: string): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    '@id': `${pageUrl}#participant-requirements`,
    name: `Persyaratan peserta ${programName}`,
    description: `Persyaratan peserta untuk ${programName} pada jadwal ini.`,
    numberOfItems: items.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item,
    })),
  };
}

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
    startDate: input.startDate,
    endDate: input.endDate,
    url: input.url,
    ...(input.aboutId ? { about: { '@id': input.aboutId } } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    location: trainingVenuePlace(),
    organizer: { '@id': organizationId },
    performer: { '@id': organizationId },
    image: input.image ?? new URL(site.logo.mark, site.domain).href,
    offers: {
      '@type': 'Offer',
      url: input.registrationUrl ?? input.url,
      ...(input.offerPrice ? { price: input.offerPrice, priceCurrency: 'IDR' } : {}),
      validFrom: input.startDate,
    },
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
    email: site.email,
    telephone: site.whatsappDisplay,
    taxID: site.taxId,
    identifier: site.nib,
    image: new URL(site.logo.mark, site.domain).href,
    logo: new URL(site.logo.mark, site.domain).href,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.province,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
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
  const graph: Record<string, unknown>[] = [
    organizationNode(),
    websiteNode(),
    {
      '@type': pageType === 'WebPage' ? 'WebPage' : [pageType, 'WebPage'],
      '@id': url,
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
        ...(crumb.item ? { item: crumb.item } : {}),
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

/** Builds a Pusat-Training-style schema graph for one training detail page. */
export function createCourseGraph({
  page,
  course,
  instances = [],
  definition,
  glossary = [],
  faq = [],
  howTo,
}: CourseGraphOptions): Record<string, unknown> {
  const canonicalUrl = page.url;
  const courseId = course.id || `${canonicalUrl}#course`;

  const courseInstances = instances.map((instance) => ({
    '@type': 'CourseInstance',
    '@id': instance.id,
    name: instance.name,
    startDate: instance.startDate,
    endDate: instance.endDate,
    url: instance.url,
    inLanguage: 'id-ID',
    about: { '@id': courseId },
    ...(instance.courseMode ? { courseMode: instance.courseMode } : {}),
    location: instance.location ?? trainingVenuePlace(),
  }));

  const events = instances.map((instance) => ({
    '@type': 'Event',
    '@id': courseEventId(course.url, instance.startDate),
    name: instance.name,
    description: instance.description ?? `Pelaksanaan ${course.name} di ${site.trainingVenue.name}.`,
    startDate: instance.startDate,
    endDate: instance.endDate,
    url: instance.url,
    about: { '@id': courseId },
    eventStatus: 'https://schema.org/EventScheduled',
    location: instance.location ?? trainingVenuePlace(),
    organizer: { '@id': organizationId },
    performer: { '@id': organizationId },
    image: course.image ?? new URL(site.logo.mark, site.domain).href,
    offers: {
      '@type': 'Offer',
      url: instance.url,
      validFrom: instance.startDate,
    },
  }));

  const graph: Record<string, unknown>[] = [
    organizationNode(),
    {
      '@type': 'Course',
      '@id': courseId,
      name: course.name,
      description: course.description,
      url: course.url,
      ...(course.image ? { image: course.image } : {}),
      provider: { '@id': organizationId },
      inLanguage: 'id-ID',
      ...(courseInstances.length
        ? { hasCourseInstance: courseInstances.map((instance) => ({ '@id': instance['@id'] })) }
        : {}),
    },
    {
      '@type': 'WebPage',
      '@id': canonicalUrl,
      url: canonicalUrl,
      name: page.title,
      description: page.description,
      inLanguage: 'id-ID',
      mainEntity: { '@id': courseId },
      ...(page.primaryImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: page.primaryImage } } : {}),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: (page.breadcrumbs ?? []).map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        ...(crumb.item ? { item: crumb.item } : {}),
      })),
    },
    ...courseInstances,
    ...events,
  ];

  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  if (howTo && howTo.steps.length >= 2) {
    graph.push(createHowToNode(howTo, canonicalUrl));
  }

  if (definition) {
    const terms = [
      { id: 'definition', name: course.name, description: definition },
      ...glossary.map((item) => ({ id: item.term, name: item.term, description: item.definition })),
    ];
    const termIds = terms.map((term) => termFragmentId(canonicalUrl, term.id));
    graph.push({
      '@type': 'DefinedTermSet',
      '@id': `${canonicalUrl}#glossary`,
      name: `Glosarium ${course.name}`,
      description: `Definisi utama dan istilah teknis yang berkaitan dengan ${course.name}.`,
      inLanguage: 'id-ID',
      hasDefinedTerm: termIds.map((id) => ({ '@id': id })),
    });
    for (const term of terms) {
      graph.push({
        '@type': 'DefinedTerm',
        '@id': termFragmentId(canonicalUrl, term.id),
        name: term.name,
        description: term.description,
        inDefinedTermSet: { '@id': `${canonicalUrl}#glossary` },
      });
    }
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Builds a training-style schema graph for one service detail page (no Event/CourseInstance). */
export function createServiceGraph({
  page,
  service,
  definition,
  glossary = [],
  faq = [],
  howTo,
}: ServiceGraphOptions): Record<string, unknown> {
  const canonicalUrl = page.url;
  const serviceId = service.id || `${canonicalUrl}#service`;

  const graph: Record<string, unknown>[] = [
    organizationNode(),
    {
      '@type': 'Service',
      '@id': serviceId,
      name: service.name,
      description: service.description,
      url: service.url,
      ...(service.image ? { image: service.image } : {}),
      provider: { '@id': organizationId },
      areaServed: { '@type': 'Country', name: service.areaServed ?? 'Indonesia' },
      ...(service.serviceType ? { serviceType: service.serviceType } : {}),
    },
    {
      '@type': 'WebPage',
      '@id': canonicalUrl,
      url: canonicalUrl,
      name: page.title,
      description: page.description,
      inLanguage: 'id-ID',
      mainEntity: { '@id': serviceId },
      ...(page.primaryImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: page.primaryImage } } : {}),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: (page.breadcrumbs ?? []).map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        ...(crumb.item ? { item: crumb.item } : {}),
      })),
    },
  ];

  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  if (howTo && howTo.steps.length >= 2) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${canonicalUrl}#how-to`,
      name: howTo.name,
      description: howTo.description,
      inLanguage: 'id-ID',
      step: howTo.steps.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
        ...(step.url ? { url: step.url } : {}),
      })),
    });
  }

  if (definition) {
    const terms = [
      { id: 'definition', name: service.name, description: definition },
      ...glossary.map((item) => ({ id: item.term, name: item.term, description: item.definition })),
    ];
    const termIds = terms.map((term) => termFragmentId(canonicalUrl, term.id));
    graph.push({
      '@type': 'DefinedTermSet',
      '@id': `${canonicalUrl}#glossary`,
      name: `Glosarium ${service.name}`,
      description: `Definisi utama dan istilah teknis yang berkaitan dengan ${service.name}.`,
      inLanguage: 'id-ID',
      hasDefinedTerm: termIds.map((id) => ({ '@id': id })),
    });
    for (const term of terms) {
      graph.push({
        '@type': 'DefinedTerm',
        '@id': termFragmentId(canonicalUrl, term.id),
        name: term.name,
        description: term.description,
        inDefinedTermSet: { '@id': `${canonicalUrl}#glossary` },
      });
    }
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
      url: item.url,
    })),
  };
}
