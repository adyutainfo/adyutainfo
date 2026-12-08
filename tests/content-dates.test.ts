import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateDates, findDuplicateDates, UTC_DATE_PATTERN } from '../src/lib/content-dates.ts';

test('format UTC tanpa ms diterima', () => {
  const ok = { file: 'a.md', pubDate: '2026-01-02T08:15:00Z', updatedDate: '2026-02-03T09:45:00Z' };
  assert.deepEqual(validateDates(ok), []);
});

test('milidetaks ditolak', () => {
  const result = validateDates({ file: 'a.md', pubDate: '2026-01-02T08:15:00.000Z', updatedDate: '2026-02-03T09:45:00Z' });
  assert.ok(result.length > 0, 'harus punya error');
  assert.ok(result[0].includes('format'), 'pesan error harus menyebut format');
});

test('tengah malam UTC ditolak', () => {
  const result = validateDates({ file: 'a.md', pubDate: '2026-01-02T00:00:00Z', updatedDate: '2026-02-03T09:45:00Z' });
  assert.ok(result.length > 0, 'harus punya error');
  assert.ok(result[0].includes('00:00'), 'pesan error harus menyebut 00:00');
});

test('updatedDate harus lebih besar', () => {
  const ok = { file: 'a.md', pubDate: '2026-01-02T08:15:00Z', updatedDate: '2026-02-03T09:45:00Z' };
  const result = validateDates({ ...ok, updatedDate: ok.pubDate });
  assert.ok(result.length > 0, 'harus punya error');
  assert.ok(result[0].includes('lebih besar'), 'pesan error harus menyebut lebih besar');
});

test('nilai kembar lintas berkas dilaporkan', () => {
  const entries = [
    { file: 'a.md', pubDate: '2026-01-02T08:15:00Z', updatedDate: '2026-02-03T09:45:00Z' },
    { file: 'b.md', pubDate: '2026-01-02T08:15:00Z', updatedDate: '2026-02-03T09:45:00Z' },
  ];
  const dups = findDuplicateDates(entries);
  assert.equal(dups.length, 2);
});
