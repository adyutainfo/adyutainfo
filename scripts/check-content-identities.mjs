import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('src/content');
const ulidPattern = /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/;
const seenIds = new Map();
const seenUlids = new Map();
const errors = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== '.keep') {
      const relative = path.relative(process.cwd(), file);
      const content = fs.readFileSync(file, 'utf8');
      const match = content.match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---(?:\\r?\\n|$)/);
      if (!match) {
        errors.push(`${relative}: frontmatter tidak ditemukan.`);
        continue;
      }
      const yaml = match[1];
      const idMatches = [...yaml.matchAll(/^id:\\s*(.*?)\\s*$/gm)];
      const ulidMatches = [...yaml.matchAll(/^ulid:\\s*["']?(.*?)["']?\\s*$/gm)];
      if (idMatches.length !== 1) errors.push(`${relative}: harus memiliki tepat satu field id.`);
      if (ulidMatches.length !== 1) errors.push(`${relative}: harus memiliki tepat satu field ulid.`);

      const rawId = idMatches[0]?.[1];
      const id = rawId && /^\\d+$/.test(rawId) ? Number(rawId) : NaN;
      if (!Number.isSafeInteger(id) || id <= 0) {
        errors.push(`${relative}: id harus bilangan bulat positif.`);
      } else if (seenIds.has(id)) {
        errors.push(`${relative}: id ${id} duplikat dengan ${seenIds.get(id)}.`);
      } else {
        seenIds.set(id, relative);
      }

      const ulid = ulidMatches[0]?.[1];
      if (!ulidPattern.test(ulid ?? '')) {
        errors.push(`${relative}: ulid harus ULID valid 26 karakter Crockford Base32.`);
      } else if (seenUlids.has(ulid)) {
        errors.push(`${relative}: ulid duplikat dengan ${seenUlids.get(ulid)}.`);
      } else {
        seenUlids.set(ulid, relative);
      }
    }
  }
}

walk(root);
if (errors.length) {
  console.error('Validasi identitas konten gagal:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Identitas konten valid: ${seenIds.size} ID numerik positif dan ${seenUlids.size} ULID unik.`);
