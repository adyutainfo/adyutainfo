import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contentBlockSchema } from './content/schemas/content-blocks';

const utcDateTime = z.string().datetime({ precision: 0 });

const publicationDateFields = {
  pubDate: utcDateTime.optional(),
  updatedDate: utcDateTime.optional(),
};

const identityFields = {
  id: z.number().int().positive(),
  ulid: z.string().regex(/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/, 'ULID harus valid dan terdiri dari 26 karakter.'),
};

const seoFields = {
  canonicalURL: z.string().url().refine((value) => /^https?:\/\//i.test(value), 'Canonical URL harus menggunakan HTTP atau HTTPS.').optional(),
  ogTitle: z.string().min(3).max(200).optional(),
  metaDescription: z.string().min(20).max(320).optional(),
  ogImage: z.string().regex(/\.(png|jpe?g|webp|gif)(?:[?#].*)?$/i, 'Gambar Open Graph harus berupa raster image.').optional(),
  twitterTitle: z.string().min(3).max(200).optional(),
  twitterDescription: z.string().min(20).max(320).optional(),
  twitterImage: z.string().regex(/\.(png|jpe?g|webp|gif)(?:[?#].*)?$/i, 'Gambar Twitter harus berupa raster image.').optional(),
  robots: z.string().min(1).max(120).optional(),
};



const editorialFields = {
  ...identityFields,
  ...seoFields,
  ...publicationDateFields,
  contentBlocks: z.array(contentBlockSchema).default([]),
  title: z.string().min(3),
  description: z.string().min(40).max(320),
  excerpt: z.string().max(500).optional(),
  author: z.string().default('Tim Editorial Adyuta'),
  category: z.string().optional(),
  tags: z.array(z.string()).default([]),
  relatedTerms: z.array(z.string()).default([]),
  relatedTrainingIds: z.array(z.number().int().positive()).default([]),
  scheduleId: z.number().int().positive().optional(),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  coverImage: z.string().optional(),
};

const trainings = defineCollection({
  loader: glob({ base: './src/content/trainings', pattern: '**/*.md' }),
  schema: z.object({
    ...identityFields,
    ...seoFields,
    pubDate: utcDateTime,
    updatedDate: utcDateTime,
    title: z.string().min(3),
    contentBlocks: z.array(contentBlockSchema).default([]),
    draft: z.boolean().default(false),
    categorySlug: z.string().optional(),
    description: z.string().min(40).max(320).optional(),
    excerpt: z.string().max(500).optional(),
    definition: z.string().min(100).max(600),
    glossary: z.array(z.object({ term: z.string().min(2), definition: z.string().min(40) })).min(3).max(10),
    audience: z.array(z.string()).default([]),
    learningOutcomes: z.array(z.string()).default([]),
    learningScope: z.array(z.string()).default([]),
    prerequisites: z.array(z.string()).default([]),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    relatedTerms: z.array(z.string()).default([]),
    relatedTrainingIds: z.array(z.number().int().positive()).default([]),
    reviewedAt: z.coerce.date().optional(),
    contentStatus: z.enum(['editorial', 'verified', 'needs-review']).default('needs-review'),
  }),
});

const schedules = defineCollection({
  loader: glob({ base: './src/content/schedule-items', pattern: '**/*.md' }),
  schema: z.object({
    ...identityFields,
    ...seoFields,
    title: z.string().min(3),
    scheduleSlug: z.string().min(1),
    draft: z.boolean().default(false),
    trainingId: z.number().int().positive(),
    source: z.enum(['training', 'paa']),
    month: z.string().min(1),
    program: z.string().min(1),
    dateLabel: z.string().min(1),
    days: z.string().default(''),
    duration: z.string().default(''),
    field: z.string().default(''),
    jp: z.string().default(''),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string().default(''),
    imageAlt: z.string().min(20).max(180).optional(),
    howTo: z.object({
      name: z.string().min(3),
      description: z.string().min(20),
      steps: z.array(z.object({ name: z.string().min(3), text: z.string().min(10) })).min(2),
    }).optional(),
    faq: z.array(z.object({ question: z.string().min(5), answer: z.string().min(10) })).default([]),
    participantRequirements: z.array(z.string().min(20)).default([]),
    contentBlocks: z.array(contentBlockSchema).default([]),
    scheduleCta: z.object({
      eyebrow: z.string().optional(),
      title: z.string().min(1),
      text: z.string().min(1),
      whatsappLabel: z.string().min(1),
      trainingLabel: z.string().min(1),
    }).optional(),
    pubDate: utcDateTime,
    updatedDate: utcDateTime,
  }),
});

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z.object(editorialFields),
});

const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '**/*.md' }),
  schema: z.object({
    ...identityFields,
    ...seoFields,
    ...publicationDateFields,
    title: z.string().min(3),
    description: z.string().min(40).max(320),
    excerpt: z.string().max(500).optional(),
    author: z.string().default('Tim Editorial Adyuta'),
    category: z.string().min(2),
    serviceSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    heroImage: z.string().regex(/^\/images\/hero\/[^/]+\.webp$/),
    heroImageAlt: z.string().min(20).max(180),
    contentBlocks: z.array(contentBlockSchema).default([]),
    faq: z.array(z.object({ question: z.string().min(5), answer: z.string().min(10) })).default([]),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
  schema: z.object({
    ...identityFields,
    ...seoFields,
    title: z.string().min(3),
    description: z.string().min(40).max(320),
    pageSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    path: z.string().min(1),
    menuLabel: z.string().min(2),
    menuOrder: z.number().int().positive(),
    draft: z.boolean().default(false),
    contentBlocks: z.array(contentBlockSchema).default([]),
    registrationHowTo: z.object({
      description: z.string().min(10),
      steps: z.array(z.object({ name: z.string().min(3), text: z.string().min(10) })).min(2),
    }).optional(),
    pubDate: utcDateTime,
    updatedDate: utcDateTime,
  }),
});

export const collections = { trainings, articles, schedules, services, pages };
