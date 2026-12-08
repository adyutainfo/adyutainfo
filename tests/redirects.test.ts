import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateRedirects } from '../src/lib/redirects.ts';

test('pasangan sah lolos', () => {
  const result = validateRedirects(
    [{ from: '/about-company/', to: '/tentang-kami/' }],
    new Set(['/tentang-kami/', '/kontak/', '/pelatihan/'])
  );
  assert.deepEqual(result, []);
});

test('to tak dikenal dilaporkan', () => {
  const result = validateRedirects(
    [{ from: '/old/', to: '/tidak-ada/' }],
    new Set(['/tentang-kami/', '/kontak/'])
  );
  assert.ok(result.length > 0, 'harus punya error');
  assert.ok(result[0].includes('tidak dikenal'), 'pesan error harus menyebut tidak dikenal');
});

test('dua from sama dilaporkan', () => {
  const result = validateRedirects(
    [{ from: '/dup/', to: '/a/' }, { from: '/dup/', to: '/b/' }],
    new Set(['/a/', '/b/'])
  );
  assert.ok(result.length > 0, 'harus punya error duplikat');
});

test('to: / dari /about-company/ dilaporkan', () => {
  const result = validateRedirects(
    [{ from: '/about-company/', to: '/' }],
    new Set(['/tentang-kami/', '/kontak/'])
  );
  assert.ok(result.length > 0, 'harus punya error redirect massal ke beranda');
});
