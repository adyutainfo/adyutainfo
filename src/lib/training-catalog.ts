import { getCollection } from 'astro:content';
import { site } from '../config/site';

export interface TrainingSchedule {
  id: string;
  title: string;
  trainingId: number;
  trainingSlug: string;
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
  howTo: { name: string; description: string; steps: Array<{ name: string; text: string }> } | undefined;
  faq: Array<{ question: string; answer: string }>;
  participantRequirements: string[];
  contentBlocks: Array<import('../content/schemas/content-blocks').ContentBlock>;
  scheduleCta: { eyebrow?: string; title: string; text: string; whatsappLabel: string; trainingLabel: string } | undefined;
  pubDate: string;
  updatedDate: string;
  robots: string | undefined;
  canonicalURL: string | undefined;
  metaDescription: string | undefined;
  ogImage: string | undefined;
  twitterImage: string | undefined;
}

export interface TrainingProgram {
  trainingId: number;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  source: 'training' | 'paa';
  sourceLabel: string;
  schedules: TrainingSchedule[];
}

export function slugify(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/&/g, ' dan ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function displayDate(value: string): string {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00+07:00`);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date);
}

export async function loadScheduleData(): Promise<TrainingSchedule[]> {
  const [scheduleEntries, trainingEntries] = await Promise.all([
    getCollection('schedules', ({ data }) => !data.draft),
    getCollection('trainings'),
  ]);
  const trainingById = new Map(trainingEntries.map((entry) => [entry.data.id, entry]));
  const missingRelations: string[] = [];
  const schedules = scheduleEntries.map((entry) => {
    const data = entry.data;
    const training = trainingById.get(data.trainingId);
    if (!training) {
      missingRelations.push(`${entry.id} → training ID ${data.trainingId}`);
      return null;
    }
    const sourceLabel = data.source === 'paa' ? 'Pesawat Angkat dan Angkut (PAA)' : 'Pelatihan K3';
    return {
      id: String(data.id),
      title: data.title,
      trainingId: data.trainingId,
      trainingSlug: training.id,
      slug: data.scheduleSlug,
      source: data.source,
      sourceLabel,
      month: data.month,
      program: data.program,
      programSlug: training.id,
      dateLabel: data.dateLabel,
      days: data.days,
      duration: data.duration,
      field: data.field || (data.source === 'paa' ? 'PAA' : ''),
      jp: data.jp,
      startDate: data.startDate,
      endDate: data.endDate,
      note: data.note,
      howTo: data.howTo,
      faq: data.faq,
      participantRequirements: data.participantRequirements,
      contentBlocks: data.contentBlocks,
      scheduleCta: data.scheduleCta,
      pubDate: data.pubDate,
      updatedDate: data.updatedDate,
      robots: data.robots,
      canonicalURL: data.canonicalURL,
      metaDescription: data.metaDescription,
      ogImage: data.ogImage,
      twitterImage: data.twitterImage,
    } satisfies TrainingSchedule;
  }).filter((item): item is TrainingSchedule => item !== null);
  if (missingRelations.length) throw new Error(`Jadwal memiliki relasi pelatihan yang tidak ditemukan: ${missingRelations.join(', ')}`);
  return schedules.sort((a, b) => a.startDate.localeCompare(b.startDate) || a.program.localeCompare(b.program, 'id'));
}

export async function loadTrainingCatalog(): Promise<TrainingProgram[]> {
  const schedules = await loadScheduleData();
  const programs = new Map<number, TrainingProgram>();
  for (const schedule of schedules) {
    const category = schedule.field || schedule.sourceLabel;
    const existing = programs.get(schedule.trainingId);
    if (existing) {
      existing.schedules.push(schedule);
    } else {
      programs.set(schedule.trainingId, {
        trainingId: schedule.trainingId,
        slug: schedule.trainingSlug,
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

export function scheduleDescription(schedule: Pick<TrainingSchedule, 'program' | 'startDate' | 'endDate' | 'metaDescription'>): string {
  const dateLabel = formatScheduleDate(schedule.startDate, schedule.endDate);
  return schedule.metaDescription ?? `Jadwal Pelatihan ${schedule.program} tanggal ${dateLabel} di ${site.trainingVenue.name}. Informasi jadwal, durasi, dan pendaftaran pelatihan dari ${site.name}.`;
}

export function formatMonth(value: string): string {
  if (!value) return '';
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
    .format(new Date(Date.UTC(year, month - 1, 1, 12)));
}
