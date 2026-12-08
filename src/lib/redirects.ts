export function validateRedirects(entries: { from: string; to: string }[], known: Set<string>): string[] {
  const errors: string[] = [];

  // Cek duplikat from
  const fromSeen = new Set<string>();
  for (const entry of entries) {
    if (fromSeen.has(entry.from)) {
      errors.push('Duplicate from: ' + entry.from);
    }
    fromSeen.add(entry.from);
  }

  // Cek from tanpa garis miring awal
  for (const entry of entries) {
    if (!entry.from.startsWith('/')) {
      errors.push('from tanpa garis miring awal: ' + entry.from);
    }
  }

  // Cek to tidak ada di known
  for (const entry of entries) {
    if (!known.has(entry.to) && entry.to !== '/') {
      errors.push('to tidak dikenal: ' + entry.to);
    }
  }

  // Cek to: '/' dari /about-company/ (redirect massal ke beranda)
  const aboutToRoot = entries.find(e => e.from === '/about-company/' && e.to === '/');
  if (aboutToRoot) {
    errors.push('Redirect massal dari /about-company/ ke / tidak diizinkan');
  }

  return errors;
}

export function toVercel(entries: { from: string; to: string }[]): string {
  const lines = entries.map(e => `${e.from} => ${e.to}`).join('\n');
  return `[[Redirects]]
${lines}
`;
}

export function toHtaccess(entries: { from: string; to: string }[]): string {
  const lines = entries.map(e => `Redirect 301 ${e.from} ${e.to}`).join('\n');
  return `# Redirects Adyuta\n${lines}\n`;
}
