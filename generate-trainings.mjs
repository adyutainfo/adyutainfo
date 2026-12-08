import { csvToScheduleRows } from './scripts/import-schedule-csv.mjs';
import fs from 'node:fs';

const trainingText = fs.readFileSync('docs/jadwal-training.csv', 'utf8');
const trainingRows = csvToScheduleRows(trainingText, 'training');

const programs = new Map();
for (const row of trainingRows) {
  const prog = row.program;
  if (!programs.has(prog)) {
    programs.set(prog, { program: prog, category: row.field || 'Lain-lain', schedules: [] });
  }
  programs.get(prog).schedules.push({
    month: row.month,
    start: row.start,
    end: row.end,
    dateRange: row.dateRange,
    durationDays: row.durationDays,
    days: row.days,
    note: row.note
  });
}

for (const [prog, data] of programs) {
  const safeName = prog.replace(/[^a-z0-9]/gi, '-').toLowerCase();
  const md = '---\n' +
    'title: \"' + prog + '\"\n' +
    'draft: false\n' +
    'categorySlug: \"' + data.category + '\"\n' +
    'ulid: \"\"\n' +
    '---\n';
  fs.writeFileSync('src/content/trainings/' + safeName + '.md', md);
}
console.log('Training MD created for ' + programs.size + ' programs');
