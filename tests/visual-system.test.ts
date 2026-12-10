import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const globalStyles = readFileSync('src/styles/global.css', 'utf8');
const catalogStyles = readFileSync('src/styles/catalog.css', 'utf8');
const programCard = readFileSync('src/components/shared/ProgramCard.astro', 'utf8');
const scheduleCard = readFileSync('src/components/shared/ScheduleCard.astro', 'utf8');
const siteLayout = readFileSync('src/layouts/SiteLayout.astro', 'utf8');

test('visual tokens expose the shared safety editorial contract', () => {
  for (const token of [
    '--space-section',
    '--space-container',
    '--surface-elevated',
    '--border-subtle',
    '--shadow-soft',
    '--motion-standard',
    '--focus-ring-width',
    '--focus-ring-offset',
  ]) {
    assert.match(tokens, new RegExp(`${token}:`), `missing ${token}`);
  }
});

test('global styles define a keyboard focus and reduced motion contract', () => {
  assert.match(globalStyles, /:focus-visible\s*\{/);
  assert.match(globalStyles, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(globalStyles, /box-sizing:\s*border-box/);
});

test('catalog interactions expose component-level focus states', () => {
  for (const selector of [
    '\.catalog-menu-toggle:focus-visible',
    '\.catalog-search:focus-visible',
    '\.catalog-button:focus-visible',
    '\.catalog-card-link:focus-visible',
    '\.program-card-link:focus-visible',
    '\.schedule-card-link:focus-visible',
  ]) {
    assert.match(catalogStyles, new RegExp(selector));
  }
});

test('shared cards expose stable interactive and state contracts', () => {
  assert.match(programCard, /class="program-card group"/);
  assert.match(programCard, /class="[^"]*program-card-link[^"]*"/);
  assert.match(scheduleCard, /class="schedule-card group"/);
  assert.match(scheduleCard, /class="schedule-status schedule-status-\$\{status\}"/);
  assert.match(scheduleCard, /class="schedule-card-link"/);
});

test('site layout exposes the shared shell landmarks', () => {
  assert.match(siteLayout, /<a class="catalog-skip" href="#konten">/);
  assert.match(siteLayout, /<header class="catalog-header">/);
  assert.match(siteLayout, /<nav class="catalog-nav"[^>]*data-navigation/);
  assert.match(siteLayout, /class="catalog-header-cta"/);
  assert.match(siteLayout, /class="[^"]*catalog-footer-main[^"]*"/);
  assert.match(siteLayout, /class="catalog-footer-column"/);
});

test('site shell interactions expose focused and motion-safe states', () => {
  assert.match(catalogStyles, /\.catalog-skip:focus\{/);
  assert.match(catalogStyles, /\.catalog-header-cta:focus-visible/);
  assert.match(catalogStyles, /\.catalog-nav a:focus-visible/);
  assert.match(catalogStyles, /\.catalog-header\{[^}]*box-shadow:/);
});

test('editorial table of contents uses the enlarged reading size', () => {
  assert.match(catalogStyles, /\.editorial-toc>strong\{[^}]*font-size:calc\(12px \* 1\.3\)/);
  assert.match(catalogStyles, /\.editorial-toc li\{[^}]*font-size:calc\(11px \* 1\.3\)/);
});

test('content lists expose visible markers in cards and list blocks', () => {
  assert.match(catalogStyles, /\.program-card ul\{[^}]*list-style:disc/);
  assert.match(catalogStyles, /\.editorial-prose \.editorial-block--list ul\{[^}]*list-style:disc/);
  assert.match(catalogStyles, /\.editorial-prose \.editorial-block--list ol\{[^}]*list-style:decimal/);
});
