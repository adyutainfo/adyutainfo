import type { CollectionEntry } from 'astro:content';

export function hasTrainingEditorialContent(entry: CollectionEntry<'trainings'> | undefined): boolean {
  if (!entry || entry.data.draft) return false;
  const { contentBlocks, audience, learningOutcomes, learningScope, prerequisites, faq } = entry.data;
  return [contentBlocks, audience, learningOutcomes, learningScope, prerequisites, faq].some((items) => items.length > 0);
}
