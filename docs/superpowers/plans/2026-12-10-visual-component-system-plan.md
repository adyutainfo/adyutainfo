# Visual Component System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Meningkatkan konsistensi dan kualitas visual website Adyuta melalui design tokens, shared components, layout shell, block renderer, dan migrasi halaman bertahap.

**Architecture:** Pertahankan Astro static/content-driven architecture dan CSS yang sudah ada. Bangun kontrak visual bersama di token dan komponen Astro, kemudian migrasikan halaman yang paling terlihat tanpa mengubah schema konten, URL, SEO, structured data, atau relasi konten.

**Tech Stack:** Astro 7, TypeScript, CSS custom properties, existing component CSS, Node test runner, Astro build.

**Spec:** `docs/superpowers/specs/2026-12-10-visual-component-system-design.md`

## Global Constraints

- Komponen Astro tetap presentational dan menerima data melalui props.
- Tidak menambahkan framework UI, dependency UI, atau client-side behavior baru.
- Pertahankan konten, URL, metadata SEO, structured data, sitemap, pencarian program, dan navigasi yang sudah ada.
- Pertahankan arah visual “safety editorial”: tinta gelap, surface netral, aksen jingga, Archivo untuk display, dan Public Sans untuk body.
- Setiap perubahan harus defensive, responsive, keyboard-accessible, dan menghormati `prefers-reduced-motion`.
- Jangan mengubah file konten YAML atau schema konten pada fase pertama.

## Review Focus

- Props opsional kosong pada komponen kartu dan heading tidak boleh menghasilkan markup rusak — diuji pada kontrak komponen.
- Viewport kecil tidak boleh menghasilkan overflow horizontal atau toolbar yang tidak dapat digunakan — diuji pada smoke visual dan build.
- Focus-visible state harus terlihat pada link, button, input, dan menu toggle — diuji pada CSS contract.
- Status jadwal `past`, `ongoing`, dan `upcoming` harus tetap memiliki penanda visual yang berbeda — diuji pada schedule card.
- Existing H1, internal links, JSON-LD, dan SEO metadata tidak boleh berubah secara tidak sengaja — diuji oleh test/build existing.

## File Map

- Modify `src/styles/tokens.css`: tambah/konsolidasikan semantic tokens untuk spacing, surface, border, radius, shadow, transition, dan focus.
- Modify `src/styles/global.css`: normalisasi base typography, focus, interactive states, reduced motion, dan utility shell.
- Modify `src/styles/catalog.css`: konsolidasikan pola container, header/footer, section, card, toolbar, CTA, dan responsive states.
- Modify `src/components/shared/Button.astro`, `Badge.astro`, `SectionHeading.astro`, `PageHeader.astro`: standardisasi primitive visual dan defensive props.
- Modify `src/components/shared/ProgramCard.astro`, `ScheduleCard.astro`: standardisasi kartu, metadata, status, hover, focus, dan optional fields.
- Modify `src/layouts/SiteLayout.astro`: perbaiki struktur class visual header/footer/shell tanpa mengubah kontrak SEO/data.
- Modify `src/components/blocks/BlockRenderer.astro` and related block components: gunakan pola visual bersama dan fallback aman.
- Modify page-level Astro files under `src/pages/`: migrasikan homepage, katalog, jadwal, artikel/panduan, dan detail ke shared patterns.
- Create or modify `tests/visual-system.test.ts`: pin semantic token, focus, reduced-motion, dan component contract.
- Modify existing visual tests only when class contracts intentionally change.

## Implementation Tasks

### Task 1: Establish the visual system contract

**Files:**
- Create: `tests/visual-system.test.ts`
- Modify: `src/styles/tokens.css`
- Modify: `src/styles/global.css`
- Modify: `src/styles/catalog.css`

**Interfaces:**
- Produces semantic tokens and CSS contracts consumed by every later task.
- Keeps existing token names backward-compatible while adding aliases only where needed.

- [x] **Step 1: Write failing tests** for the semantic token groups, visible `:focus-visible` state, and `prefers-reduced-motion` handling. Assert the source CSS contains the required token names and selectors.
- [x] **Step 2: Run `node --test tests/visual-system.test.ts`** and confirm it fails because the new contract is not yet present.
- [x] **Step 3: Implement the minimum token/base-style changes** in the three CSS files. Keep existing color values and contrast rules intact; add only semantic aliases and reusable state rules required by the spec.
- [x] **Step 4: Run the focused test and then `npm test`**; both must pass.
- [x] **Step 5: Commit** with `style: establish shared visual system tokens`.

### Task 2: Standardize shared primitives and cards

**Files:**
- Modify: `src/components/shared/Button.astro`
- Modify: `src/components/shared/Badge.astro`
- Modify: `src/components/shared/SectionHeading.astro`
- Modify: `src/components/shared/PageHeader.astro`
- Modify: `src/components/shared/ProgramCard.astro`
- Modify: `src/components/shared/ScheduleCard.astro`
- Modify: `tests/visual-system.test.ts`
- Modify: relevant existing visual tests

**Interfaces:**
- Consumes the semantic tokens from Task 1.
- Produces stable class contracts and defensive rendering used by page and block migrations.

- [x] **Step 1: Add failing assertions** for shared class contracts, focus-visible classes, optional content guards, and distinct schedule status classes.
- [x] **Step 2: Run the focused test** and confirm failure against the current component markup.
- [x] **Step 3: Update the components** with semantic class names, consistent spacing/typography, safe optional rendering, and no new fetching or business logic.
- [x] **Step 4: Run focused tests, `npm test`, and `npm run typecheck`**; fix only regressions caused by this task.
- [x] **Step 5: Commit** with `style: polish shared Astro components`.

### Task 3: Refresh the shared layout shell

**Files:**
- Modify: `src/layouts/SiteLayout.astro`
- Modify: `src/styles/catalog.css`
- Modify: `tests/html-structure.test.ts`
- Modify: relevant visual tests

**Interfaces:**
- Consumes shared primitive classes from Tasks 1–2.
- Preserves the existing `SiteLayout` props and SEO output.

- [x] **Step 1: Add failing structure assertions** for shell landmarks, skip-link visibility, navigation state classes, footer grouping, and CTA focus state.
- [x] **Step 2: Run the focused test** and confirm failure where the current shell lacks the desired contract.
- [x] **Step 3: Update header/footer markup and CSS** for consistent container rhythm, responsive navigation layout, accessible states, and editorial surface hierarchy. Do not move content fetching or alter SEO behavior in this task.
- [x] **Step 4: Run `npm test` and `npm run build`**; inspect representative homepage, program, schedule, article, and detail output for H1/SEO/link regressions.
- [x] **Step 5: Commit** with `style: refine shared site layout`.

### Task 4: Align block rendering with the component system

**Files:**
- Modify: `src/components/blocks/BlockRenderer.astro`
- Modify: `src/components/blocks/*.astro` as required by the registry
- Modify: `src/components/shared/StructuredContent.astro`
- Modify: `tests/content-blocks.test.ts`
- Modify: `tests/visual-system.test.ts`

**Interfaces:**
- Consumes YAML block data validated by the existing content schema.
- Produces consistent block spacing and semantic markup for articles, guides, and training details.

- [x] **Step 1: Add failing assertions** that representative block types render shared spacing/typography classes and safely handle empty optional fields.
- [x] **Step 2: Run focused block tests** and confirm the intended failures.
- [x] **Step 3: Refactor block presentation** to use existing registry/renderer patterns, preserving all block types and content data. Do not add a new collection or presentation markup to content files.
- [x] **Step 4: Run `npm test` and the content validators** (`check-frontmatter-integrity`, `check-content-blocks`, `check-content-relations`).
- [x] **Step 5: Commit** with `style: align content blocks with visual system`.

### Task 5: Migrate page-level visual compositions

**Files:**
- Modify: `src/pages/index.astro`
- Modify: `src/pages/pelatihan/index.astro`
- Modify: `src/pages/jadwal/index.astro`
- Modify: article, guide, training, and schedule detail page components where shared patterns are rendered
- Modify: existing page visual tests

**Interfaces:**
- Consumes the shared shell, primitives, cards, and block contracts from Tasks 1–4.
- Preserves each page's existing data loading, routes, and page-specific content.

- [x] **Step 1: Add or update failing visual structure assertions** for consistent hero, section heading, toolbar, card grid, CTA, and detail-page composition.
- [x] **Step 2: Run focused visual tests** and confirm failures reflect the intended migration.
- [x] **Step 3: Migrate page markup and local CSS** to the shared classes, removing only duplicated rules made obsolete by the shared system. Keep page-specific styling scoped and content-driven.
- [x] **Step 4: Run `npm test`, `npm run build`, and `git diff --check`**. Inspect generated HTML for exactly one H1, valid social titles, JSON-LD, internal links, alt text, and no horizontal overflow indicators in representative mobile markup.
- [ ] **Step 5: Commit** with `style: apply visual system across primary pages`.

### Task 6: Final visual QA and handoff

**Files:**
- Modify only files required by QA findings.
- Update: `docs/superpowers/plans/2026-12-10-visual-component-system-plan.md` with completion notes if useful.

- [x] **Step 1: Run the full verification set:** `npm test`, `npm run build`, `node scripts/check-contrast.mjs`, and `git diff --check`.
- [ ] **Step 2: Review desktop/mobile rendering** for homepage, program catalog, schedule calendar, one article, one training detail, and one schedule detail. (Blocked: Playwright wrapper could not download `@playwright/cli` because the npm registry returned `EAI_AGAIN`; no local CLI/browser was available.)
- [x] **Step 3: Fix Critical/Important regressions using a focused red-green test cycle**; defer purely cosmetic minor findings to the handoff. No Critical/Important regression was found by static and production checks.
- [x] **Step 4: Record completed stages and verification evidence** in the final response.
- [ ] **Step 5: Commit** any final QA fixes with a focused message.

## Stage Tracking

- [x] Stage 0 — Design doc approved and committed.
- [x] Stage 1 — Implementation plan created and approved.
- [x] Stage 2 — Visual system contract.
- [x] Stage 3 — Shared primitives and cards.
- [x] Stage 4 — Shared layout shell.
- [x] Stage 5 — Block rendering.
- [x] Stage 6 — Page-level migration.
- [x] Stage 7 — Final visual QA (static/production verification complete; browser capture deferred due registry/network failure).
