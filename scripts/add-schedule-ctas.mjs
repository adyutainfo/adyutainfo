import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schedulesDir = path.join(root, 'src/content/schedule-items');
const trainingsDir = path.join(root, 'src/content/trainings');

function scalar(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*["']?([^"'\\n]*)["']?\\s*$`, 'm'));
  return match?.[1]?.trim() ?? '';
}

function yamlString(value) {
  return JSON.stringify(value);
}

function removeExistingCta(lines) {
  const start = lines.findIndex((line) => line === 'scheduleCta:');
  if (start === -1) return lines;
  let end = start + 1;
  while (end < lines.length && (lines[end].startsWith('  ') || lines[end].trim() === '')) end += 1;
  lines.splice(start, end - start);
  return lines;
}

function buildCta({ program, dateLabel, field, duration, trainingTitle }) {
  const context = [
    `Jadwal ${program} berlangsung ${dateLabel}`,
    field ? `pada bidang ${field}` : '',
    duration ? `dengan durasi ${duration} hari` : '',
  ].filter(Boolean).join(' ');
  return [
    'scheduleCta:',
    '  eyebrow: "PENDAFTARAN JADWAL"',
    `  title: ${yamlString(`Siapkan keikutsertaan ${program}`)}`,
    `  text: ${yamlString(`${context}. Hubungi tim Adyuta untuk memastikan persyaratan, ketersediaan kelas, dan rincian pelaksanaan jadwal ini.`)}`,
    '  whatsappLabel: "Tanyakan jadwal ini"',
    `  trainingLabel: ${yamlString(`Lihat program ${trainingTitle || program}`)}`,
  ];
}

const trainingFiles = (await readdir(trainingsDir)).filter((file) => file.endsWith('.md'));
const trainingTitles = new Map();
for (const file of trainingFiles) {
  const content = await readFile(path.join(trainingsDir, file), 'utf8');
  const id = scalar(content, 'id');
  const title = scalar(content, 'title');
  if (id && title) trainingTitles.set(id, title);
}

const scheduleFiles = (await readdir(schedulesDir)).filter((file) => file.endsWith('.md')).sort();
let changed = 0;
for (const file of scheduleFiles) {
  const filePath = path.join(schedulesDir, file);
  const source = await readFile(filePath, 'utf8');
  const normalizedSource = source.startsWith('---\n') ? source : source.replace(/^---/, '---\n');
  const frontmatterStart = 4;
  const frontmatterEnd = normalizedSource.lastIndexOf('\n---');
  if (frontmatterEnd < frontmatterStart) throw new Error(`Frontmatter tidak lengkap: ${file}`);
  const frontmatter = normalizedSource.slice(frontmatterStart, frontmatterEnd);
  const program = scalar(frontmatter, 'program');
  const dateLabel = scalar(frontmatter, 'dateLabel');
  const field = scalar(frontmatter, 'field');
  const duration = scalar(frontmatter, 'duration');
  const trainingId = scalar(frontmatter, 'trainingId');
  const trainingTitle = trainingTitles.get(trainingId) ?? program;
  const lines = removeExistingCta(frontmatter.replace(/^\n/, '').split('\n'));
  const insertionIndex = lines.findIndex((line) => line.startsWith('pubDate:'));
  if (insertionIndex === -1) throw new Error(`pubDate tidak ditemukan: ${file}`);
  lines.splice(insertionIndex, 0, ...buildCta({ program, dateLabel, field, duration, trainingTitle }));
  const prefix = normalizedSource.slice(0, frontmatterStart);
  const suffix = normalizedSource.slice(frontmatterEnd);
  const next = `${prefix}${lines.join('\n')}${suffix.startsWith('\n') ? suffix : `\n${suffix}`}`;
  if (next !== source) {
    await writeFile(filePath, next);
    changed += 1;
  }
}

console.log(`Schedule CTA generated: ${changed} of ${scheduleFiles.length} schedule files updated.`);
