#!/usr/bin/env node
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { findBanned, findPlaceholders } from '../src/lib/banned.ts';

const roots = ['src/content', 'src/pages'];
const extensions = new Set(['.md', '.astro', '.ts']);
const errors = [];

async function walk(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else if (entry.isFile() && extensions.has(path.extname(entry.name))) files.push(fullPath);
  }
  return files;
}

for (const root of roots) {
  for (const file of await walk(root)) {
    const content = await readFile(file, 'utf8');
    const relative = path.relative(process.cwd(), file).split(path.sep).join('/');
    for (const value of findBanned(content)) errors.push(`${relative}: contains retired contact detail "${value}"`);
    for (const value of findPlaceholders(content)) errors.push(`${relative}: contains placeholder content "${value}"`);
  }
}

if (errors.length) {
  console.error(`Published content check failed: ${errors.length} issue(s).\n${errors.map((error) => `- ${error}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('Published content check passed: no retired contact details or placeholder copy found.');
}
