import categoryColors from '../data/category-colors.json';

export function categoryClasses(colorIndex: number) {
  const color = categoryColors.find(c => c.colorIndex === colorIndex);
  if (!color) {
    return { bg: '#0B1220', textOnBg: '#FFFFFF', bgSoft: '#101A2B', textOnSoft: '#CBD5E1', border: '#1C2537', focusRing: '#F78828' };
  }
  return color;
}

export function getCategoryColorIndex(programCategory: string): number {
  const map: Record<string, number> = {
    'sertifikasi': 0,
    'non-sertifikasi': 1,
    'lain-lain': 2,
  };
  return map[programCategory] ?? 0;
}
