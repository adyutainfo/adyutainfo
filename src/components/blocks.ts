import type { ContentBlock } from '../content/schemas/content-blocks';

type BlockGroup = 'text' | 'information' | 'learning' | 'reference' | 'conversion';

export const blockRegistry = {
  heading: { component: 'BlockRenderer', group: 'text' },
  paragraph: { component: 'BlockRenderer', group: 'text' },
  list: { component: 'BlockRenderer', group: 'text' },
  table: { component: 'BlockRenderer', group: 'information' },
  code: { component: 'BlockRenderer', group: 'reference' },
  cta: { component: 'BlockRenderer', group: 'conversion' },
  scheduleCta: { component: 'BlockRenderer', group: 'conversion' },
  note: { component: 'BlockRenderer', group: 'information' },
  quote: { component: 'BlockRenderer', group: 'text' },
  steps: { component: 'BlockRenderer', group: 'learning' },
  checklist: { component: 'BlockRenderer', group: 'learning' },
  glossary: { component: 'BlockRenderer', group: 'reference' },
  timeline: { component: 'BlockRenderer', group: 'learning' },
  sourceLinks: { component: 'BlockRenderer', group: 'reference' },
  documentList: { component: 'BlockRenderer', group: 'reference' },
  statistics: { component: 'BlockRenderer', group: 'information' },
} as const satisfies Record<ContentBlock['type'], { component: 'BlockRenderer'; group: BlockGroup }>;

export type RegisteredBlockType = keyof typeof blockRegistry;

export function hasBlockRenderer(type: string): type is RegisteredBlockType {
  return Object.hasOwn(blockRegistry, type);
}
