import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(file));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(file);
  }
  return files;
}
function frontmatter(text, file) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\s*$/);
  if (!match) throw new Error(file + ': YAML frontmatter tidak valid.');
  return match[1];
}
const trainingFiles = await walk(path.join(root, 'src/content/trainings'));
const trainingIds = new Set();
for (const file of trainingFiles) {
  const yaml = frontmatter(await readFile(file, 'utf8'), path.relative(root, file));
  const id = Number(yaml.match(/^id:\s*(\d+)\s*$/m)?.[1]);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error(file + ': ID pelatihan tidak valid.');
  trainingIds.add(id);
}
const scheduleFiles = await walk(path.join(root, 'src/content/schedule-items'));
for (const file of scheduleFiles) {
  const yaml = frontmatter(await readFile(file, 'utf8'), path.relative(root, file));
  const id = Number(yaml.match(/^trainingId:\s*(\d+)\s*$/m)?.[1]);
  if (!trainingIds.has(id)) throw new Error(file + ': trainingId ' + id + ' tidak memiliki master pelatihan.');
}
for (const collection of ['articles', 'guides']) {
  const directory = path.join(root, 'src/content', collection);
  const files = await walk(directory);
  for (const file of files) {
    const yaml = frontmatter(await readFile(file, 'utf8'), path.relative(root, file));
    const match = yaml.match(/^relatedTrainingIds:\s*\[([^\]]*)\]/m);
    if (!match) continue;
    const ids = match[1].split(',').map((value) => Number(value.trim())).filter(Number.isFinite);
    for (const id of ids) if (!trainingIds.has(id)) throw new Error(file + ': relatedTrainingIds berisi ID pelatihan yang tidak ditemukan: ' + id + '.');
  }
}
console.log('Content relations validation passed: ' + trainingIds.size + ' training masters and ' + scheduleFiles.length + ' schedule records checked.');
