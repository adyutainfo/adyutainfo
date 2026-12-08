import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scheduleMonth, effectiveStatus, formatDateRange, upcomingSchedules, buildNav, trainingPath } from '../src/utils/schedules.ts';

test('selesai bila endDate lewat', () => {
  const now = new Date('2026-12-09T00:00:00Z');
  assert.equal(effectiveStatus({ startDate: '2026-11-01', endDate: '2026-11-03', status: 'open' }, now), 'done');
});

test('cancelled tidak ditimpa tanggal', () => {
  const now = new Date('2026-12-09T00:00:00Z');
  assert.equal(effectiveStatus({ startDate: '2027-01-01', endDate: '2027-01-03', status: 'cancelled' }, now), 'cancelled');
});

test('bulan dikelompokkan', () => {
  assert.equal(scheduleMonth('2027-01-12'), '2027-01');
});

test('rentang tanggal satu bulan diformat ringkas', () => {
  assert.match(formatDateRange('2027-01-12', '2027-01-14'), /12/);
});

test('buildNav tanpa jadwal tidak ada /jadwal/', () => {
  assert.equal(buildNav({ hasSchedules: false }).length, 0);
});

test('buildNav dengan jadwal ada entri /jadwal/', () => {
  assert.equal(buildNav({ hasSchedules: true }).some(n => n.href.includes('/jadwal/')), true);
});

test('trainingPath mengembalikan URL lengkap', () => {
  assert.equal(trainingPath('operator-forklift'), 'https://adyuta.info/pelatihan/operator-forklift/');
});
