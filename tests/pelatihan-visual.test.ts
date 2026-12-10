import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync('src/pages/pelatihan/index.astro', 'utf8');

test('program catalog exposes the editorial visual structure', () => {
  assert.match(page, /class="program-catalog-page page-composition page-composition-program"/);
  assert.match(page, /class="[^"]*program-catalog-page[^"]*"/);
  assert.match(page, /class="[^"]*program-catalog-hero[^"]*"/);
  assert.match(page, /class="[^"]*program-catalog-toolbar[^"]*"/);
  assert.match(page, /class="[^"]*program-grid[^"]*"/);
  assert.match(page, /class="[^"]*catalog-cta-band[^"]*"/);
});
