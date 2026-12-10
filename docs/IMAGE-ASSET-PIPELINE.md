# Image Asset Pipeline

## Standard tool

Use Sharp, which is already installed in this repository, for image conversion and optimization. It is the single standard converter for generated WebP assets.

Supported source formats include SVG, JPG, JPEG, PNG, GIF, TIFF, AVIF, and other formats supported by the installed Sharp/libvips build.

## Repository policy

- Keep original source images outside the repository when the website only needs the converted output.
- Commit only the generated `.webp` files under `public/images/`.
- Keep the output filename and directory stable so YAML content and Astro components can reference the WebP directly.
- Do not reference a source file that is intentionally excluded from the repository at runtime or during the production build.
- Do not add PNG/JPEG/SVG duplicates merely as conversion inputs when no runtime fallback requires them.

## Conversion workflow

Use the generic batch command with an input directory outside the tracked asset tree and an output directory inside `public/images/`:

```bash
npm run images:style -- --style card-icon --input /path/to/source-images --output public/images/styles
```

Available styles are currently `card-icon`, `card-thumb`, `hero`, `social`, and `avatar`. The converter:

1. scans source files recursively;
2. preserve the relative directory and base filename;
3. writes a `.webp` output with the style's explicit dimensions and quality setting;
4. supports optional width/height limits while preserving aspect ratio;
5. avoid overwriting existing files unless explicitly requested;
6. report skipped, converted, and failed files clearly.

Use `--overwrite` only when intentionally regenerating existing derivatives:

```bash
npm run images:style -- --style card-thumb --input /path/to/source-images --output public/images/styles --overwrite
```

The implementation lives in `scripts/image-styles.mjs` and is exposed as `npm run images:style`. Do not commit source assets solely to make conversion possible.

## Validation

After adding or replacing generated assets:

- verify that every referenced WebP exists;
- inspect dimensions and file size for the intended use;
- run `npm test` and `npm run build` when references or build scripts change;
- run the SEO and image-alt validators when social or page images change.
