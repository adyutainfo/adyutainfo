export function trainingPath(slug: string): string {
  return 'https://adyuta.info/pelatihan/' + slug + '/';
}

export function categoryPath(slug: string): string {
  return 'https://adyuta.info/kategori/' + slug + '/';
}

export function publishedTrainings<T extends { data: { draft: boolean } }>(items: T[]): T[] {
  return items.filter(item => !item.data.draft);
}

export function trainingBreadcrumb(training: { data: { title: string; slug: string } }, category: { data: { title: string; slug: string } }): { label: string; href: string }[] {
  return [
    { label: 'Pelatihan', href: 'https://adyuta.info/pelatihan/' },
    { label: category.data.title, href: 'https://adyuta.info/kategori/' + category.data.slug + '/' },
    { label: training.data.title, href: 'https://adyuta.info/pelatihan/' + training.data.slug + '/' },
  ];
}

export function groupTrainingsByCategory(trainings: any[], categories: any[]): { category: any; trainings: any[] }[] {
  return categories.map(category => ({
    category,
    trainings: publishedTrainings(trainings.filter(t => t.data.category === category.slug)),
  }));
}
