import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canonicalUrl } from '../src/utils/paths.ts';

test('canonical menggabungkan domain tanpa garis miring ganda', () => {
  assert.equal(canonicalUrl('/'), 'https://adyuta.info/');
  assert.equal(canonicalUrl('pelatihan/'), 'https://adyuta.info/pelatihan/');
});
