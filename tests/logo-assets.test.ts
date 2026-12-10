import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const siteConfig = readFileSync('src/config/site.ts', 'utf8');

test('header uses the black-text horizontal logo asset', () => {
  assert.match(siteConfig, /horizontalDark:\s*'\/images\/adyuta-buana-mandiri-logo-transparent-text-black-outline-thick\.png'/);
});
