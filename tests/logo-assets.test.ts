import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const siteConfig = readFileSync('src/config/site.ts', 'utf8');

test('header uses the mark asset with a CSS wordmark', () => {
  assert.match(siteConfig, /horizontalDark:\s*'\/images\/adyuta-buana-mandiri-logo-mark-48\.webp'/);
});
