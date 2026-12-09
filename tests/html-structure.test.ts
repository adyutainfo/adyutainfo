import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countH1 } from '../scripts/html-structure.mjs';

test('menerima satu H1 pada halaman', () => {
  assert.equal(countH1('<main><h1>Judul</h1><h2>Bagian</h2></main>'), 1);
});

test('menolak halaman tanpa H1', () => {
  assert.equal(countH1('<main><h2>Bagian</h2></main>'), 0);
});

test('mendeteksi H1 ganda', () => {
  assert.equal(countH1('<h1>Satu</h1><section><h1>Dua</h1></section>'), 2);
});
