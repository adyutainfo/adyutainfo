# Site Type Scale Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Mengubah ukuran font eksplisit di bawah 11px menjadi `+5px` tanpa mengubah tipografi utama situs.

**Architecture:** Normalisasi dilakukan langsung pada deklarasi CSS yang sudah ada di `src/styles/catalog.css` dan `src/pages/index.astro`. Tidak ada token baru atau refactor komponen; tes statis memeriksa target stylesheet agar ukuran 8px, 9px, dan 10px tidak muncul lagi.

**Tech Stack:** Astro, CSS, Node.js built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-10-site-type-scale-design.md`

## Global Constraints

- `8px → 13px`, `9px → 14px`, `10px → 15px`.
- `11px` ke atas tetap.
- Jangan mengubah `clamp()`, token `rem`, line-height, letter-spacing, spacing, atau heading utama.
- Perubahan hanya pada `src/styles/catalog.css`, style halaman muka `src/pages/index.astro`, dan tes/dokumentasi pendukung.

## Tasks

### Task 1: Add regression test and normalize small font sizes

**Files:**
- Create: `tests/type-scale.test.ts`
- Modify: `src/styles/catalog.css`
- Modify: `src/pages/index.astro`

- [ ] **Step 1:** Tambahkan tes yang membaca dua stylesheet target dan gagal jika deklarasi eksplisit `8px`, `9px`, atau `10px` masih digunakan pada `font-size` atau shorthand `font`.
- [ ] **Step 2:** Jalankan `node --test tests/type-scale.test.ts` dan pastikan gagal karena ukuran lama masih ada.
- [ ] **Step 3:** Ubah hanya ukuran target: 8→13, 9→14, 10→15 pada deklarasi font terkait.
- [ ] **Step 4:** Jalankan tes khusus, `npm test`, dan `git diff --check`.

### Task 2: Verify production output

**Files:**
- Verify: production output generated from the changed styles.

- [ ] **Step 1:** Jalankan `npm run build`.
- [ ] **Step 2:** Pastikan semua validator konten, SEO, heading, internal link, JSON-LD, dan image alt lulus.

