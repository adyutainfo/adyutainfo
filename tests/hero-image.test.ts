import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const homepage = readFileSync('src/pages/index.astro', 'utf8');

test('homepage hero uses the K3 training image asset', () => {
  assert.equal(existsSync('public/images/hero-pelatihan-k3.webp'), true);
  assert.match(homepage, /hero-pelatihan-k3\.webp/);
  assert.match(homepage, /alt="[^"]*(?:K3|pelatihan)[^"]*"/i);
});
