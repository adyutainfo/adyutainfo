# Editorial Program Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Memperindah halaman `/pelatihan/` menjadi katalog program editorial yang lebih premium dan mudah dipindai tanpa mengubah loader, data, route, atau komponen program.

**Architecture:** Mempertahankan `SiteLayout`, `loadTrainingCatalog`, `ProgramCard`, search behavior, dan semua URL. Menambahkan hook visual pada `src/pages/pelatihan/index.astro` serta style scoped di halaman tersebut sehingga perubahan tidak mengganggu halaman katalog lain.

**Tech Stack:** Astro, CSS scoped, Node.js built-in test runner.

**Spec:** Arah Industrial Editorial yang disetujui untuk situs Adyuta.

## Global Constraints

- Jangan mengubah schema, loader, `ProgramCard`, route, data program, atau search behavior.
- Pertahankan satu H1, breadcrumb, jumlah program, jumlah bidang, CTA, dan semua href.
- Jangan mengubah style global untuk halaman non-pelatihan.
- Responsif pada 320px, 768px, dan desktop; focus state dan reduced motion tetap tersedia.

## Tasks

### Task 1: Add structural regression coverage

**Files:**
- Create: `tests/pelatihan-visual.test.ts`

- [ ] **Step 1:** Tambahkan tes untuk hook visual katalog: `program-catalog-page`, `program-catalog-hero`, `program-catalog-toolbar`, `program-grid`, dan `catalog-cta-band`.
- [ ] **Step 2:** Jalankan tes dan pastikan gagal sebelum markup baru tersedia.

### Task 2: Recompose the program catalog page

**Files:**
- Modify: `src/pages/pelatihan/index.astro`

- [ ] **Step 1:** Tambahkan class scope pada main, hero, section heading, toolbar, grid, dan CTA tanpa mengubah data atau URL.
- [ ] **Step 2:** Tambahkan metadata visual ringan pada hero dan toolbar yang berasal dari `programs.length` dan `categories.length`.
- [ ] **Step 3:** Tambahkan scoped editorial styles untuk surface, garis, card hierarchy, search focus, hover, responsive layout, dan reduced motion.

### Task 3: Verify

- [ ] **Step 1:** Jalankan tes khusus, `npm test`, `npm run build`, dan `git diff --check`.
- [ ] **Step 2:** Periksa halaman desktop/mobile bila preview tersedia.
- [ ] **Step 3:** Pastikan hanya halaman `/pelatihan/`, tes, dan dokumentasi yang berubah.

