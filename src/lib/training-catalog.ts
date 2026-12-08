import { readFile } from 'node:fs/promises';
import path from 'node:path';

export interface TrainingSchedule {
  id: string;
  slug: string;
  source: 'training' | 'paa';
  sourceLabel: string;
  month: string;
  program: string;
  programSlug: string;
  dateLabel: string;
  days: string;
  duration: string;
  field: string;
  jp: string;
  startDate: string;
  endDate: string;
  note: string;
}

export interface TrainingProgram {
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  source: 'training' | 'paa';
  sourceLabel: string;
  schedules: TrainingSchedule[];
}

function parseLine(line: string): string[] {
  const values: string[] = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === ';' && !quoted) {
      values.push(value.trim());
      value = '';
    } else {
      value += char;
    }
  }
  values.push(value.trim());
  return values;
}

function parseCsv(content: string): Record<string, string>[] {
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseLine(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? '']));
  });
}

export function slugify(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' dan ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function isoDate(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return '';
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function displayDate(value: string): string {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00+07:00`);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date);
}

async function readScheduleFile(filename: string, source: 'training' | 'paa'): Promise<TrainingSchedule[]> {
  const content = await readFile(path.join(process.cwd(), 'docs', filename), 'utf8');
  return parseCsv(content).map((row, index) => {
    const program = (row['Program Pelatihan'] || row.Program || '').replace(/\s+/g, ' ').trim();
    const startDate = isoDate(row.Mulai || '');
    const endDate = isoDate(row.Selesai || '');
    const sourceLabel = source === 'paa' ? 'Pesawat Angkat dan Angkut (PAA)' : 'Pelatihan K3';
    return {
      id: `${source}-${index + 1}`,
      slug: slugify(program),
      source,
      sourceLabel,
      month: row.Bulan || '',
      program,
      programSlug: slugify(program),
      dateLabel: row['Tanggal Pelaksanaan'] || '',
      days: row.Hari || '',
      duration: row['Durasi (Hari Kerja)'] || row['Durasi (Hari)'] || '',
      field: row.Bidang || (source === 'paa' ? 'PAA' : ''),
      jp: row.JP || '',
      startDate,
      endDate,
      note: row.Keterangan || '',
    };
  }).filter((item) => item.program && item.startDate && item.endDate);
}

export async function loadScheduleData(): Promise<TrainingSchedule[]> {
  const [training, paa] = await Promise.all([
    readScheduleFile('jadwal-training.csv', 'training'),
    readScheduleFile('jadwal-paa.csv', 'paa'),
  ]);
  const combined = [...training, ...paa].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.program.localeCompare(b.program));
  const seen = new Map<string, number>();
  for (const item of combined) {
    const dateKey = item.startDate.replace(/-/g, '/');
    const key = `${dateKey}/${item.slug}`;
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    if (count > 1) item.slug = `${item.slug}-${count}`;
  }
  return combined;
}

export async function loadTrainingCatalog(): Promise<TrainingProgram[]> {
  const schedules = await loadScheduleData();
  const programs = new Map<string, TrainingProgram>();
  for (const schedule of schedules) {
    const category = schedule.field || schedule.sourceLabel;
    const slug = schedule.programSlug;
    const existing = programs.get(slug);
    if (existing) {
      existing.schedules.push(schedule);
    } else {
      programs.set(slug, {
        slug,
        title: schedule.program,
        category,
        categorySlug: slugify(category),
        source: schedule.source,
        sourceLabel: schedule.sourceLabel,
        schedules: [schedule],
      });
    }
  }
  return [...programs.values()].sort((a, b) => a.title.localeCompare(b.title, 'id'));
}

export function formatScheduleDate(start: string, end: string): string {
  if (!start || !end) return '';
  return start === end ? displayDate(start) : `${displayDate(start)} – ${displayDate(end)}`;
}

export function formatMonth(value: string): string {
  if (!value) return '';
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
    .format(new Date(Date.UTC(year, month - 1, 1, 12)));
}
