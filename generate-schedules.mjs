import { csvToScheduleRows } from './scripts/import-schedule-csv.mjs';
import fs from 'node:fs';

const trainingText = fs.readFileSync('docs/jadwal-training.csv', 'utf8');
const trainingRows = csvToScheduleRows(trainingText, 'training');

const paaText = fs.readFileSync('docs/jadwal-paa.csv', 'utf8');
const paaRows = csvToScheduleRows(paaText, 'paa');

// Combine all rows
const allRows = [...trainingRows, ...paaRows];

// Group by month + program to avoid duplicates
const grouped = new Map();
for (const row of allRows) {
  const key = row.month + '|' + row.program;
  if (!grouped.has(key)) {
    grouped.set(key, []);
  }
  grouped.get(key).push(row);
}

// Create schedule MD files
let scheduleCount = 0;
for (const [key, rows] of grouped) {
  // Sort by start date
  rows.sort((a, b) => new Date(a.start) - new Date(b.start));
  
  const month = rows[0].month;
  const safeMonth = month.replace(/\s+/g, '-');
  
  // Build the training entries for this month
  const trainingEntries = new Map();
  for (const row of rows) {
    const prog = row.program;
    if (!trainingEntries.has(prog)) {
      trainingEntries.set(prog, []);
    }
    trainingEntries.get(prog).push({
      start: row.start,
      end: row.end,
      dateRange: row.dateRange,
      days: row.days,
      durationDays: row.durationDays,
      note: row.note,
      jp: row.jp
    });
  }
  
  // Write schedule MD
  const lines = ['---\n'];
  lines.push('title: \"Jadwal Pelatihan ' + month + ' 2027\"\n');
  lines.push('draft: false\n');
  lines.push('month: \"' + month + '\"\n');
  lines.push('trainingCount: ' + trainingEntries.size + '\n');
  lines.push('---\n');
  
  // Add training entries
  for (const [prog, entries] of trainingEntries) {
    const safeProg = prog.replace(/[^a-z0-9]/gi, '-').toLowerCase();
    lines.push('\n## ' + prog + '\n');
    for (const e of entries) {
      lines.push('- **' + e.start + '–' + e.end + '**: ' + e.dateRange);
      if (e.durationDays) lines.push('   - Durasi: ' + e.durationDays + ' hari');
      if (e.days) lines.push('   - Hari: ' + e.days);
      if (e.jp) lines.push('   - JP: ' + e.jp);
      if (e.note) lines.push('   - Catatan: ' + e.note);
    }
  }
  
  fs.writeFileSync('src/content/schedules/' + safeMonth + '.md', lines.join('\n'));
  scheduleCount++;
}
console.log('Schedule MD created for ' + scheduleCount + ' months');
