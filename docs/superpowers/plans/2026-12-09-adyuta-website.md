# Situs Adyuta — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun situs statis PT Adyuta Buana Mandiri di Astro 7 — katalog pelatihan, jadwal batch,
halaman pendukung — dengan seluruh isi dari frontmatter, registry blok, dan gerbang build berlapis.

**Architecture:** Astro 7 + Tailwind v4 (plugin Vite) tanpa framework UI. Konten Markdown di
`src/content/` divalidasi Zod, dirender oleh `BlockRenderer` yang memetakan nama blok ke komponen
di `src/components/blocks/`. Semua teks terlihat berasal dari frontmatter atau `src/config/`;
komponen theme hanya markup. Build dirantai dengan pemeriksa (`scripts/check-*.mjs`) sehingga
konten rusak, tautan mati, kontak lama, atau kontras gagal menolak rilis.

**Tech Stack:** Node ≥ 22.22, npm, Astro 7.4.0, TypeScript 7 (strict), Tailwind CSS 4.3.3 via
`@tailwindcss/vite`, `sharp`, `@fontsource-variable/archivo` + `@fontsource-variable/public-sans`,
`node --test` untuk logika murni.

**Spec:** `docs/superpowers/specs/2026-12-09-adyuta-website-design.md` (keputusan warna: §8.1 dan
`docs/ASET-LOGO-DAN-FAVICON.md` §5 — palet jingga–tinta, teal hanya di dalam mark logo).

## Global Constraints

- Node `>=22.22.0` (native TypeScript type stripping dibutuhkan agar `node --test` dan skrip
  `.mjs` bisa mengimpor `src/lib/*.ts`; versi ini juga yang dipakai repo Astro lain di server).
  npm saja — jangan pnpm/yarn.
- Versi paket **mengikuti repo Astro lain di server ini** (`damkar`, `pusattraining`,
  `confinedspace`): Astro `7.4.0` (pin eksak), Tailwind `4.3.3` + `@tailwindcss/vite` `4.3.3`
  (pin eksak), TypeScript `^7.0.2`, `sharp` `^0.34.5`.
- **Tanpa `overrides` build tidak jalan di server ini.** CPU tidak punya AVX2
  (`/proc/cpuinfo` hanya `sse4_2 avx`), sedangkan `@astrojs/compiler-binding-linux-x64-gnu@0.5.3`
  dan `@rolldown/binding-linux-x64-gnu` versi baru memakai instruksi AVX2 → Node mati dengan
  SIGILL tanpa pesan. Empat pin yang sama dengan repo lain:

  ```json
  "overrides": {
    "astro": "7.4.0",
    "@astrojs/compiler-binding": "0.5.2",
    "vite": "8.3.4",
    "rolldown": "1.2.14",
    "@rolldown/binding-linux-x64-gnu": "1.2.14"
  }
  ```

  Gejala kalau pin ini dilepas: `npx astro build` keluar dengan kode 132 / "Illegal instruction"
  dan tanpa keluaran sama sekali. Jangan "memperbaiki" dengan menaikkan versi.
- URL kanonik dibaca lewat `scripts/site-url.mjs` (`SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL`
  → `https://adyuta.info`), bukan `process.env` di dalam `src/**`.
- Tanpa React/Vue/Svelte, tanpa pustaka animasi, tanpa paket ikon (SVG inline).
- Bahasa Indonesia untuk semua teks terlihat. `lang="id"`.
- Kontak hanya di `src/config/site.ts`: WhatsApp `628138201173`, email `adyutainfo@gmail.com`.
- Dilarang muncul di konten terbit: `081336381010`, `6281336381010`, `(0254) 7879220`,
  `0254-7879220`, `info@adyutabuanamandiri.com`.
- Tidak ada teks literal yang terlihat pengguna di `src/components/**` atau `src/layouts/**`.
- Tidak ada placeholder (`TODO`, `lorem`, "nomor WhatsApp") di konten terbit.
- Tidak mengarang jadwal, harga, durasi, kuota, atau status sertifikasi. Data yang belum ada
  tidak ditampilkan.
- Kontras teks ≥ 4.5:1; `#F78828` tidak pernah menjadi warna teks di latar putih.
- Satu `<h1>` per halaman, setiap `<img>` punya `alt` bermakna (kecuali dekoratif eksplisit).
- Gerak dimatikan oleh `prefers-reduced-motion: reduce`.
- `npm run build` wajib hijau sebelum tugas dianggap selesai.

## Review Focus

1. **Training tanpa jadwal** — halaman detail harus tetap utuh: tanpa tabel kosong, tanpa
   `CourseInstance` palsu, tanpa teks "belum ada jadwal" yang mengarang. (Task 7, 8)
2. **Jadwal dengan tanggal/status bertentangan** (`endDate < startDate`, `open` padahal lewat,
   `cancelled` dengan tanggal baru) — build harus gagal, halaman tidak boleh lahir. (Task 8)
3. **Field opsional kosong** (tanpa gambar, tanpa `durationLabel`, `socials: {}`) — kartu,
   header, dan footer harus menyusut mulus: tanpa `<img src="">`, tanpa ikon mati, tanpa
   teks pengganti karangan. (Task 4, 7)
4. **URL lama WordPress** (`/about-company/`, `/category/*`, slug post program) — harus 301 ke
   halaman nyata, tidak 404 dan tidak diarahkan massal ke beranda. (Task 9)
5. **Konten lama yang bocor** — nomor/email lama muncul di frontmatter, JSON-LD, atau `alt`
   harus menolak build, bukan lolos karena hanya dicek di halaman. (Task 11)

---

## File Structure

```text
package.json, astro.config.mjs, tsconfig.json, .gitignore, .githooks/pre-commit
src/
├── config/site.ts              identitas + kontak (satu-satunya sumber)
├── config/ui.ts                label UI, nav, status, a11y
├── content.config.ts           skema koleksi + blok
├── content/{pages,categories,trainings,schedules,articles}/*.md
├── data/{contrast-pairs.json,category-colors.json,redirects.json}
├── components/
│   ├── blocks.ts               registry nama → komponen
│   ├── blocks/*.astro          satu blok satu file
│   ├── shared/*.astro          Container, SectionHeading, Button, Badge, Icon, Breadcrumb, EmptyState
│   ├── training/*.astro        TrainingCard, TrainingFacts, TrainingSidebar
│   ├── schedule/*.astro        ScheduleTable, ScheduleCard, ScheduleFilter
│   └── seo/JsonLd.astro
├── layouts/{BaseLayout,TrainingLayout,ArticleLayout}.astro
├── lib/{contrast,content-dates,banned,redirects}.ts
├── pages/                      rute + 404
├── styles/{tokens,global,components,motion}.css
└── utils/{schema,paths,trainings,schedules,navigation}.ts
scripts/*.mjs                   generator + gerbang validasi
tests/*.test.ts                 node --test
public/images/…                 logo, ilustrasi, og
docs/                           spec, plan, migrasi, PRD
vercel.json                     redirect + header
```

Pemecahan: `src/lib/*` = logika murni tanpa I/O (diuji `node --test`). `scripts/*.mjs` = I/O
berkas + panggil `src/lib/*` + keluar dengan kode 1 saat gagal. `src/utils/*` = pembentukan
data untuk halaman (impor `astro:content`, tidak diuji unit; diverifikasi lewat build).

---

### Task 1: Fondasi proyek

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore` (tambah baris),
  `src/config/site.ts`, `src/styles/tokens.css`, `src/styles/global.css`, `src/pages/index.astro` (sementara)
- Commit: seluruh berkas di atas

**Interfaces:**
- Produces: `site` (objek `as const`) dengan `name, shortName, tagline, description, whatsapp,
  whatsappDisplay, email, address{street,village,city,province,postalCode,country,full},
  hours{days,time}, socials{facebook,instagram,linkedin,youtube}, domain, logo{horizontalLight,
  horizontalDark,mark,stackedLight,stackedDark}`.

- [ ] **Step 1: Tulis `package.json`**

```json
{
  "name": "adyuta-website",
  "type": "module",
  "version": "0.1.0",
  "scripts": {
    "dev": "astro dev",
    "prebuild": "node scripts/generate-social-images.mjs",
    "typecheck": "astro sync && tsc --noEmit",
    "build": "node scripts/check-frontmatter-integrity.mjs && node scripts/check-content-dates.mjs && npm run typecheck && astro build && node scripts/check-internal-links.mjs && node scripts/check-seo-output.mjs && node scripts/check-image-alt.mjs && node scripts/check-published-content.mjs",
    "preview": "astro preview",
    "test": "node --test tests/*.test.ts",
    "hooks:install": "git config core.hooksPath .githooks",
    "content:dates": "node scripts/update-content-dates.mjs",
    "images:illustration": "node scripts/svg-to-raster.mjs",
    "check:contrast": "node scripts/check-contrast.mjs"
  },
  "engines": { "node": ">=22.22.0" },
  "overrides": {
    "astro": "7.4.0",
    "@astrojs/compiler-binding": "0.5.2",
    "vite": "8.3.4",
    "rolldown": "1.2.14",
    "@rolldown/binding-linux-x64-gnu": "1.2.14"
  },
  "dependencies": {
    "@fontsource-variable/archivo": "^5.3.0",
    "@fontsource-variable/public-sans": "^5.3.0",
    "@tailwindcss/vite": "4.3.3",
    "astro": "7.4.0",
    "sharp": "^0.34.5",
    "tailwindcss": "4.3.3",
    "typescript": "^7.0.2"
  }
}
```

Pin eksak + `overrides` wajib: lihat Global Constraints (CPU tanpa AVX2).

Skrip `prebuild`, `build`, dan perintah `node scripts/…` belum ada berkasnya; itu disengaja —
`npm run dev`, `npm run typecheck`, dan `npm test` jalan lebih dulu. `npm run build` baru dipakai
sejak Task 3 punya skripnya, dan rantai lengkapnya difinalkan di Task 11.

- [ ] **Step 2: Tulis `astro.config.mjs` dan `tsconfig.json`**

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { resolveSiteUrl } from './scripts/site-url.mjs';

export default defineConfig({
  site: resolveSiteUrl(),
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
});
```

`scripts/site-url.mjs` mengekspor `PRODUCTION_SITE_URL` dan `resolveSiteUrl(env = process.env)`:
`SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` → `https://adyuta.info`. Pola ini sama dengan
`pusattraining/scripts/site-url.mjs`, dan menjaga `process` tetap di luar `src/**` supaya
`tsc --noEmit` tidak menuntut `@types/node`.

`tsconfig.json`: `{ "extends": "astro/tsconfigs/strict", "include": [".astro/types.d.ts", "**/*"], "exclude": ["dist"] }`.

- [ ] **Step 3: Tulis `src/config/site.ts`** dengan nilai Global Constraints, plus
  `logo: { horizontalLight: '/images/logo-adyuta-horizontal-light.svg', horizontalDark:
  '/images/logo-adyuta-horizontal-dark.svg', mark: '/images/logo-adyuta-mark.svg',
  stackedLight: '/images/logo-adyuta-stacked-light.png', stackedDark: '/images/logo-adyuta-stacked-dark.png' }`
  dan `domain: resolveSiteUrl()` yang diimpor dari `../../scripts/site-url.mjs`.

- [ ] **Step 4: Tulis `src/styles/tokens.css` dan `src/styles/global.css`**

Token persis seperti spec §8.1 (`--ink-950…--neutral-50`, `--brand-700…--brand-50`,
`--signal-*`, `--warning-*`, `--danger-*`, `--surface-*`, `--text-*`, `--border-default`,
`--focus-ring`). `global.css` memuat `@import "tailwindcss";`, `@import "./tokens.css";`,
impor fontsource Archivo + Public Sans, `html { font-family: var(--font-body) }`,
`body { background: var(--surface-page); color: var(--text-primary) }`, `:focus-visible`
outline 2 px `--focus-ring` offset 2 px, dan `@media (prefers-reduced-motion: reduce)` yang
menonaktifkan transisi/animasi.

- [ ] **Step 5: Halaman sementara + verifikasi**

`src/pages/index.astro` mengimpor `site` dan `global.css`, output `<html lang="id">`, `<h1>{site.name}</h1>`.
Berkas ini dihapus di Task 6.

```bash
npm install
npm run typecheck          # harapan: 0 error
npm run dev &              # tunggu "localhost:4321"
curl -s localhost:4321/ | grep -c '<h1'          # harapan: 1
curl -s localhost:4321/ | grep -c 'PT Adyuta Buana Mandiri'   # harapan: ≥1
```

- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: scaffold Astro, token, config situs"`

---

### Task 2: Sistem warna dan gerbang kontras

**Files:**
- Create: `src/lib/contrast.ts`, `src/data/contrast-pairs.json`, `scripts/check-contrast.mjs`,
  `tests/contrast.test.ts`
- Modify: `src/styles/tokens.css` (tambah `--font-display`, `--font-body`, skala `--text-*`)

**Interfaces:**
- Produces: `parseHex(hex: string): [number, number, number]`,
  `relativeLuminance(hex: string): number`, `contrastRatio(fg: string, bg: string): number`,
  `wcagLevel(ratio: number): 'AA' | 'AA-large' | 'fail'`.

- [ ] **Step 1: Tulis tes yang gagal** — `tests/contrast.test.ts`

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrastRatio, parseHex, wcagLevel } from '../src/lib/contrast.ts';

test('parseHex menerima 3 dan 6 digit', () => {
  assert.deepEqual(parseHex('#fff'), [255, 255, 255]);
  assert.deepEqual(parseHex('#0B1220'), [11, 18, 32]);
});

test('teks utama di atas putih lolos AA', () => {
  assert.ok(contrastRatio('#0B1220', '#FFFFFF') >= 4.5);
});
test('putih di atas jingga GAGAL — jingga bukan warna teks', () => {
  assert.ok(contrastRatio('#FFFFFF', '#F78828') < 3);
  assert.equal(wcagLevel(contrastRatio('#FFFFFF', '#F78828')), 'fail');
});
test('teks di atas tombol jingga memakai ink, bukan putih', () => {
  assert.ok(contrastRatio('#0B1220', '#F78828') >= 4.5);
});
```

- [ ] **Step 2: Jalankan, pastikan gagal** — `npm test` → FAIL `Cannot find module '../src/lib/contrast.ts'`.

- [ ] **Step 3: Implementasi `src/lib/contrast.ts`** — `parseHex` menerima `#rgb`/`#rrggbb`
  (lempar `Error` untuk format lain); `relativeLuminance` memakai rumus WCAG 2.1 dengan
  linearisasi `c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055) ** 2.4`;
  `contrastRatio(a, b)` = `(Lmax+0.05)/(Lmin+0.05)`, dibulatkan 2 desimal;
  `wcagLevel` → `>=7` tidak dibedakan, `>=4.5` `'AA'`, `>=3` `'AA-large'`, selain itu `'fail'`.

- [ ] **Step 4: Jalankan tes** — `npm test` → 4 pass.

- [ ] **Step 5: Tulis `src/data/contrast-pairs.json` + `scripts/check-contrast.mjs`**

Format entri: `{ "name": "body-on-white", "fg": "#0B1220", "bg": "#FFFFFF", "min": 4.5 }`.
Wajib memuat minimal pasangan: `--text-primary` di `--surface-page`, `--text-secondary` di
`--surface-page`, `--ink-950` di `--brand-500`, `--brand-700` di `#FFFFFF`,
`--signal-600` di `--signal-50`, `--danger-600` di `--danger-50`, `--text-inverse` di `--ink-950`.

Skrip: baca `src/styles/tokens.css` (teks), untuk setiap entri pastikan `fg`/`bg` muncul
di berkas itu (kalau tidak → "nilai tidak ada di token"), hitung `contrastRatio`, cetak tabel,
keluar 1 bila ada yang < `min`.

- [ ] **Step 6: Verifikasi** — `npm run check:contrast` → tabel + exit 0. Ubah sementara satu
  `min` jadi `99` → exit 1 (kembalikan setelah terbukti).

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat: token warna dan gerbang kontras"`

---

### Task 3: Skema konten, identitas, gerbang frontmatter & tanggal

**Files:**
- Create: `src/content.config.ts`, `src/lib/content-dates.ts`, `scripts/generate-ulid.mjs`,
  `scripts/check-frontmatter-integrity.mjs`, `scripts/check-content-dates.mjs`,
  `scripts/update-content-dates.mjs`, `tests/content-dates.test.ts`, `.githooks/pre-commit`,
  `src/content/categories/{sertifikasi,non-sertifikasi,lain-lain}.md`
- Modify: `.gitignore` (abaikan `.astro/`, `dist/`)

**Interfaces:**
- Produces: `UTC_DATE_PATTERN: RegExp` (`/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/`),
  `parseUtcDate(value: string): Date | null` (null bila format salah, ada ms, atau `T00:00:00Z`),
  `validateDates(entry: { file: string; pubDate: string; updatedDate: string }): string[]`,
  `findDuplicateDates(entries: { file: string; pubDate: string; updatedDate: string }[]): string[]`.
- Produces (schema): koleksi `pages`, `categories`, `trainings`, `schedules`, `articles` dengan
  field persis spec §6.3 dan union blok §6.5 (`component` sebagai diskriminator).

- [ ] **Step 1: Tes tanggal yang gagal** — `tests/content-dates.test.ts`

```ts
const ok = { file: 'a.md', pubDate: '2026-01-02T08:15:00Z', updatedDate: '2026-02-03T09:45:00Z' };
test('format UTC tanpa ms diterima', () => assert.deepEqual(validateDates(ok), []));
test('milidetik ditolak', () =>
  assert.match(validateDates({ ...ok, pubDate: '2026-01-02T08:15:00.000Z' })[0], /format/i));
test('tengah malam UTC ditolak', () =>
  assert.match(validateDates({ ...ok, pubDate: '2026-01-02T00:00:00Z' })[0], /00:00/));
test('updatedDate harus lebih besar', () =>
  assert.match(validateDates({ ...ok, updatedDate: ok.pubDate })[0], /lebih besar/i));
test('nilai kembar lintas berkas dilaporkan', () =>
  assert.equal(findDuplicateDates([ok, { ...ok, file: 'b.md' }]).length, 2));
```

- [ ] **Step 2: Jalankan, pastikan gagal** — `npm test` → FAIL modul belum ada.

- [ ] **Step 3: Implementasi `src/lib/content-dates.ts`** sesuai Interfaces; `findDuplicateDates`
  mengembalikan berkas yang nilai `pubDate` **atau** `updatedDate`-nya dipakai lebih dari sekali
  (unik per-field, lintas koleksi).

- [ ] **Step 4: `node --test` lulus** — 5 pass.

- [ ] **Step 5: Tulis `src/content.config.ts`** — `defineCollection` + `glob` loader per koleksi.
  Blok: discriminated union `component` dengan blok spec §6.5. Aturan skema yang wajib:
  `image` + `imageAlt` berpasangan (`superRefine`), `brochureUrl` opsional, `status` enum
  `open|closing|full|done|cancelled`, `method` enum `offline|online|blended|in-house`,
  `certification` enum `kemnaker|bnsp|kemnaker-bnsp|none`, `blocks` default `[]`,
  `ulid` regex `/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/`.

- [ ] **Step 6: Tulis tiga kategori** (`sertifikasi`, `non-sertifikasi`, `lain-lain`) dengan
  `order` 1–3, `colorIndex` 0–2, `pubDate`/`updatedDate` unik. ULID digenerate:

```bash
node scripts/generate-ulid.mjs 3     # 3 ULID Crockford, tanpa duplikat
```

- [ ] **Step 7: Tulis tiga skrip gerbang**

- `check-frontmatter-integrity.mjs`: untuk setiap `.md`, hitung kemunculan `---` di awal berkas;
  gagal bila tidak diawali `---`, bila delimiter lebih dari dua, bila `blocks` kosong pada
  `draft: false` (kecuali `categories`/`schedules` yang memang tanpa blok).
- `check-content-dates.mjs`: kumpulkan semua entri, panggil `validateDates` +
  `findDuplicateDates`, cetak semua pelanggaran, exit 1 bila ada.
- `update-content-dates.mjs`: untuk berkas yang di-`git diff --cached --name-only`, tulis
  `updatedDate` baru (detik ganjil unik, di atas `pubDate`) tanpa mengubah `pubDate`.
- `.githooks/pre-commit` → `node scripts/update-content-dates.mjs` lalu `git add` berkas konten
  yang diubah.

- [ ] **Step 8: Verifikasi** — `npm run typecheck` (0 error) dan kedua skrip gerbang exit 0 pada
  tiga kategori. Rusak sementara satu tanggal → `check-content-dates` exit 1, lalu perbaiki.

- [ ] **Step 9: Commit**

---

### Task 4: BaseLayout, SEO/JSON-LD, navigasi, logo

**Files:**
- Create: `src/config/ui.ts`, `src/utils/schema.ts`, `src/utils/paths.ts`,
  `src/components/shared/{Logo,Header,Footer}.astro`, `src/components/seo/JsonLd.astro`,
  `src/layouts/BaseLayout.astro`, `tests/paths.test.ts`
- Modify: `src/pages/index.astro` (pakai `BaseLayout`)

**Interfaces:**
- Produces: `canonicalUrl(path: string): string`; `breadcrumbTrail(items: {label: string; href: string}[])`.
- Produces (`src/utils/schema.ts`): `organizationSchema()`, `websiteSchema()`,
  `webPageSchema({name, description, url})`, `breadcrumbSchema(items)`, `jsonLdGraph(nodes)`.
- Produces (`ui`): `nav`, `actions`, `footer`, `status`, `a11y`, `meta` — semua string.
- Consumes: `site` (Task 1).

- [ ] **Step 1: Tes `paths`** — `tests/paths.test.ts`

```ts
test('canonical menggabungkan domain tanpa garis miring ganda', () => {
  assert.equal(canonicalUrl('/'), 'https://adyuta.info/');
  assert.equal(canonicalUrl('pelatihan/'), 'https://adyuta.info/pelatihan/');
});
```

- [ ] **Step 2: Jalankan → gagal. Step 3: Implementasi `src/utils/paths.ts`** (`new URL(path, site.domain)`,
  selaluakhiri `/`). **Step 4: `npm test` → pass.**

- [ ] **Step 5: Tulis `src/config/ui.ts`** — nav: Pelatihan `/pelatihan/`, Jadwal `/jadwal/`,
  Galeri `/galeri/dokumentasi/`, Cek Sertifikat `/cek-sertifikat/`, Kontak `/kontak/`;
  `actions.whatsapp` = "Konsultasi via WhatsApp", `actions.viewSchedule` = "Lihat jadwal";
  `status` = `{ open: 'Dibuka', closing: 'Segera ditutup', full: 'Penuh', done: 'Selesai',
  cancelled: 'Dibatalkan' }`; `a11y.skipToContent` = "Lewati ke konten utama";
  `footer.legal`, `footer.contactHeading`, `footer.navHeading`.

- [ ] **Step 6: Tulis `Logo.astro`** — props `{ size?: 'sm'|'md'|'lg'; tone?: 'light'|'dark' }`.
  Bila berkas `site.logo.horizontal*` belum ada di `public/`, render wordmark teks
  (`site.name`) — tanpa `console.warn` di klien. `alt={site.name}` hanya bila memakai `<img>`.
  **Tes Review Focus #3** dimulai di sini: `tone="dark"` dengan `socials` kosong harus tetap
  merender tanpa ikon.

- [ ] **Step 7: Tulis `Header.astro` + `Footer.astro`** — topbar (email, jam kerja), nav,
  tombol WhatsApp (`href={waLink()}`), mobile: nav `<details>` tanpa JavaScript. Footer
  merender tautan sosial hanya untuk nilai yang tidak kosong. Sisipkan `data-site-header`.

- [ ] **Step 8: Tulis `BaseLayout.astro`** — props `{ title, description, canonicalPath, image?,
  noindex?, jsonLd?: object[] }`; `<html lang="id">`, skip link, `<main id="konten">`,
  canonical via `canonicalUrl`, OG/Twitter, `JsonLd` graph (Organization + WebSite + WebPage +
  BreadcrumbList), `noindex` → `<meta name="robots" content="noindex">`.

- [ ] **Step 9: Verifikasi**

```bash
npm run dev &
curl -s localhost:4321/ | grep -c '<html lang="id"'        # 1
curl -s localhost:4321/ | grep -c 'rel="canonical"'        # 1
curl -s localhost:4321/ | grep -c '<h1'                    # 1
curl -s localhost:4321/ | grep -o 'application/ld+json' | wc -l   # ≥1
```

- [ ] **Step 10: Commit**

---

### Task 5: Registry blok dan primitif bersama

**Files:**
- Create: `src/components/blocks.ts`, `src/components/blocks/BlockRenderer.astro`,
  `src/components/shared/{Container,SectionHeading,Button,Badge,Icon,Breadcrumb,EmptyState}.astro`

**Interfaces:**
- Produces: `blocks: Record<string, AstroComponentFactory>`; `BlockRenderer` props
  `{ blocks: Block[] }`; `Button` props `{ href, label, variant?: 'primary'|'secondary'|'ghost',
  icon?: 'whatsapp'|'arrow' }`; `SectionHeading` props `{ eyebrow?, title, description?,
  align?: 'left'|'center' }`; `Badge` props `{ label, tone: 'brand'|'signal'|'neutral'|'danger' }`;
  `Icon` props `{ name: 'whatsapp'|'calendar'|'clock'|'check'|'chevron'|'mail'|'pin', size?: number }`.

- [ ] **Step 1: Tulis `blocks.ts`** — impor komponen, ekspor objek. Kunci harus sama dengan
  nilai `component` di skema. Mulai dengan `note`, `cta`, `page-header`.
- [ ] **Step 2: Tulis `BlockRenderer.astro`** — `const Component = blocks[block.component];
  if (!Component) throw new Error(\`Blok tidak terdaftar: ${block.component}\`)`; render
  `<Component {...block} />`. Bungkus tiap blok dengan `<section data-block={block.component}>`.
- [ ] **Step 3: Tulis primitif** sesuai Interfaces; semua label datang lewat props, tidak ada
  string teks di dalam komponen selain `aria-hidden`/nama kelas.
- [ ] **Step 4: Verifikasi** — `npm run typecheck`; buat sementara `src/pages/_block-check.astro`
  berisi `BlockRenderer` dengan blok `note` + `cta` dari frontmatter inline, `npm run dev`,
  grep heading-nya ada; hapus berkas itu.
- [ ] **Step 5: Commit**

---

### Task 6: Blok beranda dan halaman beranda

**Files:**
- Create: `src/components/blocks/{PageHeader,HomeHero,StatsStrip,CategoryGrid,CategoryCard,Note,Cta,FaQ}.astro`,
  `src/components/shared/HeroPattern.astro`, `src/data/category-colors.json`,
  `src/content/pages/beranda.md`
- Modify: `src/components/blocks.ts`, `src/pages/index.astro`, `src/styles/components.css` (buat)

**Interfaces:**
- Produces: `categoryClasses(colorIndex: number)` di `src/utils/trainings.ts` → `{ bg, textOnBg,
  bgSoft, textOnSoft, border, focusRing }`, membaca `category-colors.json`.
- `CategoryGrid` props `{ eyebrow?, heading, description?, items: CategoryView[] }` dengan
  `CategoryView = { title, description, href, count, colorIndex }`.

- [ ] **Step 1: `src/data/category-colors.json`** — 6 slot aksesibel (latar, teks di atas latar,
  latar lembut, teks di latar lembut, garis, focus ring); semua pasangan teks/latar ≥ 4.5:1 dan
  sudah diverifikasi `npm run check:contrast` setelah ditambahkan ke `contrast-pairs.json`.
- [ ] **Step 2: `HomeHero.astro`** — panel `--ink-950` + `HeroPattern` (SVG diagonal, `aria-hidden="true"`),
  `eyebrow`, `title` (satu `<h1>`), `description`, dua `Button`, `facts[]` opsional (tidak
  dirender bila kosong), slot gambar, dan kartu melayang "batch terdekat" **hanya bila**
  `nextSchedule` prop diisi.
- [ ] **Step 3: Blok lain** — `PageHeader` (eyebrow, h1, intro, image?), `StatsStrip` (items[]),
  `CategoryGrid` (+`CategoryCard` dengan `colorIndex`), `Note`, `Cta` (panel jingga, judul di
  `--ink-950`), `FaQ` (`<details>` native, heading h2).
- [ ] **Step 4: `src/content/pages/beranda.md`** — frontmatter dengan `home-hero` (title,
  description, primary/secondary CTA), `category-grid`, `training-list` **belum** (Task 7),
  `cta`. **Jangan** isi `stats-strip` — angka belum terverifikasi.
- [ ] **Step 5: `src/pages/index.astro`** — `getEntry('pages','beranda')` → `BaseLayout` →
  `BlockRenderer`. Hapus halaman sementara Task 1.
- [ ] **Step 6: Verifikasi**

```bash
npm run build 2>&1 | tail -5        # bila skrip gerbang Task 3 sudah ada
curl -s localhost:4321/ | grep -c '<h1'                  # 1
curl -s localhost:4321/ | grep -c 'data-block="stats-strip"'   # 0 (klaim belum terverifikasi)
curl -s localhost:4321/ | grep -c 'Konsultasi via WhatsApp'    # ≥1
```

- [ ] **Step 7: Commit**

---

### Task 7: Blok pelatihan, halaman katalog, kategori, detail

**Files:**
- Create: `src/utils/trainings.ts`, `src/components/training/{TrainingCard,TrainingSidebar}.astro`,
  `src/components/blocks/{TrainingList,TrainingFacts,TrainingSyllabus,TrainingRequirements,TrainingOutcomes,TrainingCta}.astro`,
  `src/layouts/TrainingLayout.astro`, `src/pages/pelatihan/index.astro`,
  `src/pages/pelatihan/[...slug].astro`, `src/pages/kategori/[slug].astro`,
  `scripts/check-training-relations.mjs`, `tests/trainings.test.ts`
- Modify: `src/components/blocks.ts`, `package.json` (tambah gerbang relasi)

**Interfaces:**
- Produces: `trainingPath(slug: string): string` → `/pelatihan/${slug}/`;
  `categoryPath(slug: string): string` → `/kategori/${slug}/`;
  `publishedTrainings<T extends { data: { draft: boolean } }>(items: T[]): T[]`;
  `groupTrainingsByCategory(trainings, categories): { category, trainings }[]` (kategori tanpa
  program tetap muncul bila `showEmpty` true);
  `trainingBreadcrumb(training, category): { label, href }[]`.
- Produces: `TrainingLayout` props `{ training, category, schedules }`; `TrainingCard` props
  `{ training, category, scheduleCount }`.

- [ ] **Step 1: Tes `trainings`** — `tests/trainings.test.ts`

```ts
test('path pelatihan dan kategori', () => {
  assert.equal(trainingPath('operator-forklift'), '/pelatihan/operator-forklift/');
  assert.equal(categoryPath('sertifikasi'), '/kategori/sertifikasi/');
});
test('draft tidak pernah muncul di daftar', () => {
  const rows = [{ data: { draft: true } }, { data: { draft: false } }];
  assert.equal(publishedTrainings(rows).length, 1);
});
test('breadcrumb selalu berakhir di pelatihan', () => {
  const trail = trainingBreadcrumb({ data: { title: 'X', slug: 'x' } } as never,
    { data: { title: 'Sertifikasi', slug: 'sertifikasi' } } as never);
  assert.deepEqual(trail.map((i) => i.href), ['/pelatihan/', '/kategori/sertifikasi/', '/pelatihan/x/']);
});
```

- [ ] **Step 2: Jalankan → gagal. Step 3: Implementasi `src/utils/trainings.ts`. Step 4: `npm test` → pass.**
- [ ] **Step 5: `check-training-relations.mjs`** — gagal bila `categorySlug` tidak ada/draft,
  slug pelatihan ganda, atau `id` duplikat dalam satu koleksi. Tambahkan ke rantai `build`
  setelah `check-content-dates`.
- [ ] **Step 6: Blok pelatihan** — `TrainingList` tiga mode: `featured` (grid `featured: true`),
  `filterable` (filter kategori/metode lewat query URL + `?kategori=` / `?metode=`, tanpa JS
  framework: form `<form method="get">` + tautan), `category` (satu kategori). Kartu merender
  gambar hanya bila ada, badge sertifikasi hanya bila `certification !== 'none'`, durasi hanya
  bila `durationLabel` ada. **Tes Review Focus #3:** training tanpa `image`/`durationLabel`
  menghasilkan kartu tanpa `<img>` dan tanpa teks pengganti.
- [ ] **Step 7: `TrainingLayout.astro`** — header (breadcrumb, h1, deskripsi, badge, tombol
  WhatsApp), sub-nav lengket (Ringkasan · Silabus · Persyaratan · Jadwal), kolom kanan
  `TrainingSidebar` (fakta + CTA). Blok jadwal hanya dirender bila `schedules.length > 0`
  (**Review Focus #1**). JSON-LD `Course` menyertakan `hasCourseInstance` hanya untuk jadwal
  yang ada.
- [ ] **Step 8: Rute** — `/pelatihan/` (page `pelatihan`), `/pelatihan/[...slug]/`
  (`getStaticPaths` dari training terbit), `/kategori/[slug]/` (kategori terbit).
- [ ] **Step 9: Verifikasi** — `npm test`, `npm run typecheck`, lalu setelah build:
  `ls dist/pelatihan/*/index.html` berisi tepat jumlah training terbit; cat salah satu HTML →
  tepat satu `<h1>`, ada `"@type":"Course"`, tidak ada `"@type":"CourseInstance"` bila tanpa jadwal.
- [ ] **Step 10: Commit**

---

### Task 8: Jadwal — model, status, rute tersembunyi sampai ada data

**Files:**
- Create: `src/utils/schedules.ts`, `src/utils/navigation.ts`,
  `src/components/schedule/{ScheduleTable,ScheduleCard,ScheduleFilter}.astro`,
  `src/components/blocks/{ScheduleList,ScheduleStatus}.astro`,
  `src/pages/jadwal/index.astro`, `src/pages/jadwal/[month].astro`,
  `scripts/check-schedule-integrity.mjs`, `tests/schedules.test.ts`
- Modify: `Header.astro`/`Footer.astro` (nav dari `navigation.ts`), `package.json`

**Interfaces:**
- Produces: `scheduleMonth(isoDate: string): string` (`'YYYY-MM'`);
  `effectiveStatus(s: { startDate: string; endDate: string; status: Status }, now: Date): Status`
  — `cancelled`/`full` dipertahankan, selain itu turunan tanggal (`done` bila `endDate < now`,
  `closing` bila ≤ 14 hari, `open` selebihnya);
  `formatDateRange(start: string, end: string): string` (Intl `id-ID`, contoh `12–14 Jan 2027`);
  `upcomingSchedules(items, now, limit?): typeof items`;
  `buildNav({ hasSchedules }: { hasSchedules: boolean }): { label, href }[]` — menyisipkan
  "Jadwal" hanya bila `hasSchedules`.

- [ ] **Step 1: Tes jadwal** — `tests/schedules.test.ts`

```ts
const now = new Date('2026-12-09T00:00:00Z');
test('selesai bila endDate lewat', () =>
  assert.equal(effectiveStatus({ startDate: '2026-11-01', endDate: '2026-11-03', status: 'open' }, now), 'done'));
test('cancelled tidak ditimpa tanggal', () =>
  assert.equal(effectiveStatus({ startDate: '2027-01-01', endDate: '2027-01-03', status: 'cancelled' }, now), 'cancelled'));
test('bulan dikelompokkan', () => assert.equal(scheduleMonth('2027-01-12'), '2027-01'));
test('rentang tanggal satu bulan diformat ringkas', () =>
  assert.match(formatDateRange('2027-01-12', '2027-01-14'), /12/));
```

- [ ] **Step 2: → gagal. Step 3: Implementasi `src/utils/schedules.ts`. Step 4: `npm test` → pass.**
- [ ] **Step 5: `check-schedule-integrity.mjs`** — gagal bila `endDate < startDate`, tanggal
  tidak valid, `trainingSlug` tidak ada/draft, atau `status: 'open'` dengan `startDate` sudah
  lewat lebih dari 30 hari (indikasi data basi). **Review Focus #2**.
- [ ] **Step 6: `navigation.ts`** — `buildNav` + tes: tanpa jadwal → tidak ada entri `/jadwal/`;
  dengan jadwal → ada. Header/Footer memakai fungsi ini (bukan `ui.nav` langsung).
- [ ] **Step 7: Blok + rute** — `/jadwal/` `noindex` dan tidak masuk sitemap/nav selama tidak ada
  batch terbit; `/jadwal/[month]` `getStaticPaths` hanya untuk bulan yang punya batch terbit.
  `ScheduleList` mode `upcoming|table|month`; `ScheduleStatus` selalu teks + ikon + warna.
- [ ] **Step 8: Verifikasi** — `npm test`; tanpa `schedules` terbit: `ls dist/jadwal 2>/dev/null`
  kosong **atau** `index.html` memuat `noindex` dan nav tanpa "Jadwal". Tambah satu schedule
  fixture yang valid → rute muncul, lalu hapus fixture.
- [ ] **Step 9: Commit**

---

### Task 9: Halaman pendukung dan redirect

**Files:**
- Create: `src/components/blocks/{ContactPanel,Gallery,DocumentList,CertificateCheck,PartnerLogos,NotFound}.astro`,
  `src/pages/{kontak,tentang-kami,mitra-perusahaan,cek-sertifikat,404}.astro`,
  `src/pages/galeri/{dokumentasi,brosur,sarana-prasarana}.astro`,
  `src/lib/redirects.ts`, `src/data/redirects.json`, `scripts/generate-redirects.mjs`,
  `scripts/check-redirects.mjs`, `tests/redirects.test.ts`, `src/content/pages/*.md` (5 halaman)
- Modify: `src/components/blocks.ts`, `src/layouts/BaseLayout.astro` (blokir galeri/mitra lewat `noindex` sampai aset ada)

**Interfaces:**
- Produces: `validateRedirects(entries: { from: string; to: string }[], known: Set<string>): string[]`
  — menolak `from` ganda, `from`/`to` tanpa garis miring awal, `to` tidak ada di `known`,
  dan `to: '/'` bila `from` bukan beranda (redirect massal ke beranda).
- Produces: `toVercel(entries)`, `toHtaccess(entries)` mengembalikan string berkas.

- [ ] **Step 1: Tes redirect** — `tests/redirects.test.ts`: pasangan sah lolos; `to` tak dikenal
  dilaporkan; dua `from` sama dilaporkan; `to: '/'` dari `/about-company/` dilaporkan
  (**Review Focus #4**).
- [ ] **Step 2: → gagal. Step 3: Implementasi `src/lib/redirects.ts`. Step 4: `npm test` → pass.**
- [ ] **Step 5: Blok halaman** — `ContactPanel` (kanal WA/email/alamat/jam, tombol WA),
  `Gallery` (`<dialog>` lightbox, `loading="lazy"`), `DocumentList` (kartu brosur dengan
  ukuran berkas), `CertificateCheck` (form statis: nomor sertifikat + nama → `wa.me` dengan
  pesan terisi; tanpa penyimpanan), `PartnerLogos`, `NotFound`.
- [ ] **Step 6: Halaman + frontmatter** — isi teks di `src/content/pages/*.md`; galeri dan mitra
  `noindex: true` selama belum ada aset, dan tidak ditautkan dari nav/footer.
- [ ] **Step 7: `generate-redirects.mjs` + `check-redirects.mjs`** — generator menulis
  `vercel.json` dan `.htaccess`; pemeriksa mengambil daftar rute nyata dari `dist/**/index.html`
  dan memanggil `validateRedirects`. Isi `redirects.json` awal: `/about-company/`,
  `/contact-us/`, `/mitra-perusahaan/` (bila slug lama beda), seluruh `/category/*`.
- [ ] **Step 8: Verifikasi** — `npm run build`; `node scripts/check-redirects.mjs` exit 0;
  `grep -c about-company vercel.json` ≥1; `curl -s -o /dev/null -w '%{http_code}' localhost:4321/about-company/`
  → 404 di dev (redirect hanya di hosting) dicatat, bukan kegagalan.
- [ ] **Step 9: Commit**

---

### Task 10: Migrasi konten dari situs lama

**Files:**
- Create: `docs/MIGRASI-URL-LAMA.md`, `scripts/import-schedule-csv.mjs`,
  `src/content/trainings/*.md` (34 program: 28 dari CSV + 6 non-sertifikasi), `src/content/schedules/*.md` (336 batch),
  `src/data/redirects.json` (lengkap)
- Modify: `src/content/pages/*.md` (tentang, mitra, galeri)

**Interfaces:**
- Consumes: skema Task 3, `generate-ulid.mjs`, `redirects.json` Task 9, dan dua berkas sumber
  `docs/jadwal-training.csv` (9 kolom, 264 baris) + `docs/jadwal-paa.csv` (8 kolom, 72 baris).
- Produces: `parseScheduleCsv(text: string, source: 'training' | 'paa'): ScheduleRow[]` dengan
  `ScheduleRow = { month: string; program: string; dateRange: string; days: string;
  durationDays: number; field?: string; jp?: number; start: string; end: string; note?: string }`,
  dan `normalizeProgramName(raw: string): string` (trim, rapikan spasi, gabungkan varian
  "Kelas I/II" menjadi satu program dengan `level` terpisah).

- [ ] **Step 1: Normalisasi CSV** — kedua berkas memakai pemisah `;`, tanggal `dd/mm/yyyy`,
  bulan berbahasa Indonesia, dan kolom berbeda (`JP` hanya di `paa`, `Bidang`+`Keterangan`
  hanya di `training`). Tulis `parseScheduleCsv` mendukung kedua bentuk; uji dengan
  `tests/schedule-csv.test.ts`: 264 baris dari `training`, 72 dari `paa`, `26/01/2027` →
  `2027-01-26`, `26–28 Januari 2027` → rentang dua tanggal yang konsisten dengan kolom
  `Mulai`/`Selesai`.

- [ ] **Step 2: Inventaris URL** — ambil dari situs hidup (sitemap 404):

```bash
curl -s https://adyutabuanamandiri.com/ | grep -oE 'href="https://adyutabuanamandiri\.com[^"]*"' | sort -u
```
Ulangi untuk tiap halaman kategori dan arsip; tulis hasilnya ke `docs/MIGRASI-URL-LAMA.md`
dengan tabel `URL lama | jenis | tujuan baru | status`.

- [ ] **Step 3: Tulis training** — 28 program dari hasil normalisasi Step 1, dikelompokkan ke
  tiga kategori. `certification`, `deliveryModes`, `durationLabel` hanya diisi bila terbaca dari
  CSV atau dikonfirmasi pemilik. Field yang tidak terverifikasi **dikosongkan**, bukan dikarang.
- [ ] **Step 4: Tulis schedules** — 336 baris CSV → 336 `schedules/*.md` lewat
  `import-schedule-csv.mjs`; `note` dari kolom `Keterangan` disimpan sebagai field, bukan
  ditempel ke deskripsi program.
- [ ] **Step 5: Terbitkan langsung** — pemilik sudah menyetujui publikasi (spec §14):
  `draft: false` untuk 28 program dan 336 batch. Enam program non-sertifikasi situs lama
  (leadership, presentation, warehouse, English, pra purnabakti, outbound) tetap dibuat dengan
  `draft: false` tetapi **tanpa** batch; halaman detailnya menampilkan "jadwal menyusul"
  dari `ui.ts`, bukan jadwal karangan.
- [ ] **Step 6: Verifikasi isi** — daftar periksa sebelum rilis, dicetak ke
  `docs/MIGRASI-URL-LAMA.md` sebagai tabel: setiap program punya `categorySlug`, nama resmi,
  dan jumlah batch; tidak ada program dengan batch ganda pada bulan yang sama; tidak ada
  `priceLabel`/`quotaLabel` yang dikarang.
- [ ] **Step 7: Redirect + build** — lengkapi `redirects.json` untuk setiap URL di inventaris,
  jalankan `npm run build`.
- [ ] **Step 8: Verifikasi** — `grep -c '^draft: false' src/content/trainings/*.md` = 28;
  `ls dist/jadwal/*/index.html` = 12 bulan; `ls dist/pelatihan/*/index.html` = 34;
  `node scripts/check-redirects.mjs` exit 0; tidak ada URL di inventaris yang belum punya tujuan.

---

### Task 11: Gerbang output (tautan, SEO, alt, konten terbit)

**Files:**
- Create: `src/lib/banned.ts`, `scripts/check-internal-links.mjs`, `scripts/check-seo-output.mjs`,
  `scripts/check-image-alt.mjs`, `scripts/check-published-content.mjs`, `tests/banned.test.ts`
- Modify: `package.json` (rantai `build` final)

**Interfaces:**
- Produces: `LEGACY_CONTACTS: string[]`, `findBanned(text: string): string[]`,
  `PLACEHOLDER_TERMS: string[]`, `findPlaceholders(text: string): string[]`.

- [ ] **Step 1: Tes** — `tests/banned.test.ts`: menangkap kelima kontak lama (termasuk variasi
  `6281336381010` dan `0254-7879220`); **tidak** menandai `628138201173`; menangkap `TODO`,
  `lorem ipsum`, `nomor WhatsApp` di konten terbit.
- [ ] **Step 2: → gagal. Step 3: Implementasi `src/lib/banned.ts`. Step 4: `npm test` → pass.**
- [ ] **Step 5: Tulis empat pemeriksa**

| Skrip | Masukan | Menolak bila |
| --- | --- | --- |
| `check-internal-links.mjs` | `dist/**/*.html` | `href="/…"` tanpa berkas/rute hasil build (abaikan `mailto:`, `tel:`, `http`) |
| `check-seo-output.mjs` | `dist/**/*.html` | `<title>` < 10 karakter, meta description kosong, canonical hilang, `<h1>` ≠ 1, JSON-LD gagal `JSON.parse` |
| `check-image-alt.mjs` | `dist/**/*.html` | `<img>` tanpa atribut `alt` (kecuali `alt=""` dengan `role="presentation"`/`aria-hidden`) |
| `check-published-content.mjs` | `src/content/**/*.md` + `dist/**/*.html` | `findBanned` atau `findPlaceholders` menemukan apa pun |

- [ ] **Step 6: Rantai build final** (urutan wajib):

```text
check-frontmatter-integrity → check-content-dates → check-training-relations
→ check-schedule-integrity → check-contrast → typecheck → astro build
→ check-internal-links → check-seo-output → check-image-alt → check-published-content
```

- [ ] **Step 7: Verifikasi** — `npm run build` exit 0. Uji negatif: sementara ganti satu kontak
  di frontmatter jadi `081336381010` → build gagal di `check-published-content`; kembalikan.
- [ ] **Step 8: Commit**

---

### Task 12: Ilustrasi, favicon, dan OG image

**Files:**
- Create: `scripts/generate-illustrations.mjs`, `scripts/generate-social-images.mjs`,
  `scripts/svg-to-raster.mjs`, `public/images/og-default.webp`, `public/favicon.svg`,
  `public/apple-touch-icon.png`
- Modify: `astro.config.mjs` (integrasi sitemap), `BaseLayout.astro` (`og:image` default)

**Interfaces:**
- Produces: `socialImagePath(slug: string): string` → `/images/social/${slug}.webp`.
- Consumes: `sharp`; sumber SVG ilustrasi.

- [ ] **Step 1: `generate-illustrations.mjs`** — menghasilkan SVG palet jingga–tinta (pola
  diagonal, bentuk abstrak, bukan foto) untuk halaman tanpa aset dan untuk OG; idempoten
  (tidak menimpa berkas yang lebih baru).
- [ ] **Step 2: `generate-social-images.mjs`** — untuk setiap entri konten terbit, komposisi
  1200×630 (latar `--ink-950`, aksen jingga, judul), tulis WebP ke `public/images/social/<slug>.webp`;
  cetak daftar berkas yang dibuat.
- [ ] **Step 3: Favicon** — turunkan `favicon.svg` (32×32, bentuk mark disederhanakan) dan
  `apple-touch-icon.png` (180×180) dari `public/images/logo-adyuta.png`; `BaseLayout` menautkan
  keduanya.
- [ ] **Step 4: Verifikasi** — `npm run prebuild`; `node -e "const s=require('sharp');
  s('public/images/social/beranda.webp').metadata().then(m=>console.log(m.width,m.height,m.format))"`
  → `1200 630 webp`; `grep -c 'og:image' dist/index.html` ≥1 setelah build.
- [ ] **Step 5: Commit**

---

### Task 13: Gerak, aksesibilitas, dokumentasi, deploy

**Files:**
- Create: `src/styles/motion.css`, `README.md` (ganti template), `AGENTS.md`, `docs/PRD-SITUS-ADYUTA.md`,
  `vercel.json` (header + redirect hasil generator), `.nvmrc`
- Modify: `BaseLayout.astro` (impor motion), `global.css`

**Interfaces:**
- Consumes: semua tugas sebelumnya.

- [ ] **Step 1: `motion.css`** — `@media (prefers-reduced-motion: no-preference)` untuk
  `[data-reveal]` (opacity + translateY 16 px, 180 ms `cubic-bezier(.25,1,.5,1)`), hover kartu
  150 ms. Tanpa JavaScript: gunakan `@starting-style`/`animation-timeline` bila tersedia, jika
  tidak, `[data-reveal]` tampil tanpa animasi (progressive enhancement).
- [ ] **Step 2: Audit manual** — keyboard: skip link → nav → main → CTA; fokus terlihat di semua
  kontrol; target sentuh ≥ 44 px; satu `<h1>` per halaman; status jadwal punya teks, bukan warna saja.
- [ ] **Step 3: Tulis `README.md`** — apa ini, perintah, cara menambah training/jadwal, struktur
  folder, aturan kontak. **`AGENTS.md`** — aturan theme↔data, larangan kontak lama, gerbang build,
  cara menambah blok. **`docs/PRD-SITUS-ADYUTA.md`** — ringkas intent, rute, model data, sumber klaim.
- [ ] **Step 4: `vercel.json`** — `redirects` dari generator, `headers`: `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy:
  camera=(), microphone=(), geolocation=()`, cache aset `_astro/*` 1 tahun `immutable`.
- [ ] **Step 5: Verifikasi akhir** — `rm -rf dist node_modules/.astro && npm ci && npm test &&
  npm run check:contrast && npm run build`; periksa `dist/sitemap-index.xml` ada dan memuat
  `/pelatihan/`; `git status` bersih setelah commit.
- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: situs Adyuta fase 1"`

---

## Self-Review

**Spec coverage** — §2 sasaran/non-sasaran: Task 1, 7, 8, 11. §3 batasan: Global Constraints.
§5 keputusan: Task 1 (`site.ts`), Task 4 (`ui.ts`). §6.1 struktur: File Structure. §6.2 theme↔data:
Task 5 (komponen tanpa teks) + Task 11 (`check-published-content`). §6.3 koleksi: Task 3.
§6.4 rute: Task 4 (nav), 6, 7, 8, 9. §6.5 blok: Task 5–9. §6.6 config: Task 1, 4. §7.1 gerbang:
Task 3, 7, 8, 11. §7.2 tes: Task 2, 3, 4, 7, 8, 9, 11. §7.3 hook/skrip: Task 3, 9, 12.
§8 visual: Task 2, 5, 6, 13. §9 SEO: Task 4, 7, 8, 11, 12. §10 migrasi: Task 9, 10.
§11 deployment: Task 13. §13 keputusan pelaksana: tercermin (jadwal noindex di Task 8,
cek sertifikat statis di Task 9, aset sementara di Task 4/12). §14 keputusan pemilik: publikasi
28 program + 336 batch dan tampilan `Keterangan` dikerjakan langsung di Task 10 Step 5.

**Type consistency** — `contrastRatio`, `parseHex`, `wcagLevel` (Task 2) dipakai Task 2 & 11;
`validateDates`, `findDuplicateDates` (Task 3) dipakai skrip Task 3; `canonicalUrl` (Task 4)
dipakai Task 4 & 9; `trainingPath`/`categoryPath`/`publishedTrainings`/`groupTrainingsByCategory`
(Task 7) dipakai Task 7 & 8; `effectiveStatus`/`scheduleMonth`/`buildNav` (Task 8) dipakai
Task 8 & 9; `validateRedirects` (Task 9) dipakai skrip Task 9; `findBanned`/`findPlaceholders`
(Task 11) dipakai `check-published-content`.

**Review Focus → tes** — #1: Task 7 Step 7 (`schedules.length > 0`) dan verifikasi Task 7 Step 9
(tanpa `CourseInstance`). #2: Task 8 Step 1 tes `effectiveStatus` + Step 5 pemeriksa. #3: Task 4
Step 6 (sosial kosong) + Task 7 Step 6 (tanpa gambar/durasi). #4: Task 9 Step 1 (`to: '/'`
ditolak) + Step 7. #5: Task 11 Step 1 (lima variasi kontak lama) + Step 7 uji negatif.

**Proportion** — 13 tugas, satu deliverable teruji masing-masing; tidak ada tugas yang hanya
berisi konfigurasi tanpa verifikasi.
