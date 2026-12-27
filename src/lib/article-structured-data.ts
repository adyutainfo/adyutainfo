import type { ContentBlock } from '../content/schemas/content-blocks';
import { createFaqNode, createHowToNode } from './structured-data';

export function articleStructuredData(blocks: ContentBlock[], pageUrl: string): {
  nodes: Record<string, unknown>[];
  citations: Array<{ '@type': 'CreativeWork'; name: string; url: string }>;
} {
  const nodes: Record<string, unknown>[] = [];
  const citations: Array<{ '@type': 'CreativeWork'; name: string; url: string }> = [];
  const faqSections = blocks.flatMap((block, index) => block.type === 'heading' && block.schemaType === 'FAQPage' ? [index] : []);
  const howToBlocks = blocks.filter((block) => block.type === 'steps' && block.schemaType === 'HowTo');
  const itemListBlocks = blocks.filter((block) => block.type === 'checklist' && block.schemaType === 'ItemList');

  if (faqSections.length > 1 || howToBlocks.length > 1 || itemListBlocks.length > 1) {
    throw new Error(`Penanda schema artikel ganda pada ${pageUrl}`);
  }

  if (faqSections.length === 1) {
    const start = faqSections[0];
    const section = blocks[start];
    if (section.type !== 'heading' || section.level !== 2) throw new Error(`Bagian FAQ harus heading level 2: ${pageUrl}`);
    const faq = [];
    for (let index = start + 1; index < blocks.length;) {
      const question = blocks[index];
      if (question.type === 'heading' && question.level <= 2) break;
      const answer = blocks[index + 1];
      if (question.type !== 'heading' || question.level !== 3 || !question.text.endsWith('?') || answer?.type !== 'paragraph') {
        throw new Error(`Bagian FAQ harus berisi pasangan heading pertanyaan dan paragraf jawaban: ${pageUrl}`);
      }
      faq.push({ question: question.text, answer: answer.text });
      index += 2;
    }
    if (faq.length === 0) throw new Error(`Bagian FAQ tidak memiliki pertanyaan: ${pageUrl}`);
    nodes.push(createFaqNode(faq, pageUrl));
  }

  for (const block of howToBlocks) {
    if (block.type !== 'steps' || !block.title || block.items.length < 2) throw new Error(`HowTo memerlukan judul dan setidaknya dua langkah: ${pageUrl}`);
    nodes.push(createHowToNode({
      name: block.title,
      steps: block.items.map((item) => ({ name: item.title, text: item.text })),
    }, pageUrl));
  }

  for (const block of itemListBlocks) {
    if (block.type !== 'checklist' || !block.title || block.items.length < 2) throw new Error(`ItemList memerlukan judul dan setidaknya dua butir: ${pageUrl}`);
    nodes.push({
      '@type': 'ItemList',
      '@id': `${pageUrl}#item-list`,
      name: block.title,
      numberOfItems: block.items.length,
      itemListElement: block.items.map((name, index) => ({ '@type': 'ListItem', position: index + 1, name })),
    });
  }

  for (const block of blocks) {
    if (block.type !== 'sourceLinks' || block.schemaProperty !== 'citation') continue;
    citations.push(...block.items.map((item) => ({ '@type': 'CreativeWork' as const, name: item.label, url: item.url })));
  }

  return { nodes, citations };
}
