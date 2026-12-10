import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const targets = [
  readFileSync('src/styles/catalog.css', 'utf8'),
  readFileSync('src/pages/index.astro', 'utf8'),
];

test('small explicit typography sizes are normalized above 11px', () => {
  for (const source of targets) {
    assert.doesNotMatch(source, /font-size:\s*(?:8|9|10)px\b/);
    assert.doesNotMatch(source, /font:\s*[^;{}]*\b(?:8|9|10)px(?:\/|\s)/);
  }
});
