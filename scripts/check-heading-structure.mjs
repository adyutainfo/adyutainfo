import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { countH1 } from './html-structure.mjs';
import { isVerificationHtml } from './is-verification-html.mjs';

const root = path.resolve('dist');
const failures = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(fullPath);
  }
  return files;
}

try {
  const pages = (await walk(root)).filter((file) => !isVerificationHtml(file, root));
  if (pages.length === 0) failures.push('Tidak ada halaman HTML di dist/.');
  for (const file of pages) {
    const html = await readFile(file, 'utf8');
    const headings = countH1(html);
    const page = path.relative(root, file).split(path.sep).join('/');
    if (headings !== 1) {
      failures.push(`${page}: harus memiliki tepat satu elemen H1; ditemukan ${headings}.`);
    }
  }
} catch (error) {
  failures.push(`Gagal membaca output build dist/: ${error instanceof Error ? error.message : String(error)}`);
}

if (failures.length) {
  console.error(`Heading structure check failed: ${failures.length} issue(s).\\n`);
  console.error(failures.map((failure) => `- ${failure}`).join('\\n'));
  process.exitCode = 1;
} else {
  console.log('Heading structure check passed: every generated HTML page has exactly one H1.');
}
