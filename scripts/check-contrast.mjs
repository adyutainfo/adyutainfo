import { readFile } from 'node:fs/promises';
import { contrastRatio, wcagLevel } from '../src/lib/contrast.ts';

async function main() {
  const tokensSource = await readFile('src/styles/tokens.css', 'utf8');
  const pairsSource = await readFile(new URL('../src/data/contrast-pairs.json', import.meta.url), 'utf8');
  const pairs = JSON.parse(pairsSource);

  let allPass = true;

  for (const entry of pairs) {
    const fg = entry.fg;
    const bg = entry.bg;
    const min = entry.min;

    // Cek baris token (case-insensitive)
    const lines = tokensSource.split('\n');
    const foundLines = lines.filter(l => l.toLowerCase().includes(fg.toLowerCase()) || l.toLowerCase().includes(bg.toLowerCase()));
    const tokenPresent = foundLines.length > 0;

    if (!tokenPresent) {
      console.log('X ' + entry.name + ': warna ' + fg + ' / ' + bg + ' - nilai tidak ada di token');
      allPass = false;
      continue;
    }

    try {
      const ratio = contrastRatio(fg, bg);
      const level = wcagLevel(ratio);
      const pass = ratio >= min;
      if (!pass) allPass = false;
      console.log((pass ? 'OK' : 'FAIL') + ' ' + entry.name + ': ratio=' + ratio.toFixed(3) + ' level=' + level + ' min=' + min);
    } catch (e) {
      console.log('X ' + entry.name + ': error - ' + e.message);
      allPass = false;
    }
  }

  if (allPass) {
    console.log('\nAll contrast checks passed!');
    process.exit(0);
  } else {
    console.log('\nSome contrast checks FAILED!');
    process.exit(1);
  }
}

main().catch(e => { console.error(e); process.exit(1); });
