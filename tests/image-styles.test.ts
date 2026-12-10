import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { test } from 'node:test';
import {
  IMAGE_STYLES,
  buildOutputPath,
  convertImage,
  resolveStyle,
  supportedSource,
} from '../scripts/image-styles.mjs';

test('image styles expose deterministic named derivatives', () => {
  assert.deepEqual(IMAGE_STYLES['card-icon'], {
    width: 96,
    height: 96,
    fit: 'cover',
    position: 'centre',
    quality: 82,
  });
  assert.equal(resolveStyle('hero').width, 1536);
  assert.throws(() => resolveStyle('missing-style'), /Unknown image style/);
});

test('image style paths preserve relative names and emit WebP', () => {
  assert.equal(
    buildOutputPath('/tmp/source', '/tmp/output', 'card-icon', '/tmp/source/icons/safety.png'),
    path.join('/tmp/output', 'card-icon', 'icons', 'safety.webp'),
  );
  assert.equal(supportedSource('photo.JPEG'), true);
  assert.equal(supportedSource('photo.bmp'), false);
});

test('image conversion creates the requested derivative dimensions', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'adyuta-image-style-'));
  const inputPath = path.join(tempDir, 'source.png');
  const outputPath = path.join(tempDir, 'card-icon.webp');

  try {
    await sharp({
      create: { width: 320, height: 180, channels: 4, background: '#e9781c' },
    }).png().toFile(inputPath);
    await convertImage(inputPath, outputPath, resolveStyle('card-icon'));
    const metadata = await sharp(outputPath).metadata();
    assert.equal(metadata.format, 'webp');
    assert.equal(metadata.width, 96);
    assert.equal(metadata.height, 96);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
