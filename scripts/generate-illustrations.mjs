import fs from 'node:fs';
import path from 'node:path';

// Pastikan direktori ada
const ILLUSTRATIONS_DIR = path.join(process.cwd(), 'public', 'images', 'illustrations');
fs.mkdirSync(ILLUSTRATIONS_DIR, { recursive: true });

const prompts = [
  // 12 illustrations for 12 months
  { name: 'abstract-01', description: 'Abstraction with diagonal lines in orange on dark background' },
  { name: 'abstract-02', description: 'Geometric abstraction with orange accents' },
  { name: 'abstract-03', description: 'Minimalist pattern with orange-ink contrast' },
  { name: 'abstract-04', description: 'Diagonal gradient with ink base and orange accent' },
  { name: 'abstract-05', description: 'Abstract shapes with orange-ink interplay' },
  { name: 'abstract-04', description: 'Dynamic diagonal composition' },
  { name: 'abstract-05', description: 'Organic forms with orange highlights' },
  { name: 'abstract-06', description: 'Symmetrical pattern with orange base' },
  { name: 'abstract-07', description: 'Broken grid with orange accents' },
  { name: 'abstract-08', description: 'Wave pattern with ink-base and orange' },
  { name: 'abstract-09', description: 'Cluster of geometric shapes' },
  { name: 'abstract-10', description: 'Layered abstraction with depth' },
];

const baseSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">' +
  '<defs>' +
    '<linearGradient id="inkGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" style="stop-color:#0B1220" />' +
      '<stop offset="100%" style="stop-color:#101A2B" />' +
    '</linearGradient>' +
    '<linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" style="stop-color:#F78828" />' +
      '<stop offset="100%" style="stop-color:#FFB86C" />' +
    '</linearGradient>' +
  '</defs>' +
  '<rect width="1200" height="630" fill="url(#inkGrad)" />' +
  '<g transform="translate(60,60)">';

for (let i = 1; i <= 12; i++) {
  const name = prompts[i - 1].name;
  const svg = baseSvg +
    '<path d="M100 100 C' + (200 + i*20) + ' 200, ' + (300 + i*10) + ' 300, ' + (400 + i*5) + ' 400 C' + (500 + i*15) + ' 500, ' + (600 + i*8) + ' 600 C' + (700 + i*12) + ' 700, ' + (800 + i*5) + ' 800 C' + (900 + i*18) + ' 900, ' + (1000 + i*7) + ' 1000 C' + (1100 + i*3) + ' 1100, 1100 1100 L1100 100 L100 100 Z" ' +
    'fill="url(#orangeGrad)" opacity="0.3" />' +
    '<circle cx="' + (200 + i*30) + ' cy="' + (300) + ' r="' + (20 + i*5) + '" fill="#F78828" />' +
    '<circle cx="' + (400 + i*30) + ' cy="' + (500) + '" r="' + (25 + i*4) + '" fill="#0B1220" />' +
    '</g>' +
  '</svg>';
  
  const svgPath = path.join(ILLUSTRATIONS_DIR, name + '.svg');
  fs.writeFileSync(svgPath, svg);
  console.log('Generated: ' + svgPath);
}

console.log('Generated 12 abstract illustrations in orange-ink palette');
