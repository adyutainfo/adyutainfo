// Validate the editorial opening paragraph of every training entry.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('src/content/trainings');
const errors = [];
let checked = 0;

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(fullPath));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(fullPath);
  }
  return files;
}

function readYamlString(source, key) {
  const match = source.match(new RegExp('^' + key + ':\\s*(.*?)\\s*$', 'm'));
  if (!match) return undefined;
  const value = match[1].trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    try { return JSON.parse(value); } catch { return value.slice(1, -1); }
  }
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
  return value;
}

function firstParagraph(source) {
  const blocks = source.match(/contentBlocks:\s*([\s\S]*?)(?=\n[A-Za-z][A-Za-z0-9_]*:|\n---\s*$)/m)?.[1] ?? '';
  const match = blocks.match(/-\s+type:\s*paragraph\s*\r?\n\s+text:\s*(.+)$/m);
  if (!match) return undefined;
  const value = match[1].trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    try { return JSON.parse(value); } catch { return value.slice(1, -1); }
  }
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
  return value;
}

function normalize(value) {
  return value.normalize('NFC').replace(/\s+/g, ' ').trim();
}

for (const file of await markdownFiles(root)) {
  checked++;
  const source = await readFile(file, 'utf8');
  const label = path.relative(process.cwd(), file).split(path.sep).join('/');
  const title = readYamlString(source, 'title');
  const paragraph = firstParagraph(source);

  if (!title) {
    errors.push(label + ': field title wajib tersedia sebagai string frontmatter.');
    continue;
  }
  if (!paragraph) {
    errors.push(label + ': contentBlocks wajib memiliki minimal satu block type: paragraph.');
    continue;
  }

  const normalizedTitle = normalize(title);
  const normalizedParagraph = normalize(paragraph);
  const requiredOpening = normalizedTitle + ' adalah ';
  if (!normalizedParagraph.startsWith(requiredOpening)) {
    errors.push(label + ': paragraf pertama wajib diawali persis dengan "' + requiredOpening.trim() + ' …"; ditemukan "' + normalizedParagraph.slice(0, 160) + '".');
    continue;
  }

  const explanation = normalizedParagraph.slice(requiredOpening.length).trim();
  if (explanation.length < 30 || /^[.!?…]/.test(explanation)) {
    errors.push(label + ': setelah "' + normalizedTitle + ' adalah" harus ada penjelasan substantif (minimal 30 karakter), bukan pengulangan judul atau kalimat kosong.');
  }

  const definition = readYamlString(source, 'definition');
  if (!definition) {
    errors.push(label + ': frontmatter wajib memiliki definition.');
  } else if (normalize(definition) !== normalizedParagraph) {
    errors.push(label + ': definition harus sama persis dengan paragraf pertama contentBlocks.');
  } else {
    const wordCount = definition.trim().split(/\\s+/).length;
    if (wordCount < 35 || wordCount > 55) {
      errors.push(label + ': definition harus ringkas, 35–55 kata; ditemukan ' + wordCount + ' kata.');
    }
  }

  const glossaryBlock = source.match(/^glossary:\\s*\\r?\\n([\\s\\S]*?)(?=^[A-Za-z][A-Za-z0-9_]*:|^---\\s*$)/m)?.[1] ?? '';
  const glossaryTerms = [...glossaryBlock.matchAll(/^\\s+- term:\\s*(.+)$/gm)].map((match) => {
    const value = match[1].trim();
    try { return JSON.parse(value); } catch { return value.replace(/^["']|["']$/g, ''); }
  });
  if (glossaryTerms.length < 3 || glossaryTerms.length > 10) {
    errors.push(label + ': glossary wajib berisi 3–10 istilah kontekstual.');
  }
  const uniqueTerms = new Set(glossaryTerms.map((term) => normalize(term).toLocaleLowerCase('id-ID')));
  if (uniqueTerms.size !== glossaryTerms.length) {
    errors.push(label + ': glossary tidak boleh memiliki istilah duplikat.');
  }
}

if (errors.length) {
  console.error('Training opening paragraph check failed: ' + errors.length + ' issue(s) across ' + checked + ' training files.\n');
  console.error(errors.map((error) => '- ' + error).join('\n'));
  process.exitCode = 1;
} else {
  console.log('Training opening paragraph check passed: ' + checked + ' training files validated.');
}
