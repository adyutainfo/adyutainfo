import { canonicalUrl } from './paths.ts';

export function trainingPath(slug: string): string {
  return canonicalUrl('/pelatihan/' + slug + '/');
}

export function categoryPath(slug: string): string {
  return canonicalUrl('/kategori/' + slug + '/');
}

export function publishedTrainings<T extends { data: { draft: boolean } }>(items: T[]): T[] {
  return items.filter(item => !item.data.draft);
}

export function trainingBreadcrumb(training: { data: { title: string; slug: string } }, category: { data: { title: string; slug: string } }): { label: string; href: string }[] {
  return [
    { label: 'Pelatihan', href: canonicalUrl('/pelatihan/') },
    { label: category.data.title, href: categoryPath(category.data.slug) },
    { label: training.data.title, href: trainingPath(training.data.slug) },
  ];
}

export function groupTrainingsByCategory(trainings: any[], categories: any[]): { category: any; trainings: any[] }[] {
  return categories.map(category => ({
    category,
    trainings: publishedTrainings(trainings.filter(t => t.data.category === category.slug)),
  }));
}
