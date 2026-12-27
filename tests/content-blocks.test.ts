import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contentBlockSchema } from '../src/content/schemas/content-blocks.ts';

const blockRenderer = readFileSync('src/components/blocks/BlockRenderer.astro', 'utf8');
const structuredContent = readFileSync('src/components/shared/StructuredContent.astro', 'utf8');

test('schema menerima semua jenis block editorial yang didukung', () => {
  const samples = [
    { type: 'heading', level: 2, text: 'Judul' },
    { type: 'paragraph', text: 'Paragraf' },
    { type: 'list', ordered: false, items: ['Satu'] },
    { type: 'table', headers: ['A'], rows: [['B']] },
    { type: 'code', text: 'const x = 1;' },
    { type: 'cta', title: 'Hubungi', text: 'Informasi', buttonLabel: 'Kontak' },
    { type: 'note', text: 'Catatan' },
    { type: 'quote', text: 'Kutipan' },
    { type: 'steps', items: [{ title: 'Langkah', text: 'Penjelasan' }] },
    { type: 'checklist', items: ['Periksa'] },
    { type: 'glossary', items: [{ term: 'HIRADC', definition: 'Identifikasi bahaya dan penilaian risiko.' }] },
    { type: 'timeline', items: [{ title: 'Tahap', description: 'Uraian' }] },
    { type: 'sourceLinks', items: [{ label: 'Regulasi', url: 'https://example.com' }] },
    { type: 'documentList', items: [{ title: 'Dokumen' }] },
    { type: 'statistics', items: [{ value: '12', label: 'Jadwal' }] },
  ];
  for (const sample of samples) assert.equal(contentBlockSchema.safeParse(sample).success, true, sample.type);
});

test('schema menolak tipe block yang tidak dikenal', () => {
  assert.equal(contentBlockSchema.safeParse({ type: 'unknown', value: 'x' }).success, false);
});

test('schema menolak block steps yang tidak memiliki isi', () => {
  assert.equal(contentBlockSchema.safeParse({ type: 'steps', items: [] }).success, false);
});

test('schema menerima penanda JSON-LD pada blok artikel yang sesuai', () => {
  for (const block of [
    { type: 'heading', level: 2, text: 'Pertanyaan umum', schemaType: 'FAQPage' },
    { type: 'steps', title: 'Langkah aman', items: [{ title: 'Periksa', text: 'Periksa lokasi.' }], schemaType: 'HowTo' },
    { type: 'checklist', title: 'Daftar periksa', items: ['Lokasi'], schemaType: 'ItemList' },
    { type: 'sourceLinks', items: [{ label: 'Panduan', url: 'https://example.com' }], schemaProperty: 'citation' },
  ]) assert.equal(contentBlockSchema.safeParse(block).success, true, block.type);
  assert.equal(contentBlockSchema.safeParse({ type: 'steps', items: [{ title: 'A', text: 'B' }], schemaType: 'FAQPage' }).success, false);
});

test('renderer dan structured content expose shared editorial block wrappers', () => {
  assert.match(blockRenderer, /editorial-block--\$\{block\.type\}/);
  assert.match(blockRenderer, /class:list=/);
  assert.match(structuredContent, /class="editorial-blocks"/);
});
