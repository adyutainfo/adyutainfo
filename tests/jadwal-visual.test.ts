import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync('src/pages/jadwal/index.astro', 'utf8');

test('schedule calendar exposes the editorial visual structure', () => {
  assert.match(page, /class="schedule-calendar-page page-composition page-composition-schedule"/);
  assert.match(page, /class="[^\"]*schedule-calendar-page[^\"]*"/);
  assert.match(page, /class="[^\"]*schedule-calendar-hero[^\"]*"/);
  assert.match(page, /class="[^\"]*schedule-calendar-toolbar[^\"]*"/);
  assert.match(page, /class="[^\"]*schedule-status-legend[^\"]*"/);
  assert.match(page, /class="[^\"]*schedule-list[^\"]*"/);
});
