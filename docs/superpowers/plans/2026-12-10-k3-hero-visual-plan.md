# K3 Hero Visual Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Mengganti visual abstrak hero halaman muka Adyuta dengan aset foto-hybrid yang relevan terhadap pelatihan K3.

**Architecture:** Satu aset raster landscape baru disimpan di `public/images/`, lalu dirender oleh hero yang sudah ada di `src/pages/index.astro`. Copy, CTA, navigasi, dan struktur section tetap dipertahankan; CSS hero hanya disesuaikan seperlunya untuk overlay, crop responsif, dan aksesibilitas.

**Tech Stack:** Astro, CSS lokal di `src/pages/index.astro`, aset raster hasil built-in image generation.

**Spec:** `docs/superpowers/specs/2026-12-10-k3-hero-visual-design.md`

## Global Constraints

- Gambar harus generik dan tidak mengklaim lokasi, perusahaan, sertifikasi, atau fasilitas tertentu.
- Gambar tidak boleh memuat teks penting, logo pihak lain, watermark, atau detail sertifikasi yang tidak diverifikasi.
- Visual utama harus tetap menyisakan ruang untuk komposisi hero dan bekerja pada desktop serta mobile.
- Perubahan kode dibatasi pada aset hero dan integrasi halaman muka.
- Heading halaman harus tetap memiliki tepat satu H1.

## Review Focus

- Crop mobile tidak boleh memotong subjek utama atau menghilangkan konteks pelatihan.
- Overlay dekoratif tidak boleh menurunkan kontras atau keterbacaan teks alternatif/visual.
- Aset harus memiliki alt text yang menjelaskan konteks tanpa membuat klaim faktual yang tidak didukung.
- Tidak boleh ada perubahan tidak terkait pada copy, CTA, navigasi, atau section lain.
- Build harus tetap lolos pemeriksaan frontmatter, heading, SEO, dan gambar.

### Task 1: Generate and validate hero asset

**Files:**
- Create: `public/images/hero-pelatihan-k3.webp`

**Interfaces:**
- Produces: landscape raster asset for the homepage hero.

- [ ] **Step 1: Generate the image** using the built-in image generation tool with a photorealistic editorial training scene: a generic K3 safety briefing, facilitator and adult participants with appropriate PPE, activity toward the right side, quiet darker space toward the left, navy/orange-compatible palette, no text, no logos, no watermark.
- [ ] **Step 2: Inspect the generated output** for composition, PPE plausibility, visual artifacts, unwanted text/logos, and usable crop on narrow screens.
- [ ] **Step 3: Copy the selected final output** into `public/images/hero-pelatihan-k3.webp` without overwriting an existing asset.

### Task 2: Integrate the hero visual

**Files:**
- Modify: `src/pages/index.astro` in the homepage hero markup and hero-specific styles.

**Interfaces:**
- Consumes: `/images/hero-pelatihan-k3.webp`.
- Produces: accessible, responsive homepage hero visual.

- [ ] **Step 1: Replace the decorative hero panel markup** with a semantic image wrapper containing the new asset and a concise Indonesian alt text describing a generic K3 training briefing.
- [ ] **Step 2: Add the hybrid treatment** with a restrained navy tint/gradient and orange framing detail, preserving the existing brand language without hiding the image.
- [ ] **Step 3: Define responsive crop behavior** so the focal activity remains visible at desktop, tablet, and mobile widths; preserve visible focus styles and reduced-motion behavior already used by the page.
- [ ] **Step 4: Run `git diff --check`** and inspect the resulting markup/styles for unrelated changes.

### Task 3: Verify production output

**Files:**
- Verify: generated homepage output and changed asset/code only.

- [ ] **Step 1: Run `npm test`** and confirm it passes.
- [ ] **Step 2: Run `npm run build`** and confirm it passes all content, heading, SEO, and image checks.
- [ ] **Step 3: Review the production homepage** at desktop and mobile widths, checking hero crop, contrast, H1 uniqueness, CTA visibility, and image loading.

