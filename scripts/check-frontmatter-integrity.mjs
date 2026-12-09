// Memastikan setiap berkas konten benar-benar menaruh seluruh datanya di dalam frontmatter.
// Konten di luar frontmatter tidak pernah dirender oleh layout, sehingga apa pun yang berada
// di body (termasuk frontmatter yang terpotong akibat delimiter "---" nyasar) adalah data hilang.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const contentRoot = path.resolve('src/content');
// Editorial collections (articles/guides/trainings/glossary) render Markdown bodies.
// This legacy guard applies only to block-driven page and service records.
const collections = ['pages', 'services'];
const frontmatterKeyPattern = /^(?:id|slug|parent|ulid|title|description|pubDate|updatedDate|draft|image|featuredImage|featuredImageAlt|socialImage|contentType|serviceArea|relatedArticles|relatedType|relatedId|blocks):\s/m;
const errors = [];
let checked = 0;

// Reject Markdown presentation syntax in metadata across every editorial collection.
// The body remains Markdown-capable; only the YAML frontmatter is checked here.
for (const collection of ['articles', 'guides', 'trainings', 'glossary']) {
  for (const file of await markdownFiles(path.join(contentRoot, collection))) {
    const source = await readFile(file, 'utf8');
    const lines = source.split(/\r?\n/);
    if (lines[0]?.trim() !== '---') continue;
    const closing = lines.findIndex((line, index) => index > 0 && /^---\s*$/.test(line));
    if (closing < 0) continue;
    const frontmatter = lines.slice(1, closing).join('\n');
    for (const violation of findMarkdownInFrontmatter(frontmatter)) {
      errors.push(relative(process.cwd(), file) + ': sintaks Markdown tidak boleh berada di frontmatter (baris ' + (violation.line + 2) + '): ' + violation.reason);
    }
  }
}

for (const collection of collections) {
  for (const file of await markdownFiles(path.join(contentRoot, collection))) {
    checked++;
    const source = await readFile(file, 'utf8');
    const lines = source.split(/\r?\n/);
    const label = relative(process.cwd(), file);

    if (lines[0]?.trim() !== '---') {
      errors.push(label + ': baris pertama harus "---" (frontmatter wajib berada di awal berkas)');
      continue;
    }

    const delimiters = [];
    lines.forEach((line, index) => {
      if (/^---\s*$/.test(line)) delimiters.push(index);
    });

    if (delimiters.length < 2) {
      errors.push(label + ': frontmatter tidak ditutup; tambahkan baris "---" penutup');
      continue;
    }

    if (delimiters.length > 2) {
      errors.push(
        label + ': ditemukan ' + delimiters.length + ' baris "---" pada baris ' +
        delimiters.map((index) => index + 1).join(', ') +
        '; frontmatter hanya boleh dibuka dan ditutup sekali. Hapus delimiter berlebih setelah baris ' +
        (delimiters[1] + 1) + ' dan pindahkan isinya ke dalam frontmatter',
      );
      continue;
    }

    const frontmatter = lines.slice(1, delimiters[1]).join('\n');
    const markdownViolations = findMarkdownInFrontmatter(frontmatter);
    for (const violation of markdownViolations) {
      errors.push(label + ': sintaks Markdown tidak boleh berada di frontmatter (baris ' + (violation.line + 2) + '): ' + violation.reason);
    }

    const body = lines.slice(delimiters[1] + 1).join('\n').trim();
    if (!body) continue;

    const truncatedFrontmatter = frontmatterKeyPattern.test(body);
    errors.push(
      label + ': ada konten setelah frontmatter penutup (mulai baris ' + (delimiters[1] + 2) + ')' +
      (truncatedFrontmatter
        ? '. Isi tersebut tampak seperti frontmatter yang terpotong (mis. key "blocks:" atau "title:"), sehingga seluruh data blok tidak akan dirender'
        : '. Konten di luar frontmatter tidak pernah dirender; pindahkan data ke frontmatter atau hapus body'),
    );
  }
}

if (errors.length) {
  console.error('Frontmatter integrity check failed: ' + errors.length + ' issue(s) across ' + checked + ' Markdown files.\n');
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Frontmatter integrity check passed: ' + checked + ' Markdown files checked.');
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

function findMarkdownInFrontmatter(source) {
  const patterns = [
    { regex: /!?\[[^\]\n]+\]\([^\)\n]+\)/g, reason: 'tautan atau gambar Markdown' },
    { regex: /\*\*[^*\n]+\*\*|__[^_\n]+__/g, reason: 'teks tebal Markdown' },
    { regex: /(?<!\*)\*[^*\n]+\*(?!\*)|(?<!_)_[^_\n]+_(?!_)/g, reason: 'teks miring Markdown' },
    { regex: /~~[^~\n]+~~/g, reason: 'teks coret Markdown' },
    { regex: /`{1,3}[^\n`]+`{1,3}/g, reason: 'kode inline Markdown' },
    { regex: /^\s{0,3}#{1,6}\s+\S/gm, reason: 'heading Markdown' },
    { regex: /^\s{0,3}>\s+\S/gm, reason: 'blockquote Markdown' },
    { regex: /^\s{0,3}(?:\*\s+|\+\s+)\S/gm, reason: 'daftar Markdown (gunakan struktur YAML)' },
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
