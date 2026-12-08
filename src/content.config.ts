import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const editorialFields = {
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
    title: z.string().min(3),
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
