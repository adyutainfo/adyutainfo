import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEGACY_CONTACTS, findBanned, PLACEHOLDER_TERMS, findPlaceholders } from '../src/lib/banned.ts';

test('LEGACY_CONTACTS berisi 5 nomor terkena larangan', () => {
  assert.strictEqual(LEGACY_CONTACTS.length, 5);
  assert.ok(LEGACY_CONTACTS.includes('081336381010'));
  assert.ok(LEGACY_CONTACTS.includes('6281336381010'));
  assert.ok(LEGACY_CONTACTS.includes('(0254) 7879220'));
  assert.ok(LEGACY_CONTACTS.includes('0254-7879220'));
  assert.ok(LEGACY_CONTACTS.includes('info@adyutabuanamandiri.com'));
  assert.ok(!LEGACY_CONTACTS.includes('628138201173'));
});

test('findBanned menangkap kelima kontak lama dari satu kalimat', () => {
  const kalimat = 'Hubungi kami di 081336381010, 6281336381010, (0254) 7879220, 0254-7879220, atau info@adyutabuanamandiri.com';
  const result = findBanned(kalimat);
  assert.equal(result.length, 5, 'harus menangkap semua 5 kontak lama');
  // Pastikan 628138201173 tidak ditemukan
  assert.ok(!result.includes('628138201173'));
});

test('findBanned hanya menangkap kontak yang ada di teks', () => {
  const result = findBanned('Selamat datang di situs kami');
  assert.equal(result.length, 0);
});

test('findPlaceholders menangkap TODO, lorem, nomor WhatsApp', () => {
  const teks = 'Ini adalah konten dengan TODO dan lorem ipsum dan nomor WhatsApp 081234567890';
  const result = findPlaceholders(teks);
  assert.equal(result.length, 3);
});

test('findPlaceholders tidak menangkap teks normal', () => {
  const teks = 'Ini adalah konten yang baik tanpa kata kunci masuk tabrakan';
  const result = findPlaceholders(teks);
  assert.equal(result.length, 0);
});
