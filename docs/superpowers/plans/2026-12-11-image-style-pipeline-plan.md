# Generic Image Style Pipeline Implementation Plan

> **For agentic workers:** Implement this plan task-by-task with test-first changes and fresh verification before completion.

**Goal:** Add Drupal-style named image derivatives for the Astro static site using Sharp, with generic source-format support and WebP-only tracked outputs.

**Architecture:** A pure Node/Sharp build script will read an external source directory, apply named presets, and write deterministic WebP derivatives. Astro components will continue receiving image data through props/content; no runtime image endpoint or client-side JavaScript is introduced.

**Tech Stack:** Node.js, Sharp, Astro static build, Node test runner.

## Global Constraints

- Use the existing Sharp dependency; do not add a second image conversion library.
- Support SVG, JPG, JPEG, PNG, GIF, TIFF, AVIF, and other formats supported by Sharp/libvips.
- Keep source files outside the tracked repository and commit only generated WebP derivatives when assets are added.
- Preserve Astro content-driven architecture and existing SEO/image-alt validators.
- Do not change content YAML or schemas for the initial pipeline.

## Review Focus

- Unknown style names must fail clearly instead of silently generating the wrong size.
- Missing source files and unsupported extensions must fail with actionable messages.
- Existing output files must not be overwritten unless explicitly requested.
- Crop/fit behavior must preserve deterministic dimensions for card, thumbnail, hero, and social use.
- The CLI must not require sources to live under the repository or expose source paths in generated URLs.

### Task 1: Define presets and CLI contract

- [x] Add failing tests for named styles, input/output path mapping, supported formats, and overwrite protection.
- [x] Implement the preset module and generic conversion CLI.
- [x] Expose the command through `package.json`.
- [x] Run focused tests.

### Task 2: Integrate documentation and build-safe validation

- [x] Document the command and style contract in `docs/IMAGE-ASSET-PIPELINE.md` and `AGENTS.md`.
- [x] Add a validator/test for generated WebP metadata and deterministic dimensions.
- [x] Run the full test suite and production build.

### Task 3: Final verification and handoff

- [x] Run `npm test`, `npm run build`, contrast checks, and diff checks.
- [x] Review package/script diff and confirm no source-image files were added.
- [ ] Commit and push the completed pipeline.
