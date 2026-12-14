import { z } from 'astro/zod';

export const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), level: z.number().int().min(1).max(6), text: z.string().min(1) }),
  z.object({ type: z.literal('paragraph'), text: z.string().min(1) }),
  z.object({ type: z.literal('list'), ordered: z.boolean(), items: z.array(z.string().min(1)).min(1) }),
  z.object({ type: z.literal('table'), headers: z.array(z.string().min(1)).min(1), rows: z.array(z.array(z.string())) }),
  z.object({ type: z.literal('code'), text: z.string() }),
  z.object({ type: z.literal('cta'), eyebrow: z.string().optional(), title: z.string().min(1), text: z.string().min(1), buttonLabel: z.string().min(1), href: z.string().default('#pendaftaran') }),
  z.object({ type: z.literal('scheduleCta'), eyebrow: z.string().optional(), title: z.string().min(1), text: z.string().min(1), whatsappLabel: z.string().min(1), trainingLabel: z.string().min(1) }),
  z.object({ type: z.literal('note'), variant: z.enum(['info', 'warning', 'success']).default('info'), title: z.string().optional(), text: z.string().min(1) }),
  z.object({ type: z.literal('quote'), text: z.string().min(1), attribution: z.string().optional() }),
  z.object({ type: z.literal('steps'), title: z.string().optional(), items: z.array(z.object({ title: z.string().min(1), text: z.string().min(1) })).min(1) }),
  z.object({ type: z.literal('checklist'), title: z.string().optional(), items: z.array(z.string().min(1)).min(1) }),
  z.object({ type: z.literal('glossary'), items: z.array(z.object({ term: z.string().min(1), definition: z.string().min(1) })).min(1) }),
  z.object({ type: z.literal('timeline'), items: z.array(z.object({ date: z.string().optional(), title: z.string().min(1), description: z.string().min(1) })).min(1) }),
  z.object({ type: z.literal('sourceLinks'), items: z.array(z.object({ label: z.string().min(1), url: z.string().min(1) })).min(1) }),
  z.object({ type: z.literal('documentList'), items: z.array(z.object({ title: z.string().min(1), description: z.string().optional(), url: z.string().optional() })).min(1) }),
  z.object({ type: z.literal('statistics'), items: z.array(z.object({ value: z.string().min(1), label: z.string().min(1) })).min(1) }),
]);

export type ContentBlock = z.infer<typeof contentBlockSchema>;
export const supportedContentBlockTypes = [
  'heading', 'paragraph', 'list', 'table', 'code', 'cta', 'scheduleCta',
  'note', 'quote', 'steps', 'checklist', 'glossary', 'timeline',
  'sourceLinks', 'documentList', 'statistics',
] as const satisfies readonly ContentBlock['type'][];
