# Repository instructions

## Strict YAML-only content files

- Every file under `src/content/**` with the `.md` extension is a YAML data file only. The extension is retained for Astro content-collection compatibility; it does not grant permission to write Markdown.
- **100% of each file must be YAML frontmatter.** The file must begin with `---`, contain YAML data, and end at the closing `---`.
- **Nothing is allowed after the closing `---`.** No Markdown body, prose body, HTML, or other trailing content.
- **No Markdown formatting anywhere in the file**, including links/images, bold, italic, strikethrough, inline code, headings, blockquotes, Markdown lists, or code fences.
- Use only valid YAML data structures: scalar values, mappings, and sequences. Lists must use YAML sequence syntax (`-`); never use Markdown list syntax.
- Store all editorial copy as plain text in YAML fields and represent page composition with structured YAML data/blocks. Rendering components may format that data; content files must not contain presentation markup.
- `npm run build` runs `scripts/check-frontmatter-integrity.mjs`. Any Markdown syntax, missing/extra delimiter, or content after the closing delimiter must fail validation.
