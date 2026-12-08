import { readFile } from 'node:fs/promises';
import path from 'node:path';

export function parseScheduleCsv(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const header = lines[0].split(';');
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(';');
    const row = {};
    for (let j = 0; j < header.length; j++) {
      row[header[j].trim()] = values[j]?.trim() || '';
    }
    rows.push(row);
  }
  return rows;
}

export function normalizeProgramName(raw) {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/Kelas\s+[Ii][Ii]\s*\//g, 'Kelas I/II ')
    .replace(/\s+$/g, '');
}

// Format tanggal dd/mm/yyyy ke yyyy-mm-dd
function formatDateIndo(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const [day, month, year] = parts;
    const monthMap = {
      'Januari': '01', 'Februari': '02', 'Maret': '03', 'April': '04',
      'Mei': '05', 'Juni': '06', 'Juli': '07', 'Agustus': '08',
      'September': '09', 'Oktober': '10', 'November': '11', 'Desember': '12'
    };
    const mm = monthMap[month] || month;
    return year + '-' + mm + '-' + day.padStart(2, '0');
  }
  return dateStr;
}

function formatDateRangeIndo(dateStr) {
  if (!dateStr) return '';
  const match = dateStr.match(/(\d+)\s*[–-]\s*(\d+)\s*([A-Za-z]+)\s*(\d{4})/);
  if (match) {
    const [, startDay, endDay, monthName, year] = match;
    const monthMap = {
      'Januari': '01', 'Februari': '02', 'Maret': '03', 'April': '04',
      'Mei': '05', 'Juni': '06', 'Juli': '07', 'Agustus': '08',
      'September': '09', 'Oktober': '10', 'November': '11', 'Desember': '12'
    };
    const mm = monthMap[monthName] || monthName;
    return startDay.padStart(2, '0') + '-' + endDay.padStart(2, '0') + ' ' + monthName + ' ' + year;
  }
  return dateStr;
}

export function csvToScheduleRows(csvText, source) {
  const rows = parseScheduleCsv(csvText);
  const result = [];

  for (const row of rows) {
    const program = normalizeProgramName(row['Program Pelatihan'] || row['Program'] || '');
    const month = row['Bulan'] || row['Bulan'];
    const startDate = formatDateIndo(row['Mulai'] || row['Tanggal Pelaksanaan'] || '');
    const endDate = formatDateIndo(row['Selesai'] || '');
    const dateRange = formatDateRangeIndo(row['Tanggal Pelaksanaan'] || row['Keterangan'] || '');
    const durationText = row['Durasi (Hari Kerja)'] || row['Durasi (Hari)'] || '';
    const durationDays = durationText ? parseInt(durationText.match(/\d+/)?.[0] || '0') || 0 : 0;
    const field = row['Bidang'] || row['Field'] || undefined;
    const jp = source === 'paa' ? row['JP'] || undefined : undefined;
    const days = row['Hari'] || row['Hari Kerja'] || '';
    
    result.push({
      month,
      program,
      dateRange,
      days,
      durationDays,
      field,
      jp,
      start: startDate,
      end: endDate,
      note: row['Keterangan'] || undefined
    });
  }
  return result;
}
