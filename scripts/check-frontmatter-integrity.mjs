// Enforce that every content .md file is a single YAML metadata document.
// The .md extension is retained for Astro collection compatibility; Markdown formatting and body are forbidden.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const contentRoot = path.resolve('src/content');
const errors = [];
let checked = 0;

for (const file of await markdownFiles(contentRoot)) {
  checked++;
  const source = await readFile(file, 'utf8');
  const lines = source.split(/\r?\n/);
  const label = relative(process.cwd(), file);

  if (lines[0]?.trim() !== '---') {
    errors.push(label + ': baris pertama harus "---"; seluruh isi file wajib berupa YAML frontmatter');
    continue;
  }

  const delimiters = [];
  lines.forEach((line, index) => {
    if (/^---\s*$/.test(line)) delimiters.push(index);
  });

  if (delimiters.length !== 2) {
    errors.push(label + ': harus memiliki tepat dua delimiter "---" (pembuka dan penutup); ditemukan ' + delimiters.length);
    continue;
  }

  const yaml = lines.slice(1, delimiters[1]).join('\n');
  for (const violation of findMarkdownInYaml(yaml)) {
    errors.push(label + ': format Markdown dilarang; gunakan data YAML (baris ' + (violation.line + 2) + '): ' + violation.reason);
  }

  const body = lines.slice(delimiters[1] + 1).join('\n').trim();
  if (body) {
    errors.push(label + ': terdapat isi setelah delimiter penutup pada baris ' + (delimiters[1] + 2) + '; body Markdown maupun teks biasa tidak diperbolehkan—pindahkan seluruh konten ke struktur YAML sebelum delimiter penutup');
  }
}

if (errors.length) {
  console.error('YAML-only content check failed: ' + errors.length + ' issue(s) across ' + checked + ' Markdown files.\n');
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('YAML-only content check passed: ' + checked + ' files checked.');
}

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(fullPath));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(fullPath);
  }
  return files;
}

function relative(from, to) {
  return path.relative(from, to).split(path.sep).join('/');
}

function findMarkdownInYaml(source) {
  const patterns = [
    { regex: /!?\[[^\]\n]+\]\([^\)\n]+\)/g, reason: 'tautan atau gambar Markdown' },
    { regex: /\*\*[^*\n]+\*\*|__[^_\n]+__/g, reason: 'teks tebal Markdown' },
    { regex: /(?<!\*)\*[^*\n]+\*(?!\*)|(?<![\\w/])_[^_\n]+_(?![\\w/])/g, reason: 'teks miring Markdown' },
    { regex: /~~[^~\n]+~~/g, reason: 'teks coret Markdown' },
    { regex: /`{1,3}[^\n`]+`{1,3}/g, reason: 'kode inline Markdown' },
    { regex: /^\s{0,3}#{1,6}\s+\S/gm, reason: 'heading Markdown' },
    { regex: /^\s{0,3}>\s+\S/gm, reason: 'blockquote Markdown' },
    { regex: /^\s{0,3}(?:\*\s+|\+\s+)\S/gm, reason: 'daftar Markdown; gunakan sequence YAML dengan tanda minus' },
    { regex: /^\s{0,3}`{3,}.*$/gm, reason: 'code fence Markdown' },
  ];
  const violations = [];
  for (const { regex, reason } of patterns) {
    for (const match of source.matchAll(regex)) {
      violations.push({ line: source.slice(0, match.index).split('\n').length - 1, reason });
    }
  }
  return violations;
}
