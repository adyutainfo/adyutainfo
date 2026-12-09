import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), level: z.number().int().min(1).max(6), text: z.string() }),
  z.object({ type: z.literal('paragraph'), text: z.string() }),
  z.object({ type: z.literal('list'), ordered: z.boolean(), items: z.array(z.string()) }),
  z.object({ type: z.literal('table'), headers: z.array(z.string()), rows: z.array(z.array(z.string())) }),
  z.object({ type: z.literal('code'), text: z.string() }),
  z.object({ type: z.literal('cta'), eyebrow: z.string().optional(), title: z.string(), text: z.string(), buttonLabel: z.string(), href: z.string().default('#pendaftaran') }),
]);

const utcDateTime = z.string().datetime({ precision: 0 });

const publicationDateFields = {
  pubDate: utcDateTime.optional(),
  updatedDate: utcDateTime.optional(),
};

const identityFields = {
  id: z.number().int().positive(),
  ulid: z.string().regex(/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/, 'ULID harus valid dan terdiri dari 26 karakter.'),
};

const editorialFields = {
  ...identityFields,
  contentBlocks: z.array(contentBlockSchema).default([]),
  title: z.string().min(3),
  description: z.string().min(40).max(320),
  excerpt: z.string().max(500).optional(),
  pubDate: z.coerce.date().optional(),
  updatedDate: z.coerce.date().optional(),
  author: z.string().default('Tim Editorial Adyuta'),
  category: z.string().optional(),
  tags: z.array(z.string()).default([]),
  relatedTerms: z.array(z.string()).default([]),
  relatedPrograms: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  coverImage: z.string().optional(),
};

const trainings = defineCollection({
  loader: glob({ base: './src/content/trainings', pattern: '**/*.md' }),
  schema: z.object({
    ...identityFields,
    title: z.string().min(3),
    contentBlocks: z.array(contentBlockSchema).default([]),
    draft: z.boolean().default(false),
    categorySlug: z.string().optional(),
    ulid: z.string().optional(),
    description: z.string().min(40).max(320).optional(),
    excerpt: z.string().max(500).optional(),
    audience: z.array(z.string()).default([]),
    learningOutcomes: z.array(z.string()).default([]),
    learningScope: z.array(z.string()).default([]),
    prerequisites: z.array(z.string()).default([]),
    faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    relatedTerms: z.array(z.string()).default([]),
    relatedPrograms: z.array(z.string()).default([]),
    reviewedAt: z.coerce.date().optional(),
    contentStatus: z.enum(['editorial', 'verified', 'needs-review']).default('needs-review'),
  }),
});

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z.object(editorialFields),
});

const guides = defineCollection({
  loader: glob({ base: './src/content/guides', pattern: '**/*.md' }),
  schema: z.object(editorialFields),
});

const glossary = defineCollection({
  loader: glob({ base: './src/content/glossary', pattern: '**/*.md' }),
  schema: z.object({
    ...identityFields,
    contentBlocks: z.array(contentBlockSchema).default([]),
    title: z.string().min(2),
    description: z.string().min(30).max(320),
    termCode: z.string().optional(),
    alternateNames: z.array(z.string()).default([]),
    category: z.string().default('Keselamatan dan Kesehatan Kerja'),
    relatedTerms: z.array(z.string()).default([]),
    references: z.array(z.object({ name: z.string(), url: z.string().url().optional() })).default([]),
    draft: z.boolean().default(false),
    reviewedAt: z.coerce.date().optional(),
  }),
});

export const collections = { trainings, articles, guides, glossary };
