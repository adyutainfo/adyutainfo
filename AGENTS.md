# Repository instructions

## Content and frontmatter rules

- Markdown files in `src/content/**` must use YAML frontmatter only between the opening and closing `---` delimiters.
- **Do not put Markdown syntax in frontmatter.** This includes Markdown links/images, bold or italic emphasis, strikethrough, inline code, headings, blockquotes, and Markdown list markers.
- Frontmatter values must be plain YAML data: strings, numbers, booleans, dates, mappings, and sequences. Use YAML sequences (`-`) for arrays; do not use Markdown list formatting.
- Put all reader-facing Markdown formatting and prose in the document body, after the closing `---`.
- Keep frontmatter machine-readable and suitable for validation; do not embed presentation markup in metadata.
- `npm run build` runs `scripts/check-frontmatter-integrity.mjs`; any Markdown syntax detected inside frontmatter must fail validation.
