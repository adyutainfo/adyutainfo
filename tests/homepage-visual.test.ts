import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const homepage = readFileSync('src/pages/index.astro', 'utf8');

test('homepage exposes the Industrial Editorial visual structure', () => {
  assert.match(homepage, /<main id="konten" class="editorial-home page-composition page-composition-home">/);
  assert.match(homepage, /class="[^"]*hero-stage[^"]*"/);
  assert.match(homepage, /class="[^"]*service-layout[^"]*"/);
  assert.match(homepage, /class="[^"]*program-rail[^"]*"/);
  assert.match(homepage, /class="[^"]*schedule-agenda[^"]*"/);
  assert.match(homepage, /class="knowledge-feature"/);
  assert.match(homepage, /id="kontak" class="contact-section"/);
});
