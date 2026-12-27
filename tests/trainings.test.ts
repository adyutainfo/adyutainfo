import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trainingPath, categoryPath, publishedTrainings, trainingBreadcrumb, groupTrainingsByCategory } from '../src/utils/trainings.ts';

test('path pelatihan dan kategori', () => {
  assert.equal(trainingPath('operator-forklift'), 'https://www.adyuta.id/pelatihan/operator-forklift/');
  assert.equal(categoryPath('sertifikasi'), 'https://www.adyuta.id/kategori/sertifikasi/');
});

test('draft tidak pernah muncul di daftar', () => {
  const rows = [{ data: { draft: true } }, { data: { draft: false } }];
  assert.equal(publishedTrainings(rows).length, 1);
});

test('breadcrumb selalu berakhir di pelatihan', () => {
  const trail = trainingBreadcrumb({ data: { title: 'X', slug: 'x' } } as never,
    { data: { title: 'Sertifikasi', slug: 'sertifikasi' } } as never);
  assert.deepEqual(trail.map((i) => i.href), ['https://www.adyuta.id/pelatihan/', 'https://www.adyuta.id/kategori/sertifikasi/', 'https://www.adyuta.id/pelatihan/x/']);
});
