import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const schema = await readFile(path.join(root, 'src/content/schemas/content-blocks.ts'), 'utf8');
const registry = await readFile(path.join(root, 'src/components/blocks.ts'), 'utf8');
const renderer = await readFile(path.join(root, 'src/components/blocks/BlockRenderer.astro'), 'utf8');

const schemaTypes = [...schema.matchAll(/type:\s*z\.literal\('([^']+)'\)/g)].map((match) => match[1]);
const registryTypes = [...registry.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9]*):\s*\{/gm)].map((match) => match[1]);
const rendererTypes = [...renderer.matchAll(/block\.type\s*===\s*'([^']+)'/g)].map((match) => match[1]);
const unique = (items) => [...new Set(items)];
const missingRegistry = schemaTypes.filter((type) => !registryTypes.includes(type));
const missingRenderer = schemaTypes.filter((type) => !rendererTypes.includes(type));
const unknownRegistry = registryTypes.filter((type) => !schemaTypes.includes(type));

if (missingRegistry.length || missingRenderer.length || unknownRegistry.length) {
  console.error('Validasi registry/renderer block gagal.');
  if (missingRegistry.length) console.error('Tidak ada di registry:', missingRegistry.join(', '));
  if (missingRenderer.length) console.error('Tidak ada renderer:', missingRenderer.join(', '));
  if (unknownRegistry.length) console.error('Registry tanpa schema:', unknownRegistry.join(', '));
  process.exit(1);
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(target));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(target);
  }
  return files;
}

const contentRoot = path.join(root, 'src/content');
const contentFiles = await walk(contentRoot);
const unsupported = [];
for (const file of contentFiles) {
  const text = await readFile(file, 'utf8');
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---\s*$/);
  if (!frontmatter) continue;
  const usedTypes = [...frontmatter[1].matchAll(/^\s{2}- type:\s*([A-Za-z][A-Za-z0-9]*)\s*$/gm)].map((match) => match[1]);
  for (const type of unique(usedTypes)) {
    if (!schemaTypes.includes(type)) unsupported.push(`${path.relative(root, file)}: ${type}`);
  }
}
if (unsupported.length) {
  console.error('Tipe block konten tidak didukung schema:', unsupported.join('; '));
  process.exit(1);
}

console.log(`Content block validation passed: ${schemaTypes.length} block types have schema, registry, and renderer coverage; ${contentFiles.length} content files checked.`);
