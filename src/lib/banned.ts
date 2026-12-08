export const LEGACY_CONTACTS: string[] = [
  '081336381010',
  '6281336381010',
  '(0254) 7879220',
  '0254-7879220',
  'info@adyutabuanamandiri.com',
];

export function findBanned(text: string): string[] {
  const found: string[] = [];
  for (const contact of LEGACY_CONTACTS) {
    if (text.includes(contact)) {
      found.push(contact);
    }
  }
  return found;
}

export const PLACEHOLDER_TERMS: string[] = [
  'TODO',
  'TODO:',
  'lorem ipsum',
  'lorem',
  'placeholder',
  'nomor WhatsApp',
  'nomor telepon',
];

export function findPlaceholders(text: string): string[] {
  const found: string[] = [];
  // HTML input placeholder attributes are interface hints, not unfinished page copy.
  // Exclude those attributes so valid form fields do not trigger the content check.
  const content = text.replace(/\\splaceholder\\s*=\\s*(["']).*?\\1/gi, '');
  const lower = content.toLowerCase();
  for (const term of PLACEHOLDER_TERMS) {
    const lowerTerm = term.toLowerCase();
    if (lowerTerm === 'nomor whatsapp' || lowerTerm === 'nomor telepon') {
      // Cek pattern nomor di teks
      const nomorPattern = /\b(08\d{8}|628\d{8}|\+628\d{8})\b/g;
      const matches = content.match(nomorPattern);
      if (matches) {
        found.push(...matches);
      }
    } else if (lower.includes(lowerTerm)) {
      found.push(term);
    }
  }
  return found;
}
