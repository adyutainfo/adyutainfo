import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const globalStyles = readFileSync('src/styles/global.css', 'utf8');
const catalogStyles = readFileSync('src/styles/catalog.css', 'utf8');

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
  ]) {
    assert.match(catalogStyles, new RegExp(selector));
  }
});
