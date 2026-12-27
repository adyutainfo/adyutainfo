# Repository instructions

## Strict YAML-only content files

- Every file under `src/content/**` with the `.md` extension is a YAML data file only. The extension is retained for Astro content-collection compatibility; it does not grant permission to write Markdown.
- **100% of each file must be YAML frontmatter.** The file must begin with `---`, contain YAML data, and end at the closing `---`.
- **Nothing is allowed after the closing `---`.** No Markdown body, prose body, HTML, or other trailing content.
- **No Markdown formatting anywhere in the file**, including links/images, bold, italic, strikethrough, inline code, headings, blockquotes, Markdown lists, or code fences.
- Use only valid YAML data structures: scalar values, mappings, and sequences. Lists must use YAML sequence syntax (`-`); never use Markdown list syntax.
- Store all editorial copy as plain text in YAML fields and represent page composition with structured YAML data/blocks. Rendering components may format that data; content files must not contain presentation markup.
- `npm run build` runs `scripts/check-frontmatter-integrity.mjs`. Any Markdown syntax, missing/extra delimiter, or content after the closing delimiter must fail validation. The build also runs `scripts/check-heading-structure.mjs` after generating HTML; every generated page must contain exactly one H1.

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

## Mandatory content creation workflow

Follow this workflow whenever creating, importing, or substantially editing a content record. Do not skip steps.

1. **Inspect the repository before writing**
   - Read the relevant collection schema in `src/content.config.ts`, existing records in the same collection, and the related page/template components.
   - Check the existing content conventions and this file before making changes. Do not assume a field exists: use only fields supported by the collection schema.
   - Search for existing records and IDs before creating a new record. For a new record, assign the next unused positive integer ID and a newly generated valid ULID. Never guess, reuse, or copy another record's identity.

2. **Research and verify the subject**
   - For training pages and other factual/editorial content, research comparable, credible sources before drafting. Prefer official regulators, standards bodies, training providers, manufacturers, and other primary sources as appropriate.
   - Use research to improve completeness and structure, not to copy another site's wording. Write original, specific Indonesian content that directly addresses the subject.
   - Separate verified facts from recommendations or general explanations. Do not invent regulations, certificates, durations, requirements, prices, fees, schedules, claims, statistics, or provider capabilities.
   - If a value is not supported by an authoritative source or supplied business data, omit it or mark it using an explicitly supported schema convention. Never fill a missing value with a plausible guess.
   - Check that regulations, dates, amounts, and other time-sensitive facts are still current. Record source URLs in the appropriate source/reference field if the schema provides one; otherwise keep research notes outside published content.

3. **Prepare the complete YAML frontmatter**
   - The content record itself is the deliverable. Do not treat a CSV, spreadsheet, scrape, or raw list as finished website content. Convert source data into the correct collection fields and enrich it with verified, useful content.
   - Use the exact field names, types, enums, and block shapes defined by the collection schema. Do not introduce ad-hoc frontmatter fields without updating and validating the schema deliberately.
   - Keep all content as plain YAML data. Use structured content blocks supported by the schema; never put HTML, Markdown, or presentation markup in content files.
   - Ensure the title, slug, description, category, status, dates, and other required fields are consistent with the actual subject and collection.
   - For training records, the first paragraph block must begin exactly with `<title> adalah ...`, where `<title>` is the record's title. The opening must explain what the training is, not begin with a generic sales slogan.
   - Include useful, subject-specific scope, objectives/outcomes, intended participants, prerequisites, curriculum/material, assessment/certification information, FAQs, and related content when relevant and supported by the schema and evidence. Do not pad pages with generic or repetitive copy.
   - Glossary terms are explanatory material, not standalone content records or a separate glossary collection/page. Integrate definitions and explanations into the relevant training, article, or guide content where they help the reader. Do not add references to a nonexistent `glossary` collection or `/glosarium/` route.

4. **Create relationships safely**
   - Relate records using the target record's positive numeric `id`, not its slug, title, array position, ULID, or a guessed number, wherever the schema defines numeric relations.
   - Before adding a relation, verify that the target record exists and that the referenced ID is correct. Do not leave dangling references.
   - Use the schema's actual relationship fields and expected value types. Keep related training/article/guide references semantically relevant; do not add relations merely to populate a field.
- Schedule records in `src/content/schedule-items/` reference their master with `trainingId`, a positive numeric training ID. The Astro collection name is `schedules`; do not create or use a legacy `src/content/schedules/` directory.
- Training records, articles, and guides reference related training masters through `relatedTrainingIds`, an array of positive numeric IDs. Verify every ID against an existing training master.
- The legacy slug-array field `relatedPrograms` is retired and must not be reintroduced. `scripts/check-content-relations.mjs` rejects it and validates numeric relations across training, article, and guide records.
   - When changing or deleting a record, search for inbound references and update affected records/routes as needed.

5. **Keep content separate from presentation**
   - Put editorial facts and copy in content data. Astro pages, layouts, and components should render the data and must not become a second hardcoded source of truth.
   - Reuse the existing block/component patterns. If a new content structure is genuinely required, update the schema, renderer, validation, and tests together.
   - Do not change global CSS, shared layouts, navigation, or unrelated routes as a side effect of editing content. Keep content changes scoped to the relevant records unless a necessary rendering change is explicitly identified.

6. **Validate before committing**
   - Run the relevant checks after every content batch, and run the full project checks before committing:
     - `node scripts/check-frontmatter-integrity.mjs`
     - `node scripts/check-content-identities.mjs`
     - `node scripts/check-training-intros.mjs`
     - `node scripts/check-content-dates.mjs`
     - `npm test`
     - `npm run build`
   - Fix the cause of a failed check; do not bypass, weaken, or remove a validator just to make the build pass.
   - Confirm the build has no missing-collection warnings, unresolved internal links, invalid routes, broken relationships, or runtime type errors. In particular, publication timestamps are strings: do not call Date methods such as `.getTime()` directly on a frontmatter date string; parse/convert explicitly where needed.
   - Review the diff to ensure only intended content and necessary supporting files changed. Check generated pages and relevant desktop/mobile rendering when templates or styles were touched.
   - Report which checks were actually run and their results. Never claim validation or build success without running the commands and observing successful output.

## Content change anti-patterns

- Do not create a standalone glossary collection or glossary route; integrate relevant terminology into its topic content.
- Do not use CSV as runtime content or as a substitute for completed frontmatter records.
- Do not invent missing business data (especially fees, schedules, duration, certification status, or legal claims).
- Do not use slugs or ULIDs in place of numeric relational IDs.
- Do not put editorial copy, page-specific facts, or navigation labels directly into Astro components when they belong in content data.
- Do not assume a collection exists because a template or old page references it. Confirm it is defined in `src/content.config.ts` before using `getCollection()`.
- Do not fix a content issue by making unrelated CSS, layout, navigation, or route changes.

## SEO metadata consistency

- The rendered HTML `<title>` is the canonical document title for that page. Open Graph `og:title` and Twitter `twitter:title` must use the exact same final string, including any site/legal-name suffix.
- Build the final document title once in the shared layout (or one shared SEO helper) and reuse that value for `<title>`, `og:title`, and `twitter:title`. Do not independently reconstruct or shorten social titles in page templates.
- Keep page-specific title construction in the page data/template, but apply the site-wide suffix exactly once in the shared layout. Do not append a second brand suffix in individual metadata tags.
- The SEO output validator must fail the build when either social title differs from the rendered HTML title. When changing title composition, run the production build and inspect representative article, listing, schedule-date, and schedule-detail pages.

## Image asset policy

- Use the repository's existing `sharp` dependency as the standard tool for converting source images to WebP.
- The conversion workflow must support SVG, JPG, JPEG, PNG, GIF, TIFF, AVIF, and other formats supported by Sharp where applicable.
- Keep source image files outside the repository when the site only needs the generated WebP output. Commit only optimized WebP assets under the appropriate `public/images/` path.
- Preserve stable output names and paths so content records and Astro components reference the generated WebP directly.
- Do not add a second image-conversion dependency without a concrete format or quality requirement that Sharp cannot satisfy.
- Follow the operational details in `docs/IMAGE-ASSET-PIPELINE.md` when adding or updating image assets.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.codex/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.codex/skills/antislop-ui/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.codex/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.codex/skills/antislop-code/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

## Definition-led descriptions and SEO metadata

- Every content record's `description` must be a substantive, relatively complete general definition of the subject. Write it as an objective explanation, not promotional copy.
- Every content record's `description` must begin with the exact content title followed by ` adalah ...` (for example, `Perpanjangan SKP Ahli K3 Umum adalah ...`).
- Add `metaDescription` as a separate frontmatter field for the concise SEO description. It must also begin with the exact content title followed by ` adalah ...`, but summarize the definition more briefly and naturally for search snippets.
- Keep `description` more detailed than `metaDescription`. Do not turn either field into a company advertisement, sales pitch, service CTA, or provider-specific claim. Use the general definition of the subject; do not append wording such as `melalui PT. Adyuta Buana Mandiri`.
- Use `metaDescription` for both the HTML `<meta name="description">` and Open Graph `og:description`. Do not introduce a separate `ogDescription` field.
- When `metaDescription` is absent on legacy records, fall back to `description` for both metadata tags until the record is updated.
- Do not add `longDescription` or `keyAnswer`; the existing content and FAQ structures already serve those purposes.

## Main image alt text

- The primary/main image for each content record must have a concise, meaningful alt text that begins with the exact content title followed by ` adalah ...`.
- Write the alt text as a short, distinct sentence describing the subject represented by the main image. It must not copy or paraphrase the record's `metaDescription` sentence.
- Keep the alt text specific to the image and its subject; do not add promotional language, company names, keyword stuffing, or generic phrases such as `gambar` or `foto`.
- This rule applies to the main image only. Other images must use alt text that accurately describes their own visual content and context.

## Tool optimasi gambar di server ini

- CLI `imagemin` dan `sharp` tersedia untuk user `aapanel` di `/home/aapanel/.local/bin/` dan dapat dipakai dari repo ini. Periksa dengan `command -v imagemin` dan `command -v sharp`; gunakan path absolut bila `PATH` sesi tidak memuat direktori tersebut.
- Ikuti skrip, pipeline, dan aturan aset gambar repo ini jika sudah ada. Gunakan CLI bersama untuk pekerjaan optimasi atau konversi gambar yang belum dicakup alur repo.
- Tulis hasil ke path terpisah, periksa ukuran dan tampilan gambar, lalu pilih aset yang akan dipakai. Jangan menimpa gambar sumber tanpa kebutuhan yang jelas.
- Instalasi ini hanya tersedia di server ini. Jika optimasi menjadi bagian dari build atau CI, catat dependensinya di repo agar proses dapat dijalankan di lingkungan lain.
