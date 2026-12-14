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
async function validateRelations(files, collection, trainingIds, scheduleIds = new Set()) {
  for (const file of files) {
    const yaml = frontmatter(await readFile(file, 'utf8'), path.relative(root, file));
    if (/^relatedPrograms\s*:/m.test(yaml)) {
      throw new Error(file + ': relatedPrograms sudah tidak didukung; gunakan relatedTrainingIds berupa ID numerik.');
    }
    const match = yaml.match(/^relatedTrainingIds:\s*(\[[\s\S]*?\])/m);
    if (!match) {
      if (/^relatedTrainingIds\s*:/m.test(yaml)) {
        throw new Error(file + ': relatedTrainingIds harus berupa array ID numerik.');
      }
      continue;
    }
    const raw = match[1].slice(1, -1).trim();
    const ids = raw ? raw.split(',').map((value) => Number(value.trim())) : [];
    for (const id of ids) {
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error(file + ': relatedTrainingIds harus berisi bilangan bulat positif.');
      }
      if (!trainingIds.has(id)) {
        throw new Error(file + ': relatedTrainingIds berisi ID pelatihan yang tidak ditemukan: ' + id + '.');
      }
    }
    const scheduleMatch = yaml.match(/^scheduleId:\s*(\d+)\s*$/m);
    if (/^scheduleId\s*:/m.test(yaml) && !scheduleMatch) {
      throw new Error(file + ': scheduleId harus berupa bilangan bulat positif.');
    }
    if (scheduleMatch) {
      const scheduleId = Number(scheduleMatch[1]);
      if (!scheduleIds.has(scheduleId)) {
        throw new Error(file + ': scheduleId berisi ID schedule yang tidak ditemukan: ' + scheduleId + '.');
      }
    }
  }
}

const trainingFiles = await walk(path.join(root, 'src/content/trainings'));
const trainingIds = new Set();
for (const file of trainingFiles) {
  const yaml = frontmatter(await readFile(file, 'utf8'), path.relative(root, file));
  const id = Number(yaml.match(/^id:\s*(\d+)\s*$/m)?.[1]);
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error(file + ': ID pelatihan tidak valid.');
  if (trainingIds.has(id)) throw new Error(file + ': ID pelatihan duplikat: ' + id + '.');
  trainingIds.add(id);
}
await validateRelations(trainingFiles, 'trainings', trainingIds);

const scheduleFiles = await walk(path.join(root, 'src/content/schedule-items'));
const scheduleIds = new Set();
for (const file of scheduleFiles) {
  const yaml = frontmatter(await readFile(file, 'utf8'), path.relative(root, file));
  const scheduleId = Number(yaml.match(/^id:\s*(\d+)\s*$/m)?.[1]);
  if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) throw new Error(file + ': ID schedule tidak valid.');
  if (scheduleIds.has(scheduleId)) throw new Error(file + ': ID schedule duplikat: ' + scheduleId + '.');
  scheduleIds.add(scheduleId);
  const id = Number(yaml.match(/^trainingId:\s*(\d+)\s*$/m)?.[1]);
  if (!trainingIds.has(id)) throw new Error(file + ': trainingId ' + id + ' tidak memiliki master pelatihan.');
}
for (const collection of ['articles', 'guides']) {
  const directory = path.join(root, 'src/content', collection);
  const files = await walk(directory);
  await validateRelations(files, collection, trainingIds, scheduleIds);
}
console.log('Content relations validation passed: ' + trainingIds.size + ' training masters and ' + scheduleFiles.length + ' schedule records checked.');
