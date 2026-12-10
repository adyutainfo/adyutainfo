import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const IMAGE_STYLES = Object.freeze({
  'card-icon': Object.freeze({ width: 96, height: 96, fit: 'cover', position: 'centre', quality: 82 }),
  'card-thumb': Object.freeze({ width: 640, height: 400, fit: 'cover', position: 'centre', quality: 82 }),
  hero: Object.freeze({ width: 1536, height: 900, fit: 'cover', position: 'centre', quality: 84 }),
  social: Object.freeze({ width: 1200, height: 630, fit: 'cover', position: 'centre', quality: 82 }),
  avatar: Object.freeze({ width: 160, height: 160, fit: 'cover', position: 'centre', quality: 82 }),
});

const SUPPORTED_EXTENSIONS = new Set(['.svg', '.jpg', '.jpeg', '.png', '.gif', '.tif', '.tiff', '.avif', '.webp']);

export const supportedSource = (filePath) => SUPPORTED_EXTENSIONS.has(path.extname(filePath).toLowerCase());

export function resolveStyle(styleName) {
  const style = IMAGE_STYLES[styleName];
  if (!style) throw new Error(`Unknown image style "${styleName}". Available styles: ${Object.keys(IMAGE_STYLES).join(', ')}`);
  return style;
}

export function buildOutputPath(inputRoot, outputRoot, styleName, inputPath) {
  resolveStyle(styleName);
  const relativePath = path.relative(inputRoot, inputPath);
  const outputRelativePath = relativePath.replace(/\.[^.]+$/, '.webp');
  return path.join(outputRoot, styleName, outputRelativePath);
}

export async function convertImage(inputPath, outputPath, style) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await sharp(inputPath)
    .resize({ width: style.width, height: style.height, fit: style.fit, position: style.position })
    .webp({ quality: style.quality })
    .toFile(outputPath);
}

async function collectInputs(inputRoot) {
  const info = await fs.stat(inputRoot);
  if (info.isFile()) return supportedSource(inputRoot) ? [inputRoot] : [];

  const entries = await fs.readdir(inputRoot, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(inputRoot, entry.name);
    if (entry.isDirectory()) return collectInputs(entryPath);
    return supportedSource(entryPath) ? [entryPath] : [];
  }));
  return nested.flat().sort();
}

function parseArgs(argv) {
  const args = new Map();
  let overwrite = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--overwrite') overwrite = true;
    else if (arg.startsWith('--')) args.set(arg.slice(2), argv[++index]);
  }
  if (!args.get('style') || !args.get('input') || !args.get('output')) {
    throw new Error('Usage: npm run images:style -- --style <name> --input <source-file-or-directory> --output <directory> [--overwrite]');
  }
  return { styleName: args.get('style'), inputRoot: path.resolve(args.get('input')), outputRoot: path.resolve(args.get('output')), overwrite };
}

export async function run(argv) {
  const { styleName, inputRoot, outputRoot, overwrite } = parseArgs(argv);
  const style = resolveStyle(styleName);
  const inputInfo = await fs.stat(inputRoot);
  const sourceRoot = inputInfo.isFile() ? path.dirname(inputRoot) : inputRoot;
  const inputs = await collectInputs(inputRoot);
  if (inputs.length === 0) throw new Error(`No supported image sources found in ${inputRoot}`);

  let converted = 0;
  let skipped = 0;
  for (const inputPath of inputs) {
    const outputPath = buildOutputPath(sourceRoot, outputRoot, styleName, inputPath);
    try {
      await fs.access(outputPath);
      if (!overwrite) {
        skipped += 1;
        console.log(`Skipped existing: ${path.relative(process.cwd(), outputPath)}`);
        continue;
      }
    } catch {
      // The output does not exist; conversion can continue.
    }
    await convertImage(inputPath, outputPath, style);
    converted += 1;
    console.log(`Generated: ${path.relative(process.cwd(), outputPath)}`);
  }
  console.log(`Image style ${styleName}: ${converted} converted, ${skipped} skipped.`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(`Image style conversion failed: ${error.message}`);
    process.exitCode = 1;
  });
}
