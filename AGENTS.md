# Repository instructions

## Strict YAML-only content files

- Every file under `src/content/**` with the `.md` extension is a YAML data file only. The extension is retained for Astro content-collection compatibility; it does not grant permission to write Markdown.
- **100% of each file must be YAML frontmatter.** The file must begin with `---`, contain YAML data, and end at the closing `---`.
- **Nothing is allowed after the closing `---`.** No Markdown body, prose body, HTML, or other trailing content.
- **No Markdown formatting anywhere in the file**, including links/images, bold, italic, strikethrough, inline code, headings, blockquotes, Markdown lists, or code fences.
- Use only valid YAML data structures: scalar values, mappings, and sequences. Lists must use YAML sequence syntax (`-`); never use Markdown list syntax.
- Store all editorial copy as plain text in YAML fields and represent page composition with structured YAML data/blocks. Rendering components may format that data; content files must not contain presentation markup.
- `npm run build` runs `scripts/check-frontmatter-integrity.mjs`. Any Markdown syntax, missing/extra delimiter, or content after the closing delimiter must fail validation.

## Global content identity

- Every YAML content file under `src/content/**` must define both `id` and `ulid`.
- `id` is a globally unique positive integer and is the relational key used when another content record refers to this record.
- `ulid` is a globally unique, valid 26-character Crockford Base32 ULID and is the stable globally unique identifier.
- Never leave either field empty, optional, or duplicated. Do not use zero, negative values, numeric strings, or slug values as IDs.
- Slugs remain URL/editorial identifiers; they are not substitutes for numeric relational IDs or ULIDs.
- Assign new numeric IDs from the next unused positive integer; never recycle an ID after deletion.
- This rule applies to all content collections and page data, including `home.md` when introduced.

## Publication and update timestamps

- When `pubDate` or `updatedDate` is present in content frontmatter, its value must be a quoted UTC timestamp with second precision: `YYYY-MM-DDTHH:mm:ssZ` (for example, `"2026-12-09T03:15:00Z"`).
- Always use UTC (`Z`); do not use local offsets, date-only values, or fractional seconds.
- Keep these values as YAML strings (quote them); do not let YAML parse them as date objects.
- Content schemas validate the format with Zod `datetime({ precision: 0 })`.
