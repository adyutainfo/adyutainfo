import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrastRatio, parseHex, wcagLevel } from '../src/lib/contrast.ts';

test('parseHex menerima 3 dan 6 digit', () => {
  assert.deepEqual(parseHex('#fff'), [255, 255, 255]);
  assert.deepEqual(parseHex('#0B1220'), [11, 18, 32]);
});

test('teks utama di atas putih lolos AA', () => {
  assert.ok(contrastRatio('#0B1220', '#FFFFFF') >= 4.5);
});

test('putih di atas jingga GAGAL — jingga bukan warna teks', () => {
  assert.ok(contrastRatio('#FFFFFF', '#F78828') < 3);
  assert.equal(wcagLevel(contrastRatio('#FFFFFF', '#F78828')), 'fail');
});

test('teks di atas tombol jingga memakai ink, bukan putih', () => {
  assert.ok(contrastRatio('#0B1220', '#F78828') >= 4.5);
});
