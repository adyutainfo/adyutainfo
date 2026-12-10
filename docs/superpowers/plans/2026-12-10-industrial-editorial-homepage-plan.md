# Industrial Editorial Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Mengubah halaman muka Adyuta menjadi pengalaman Industrial Editorial yang lebih khas, berkelas, dan mudah dinavigasi tanpa mengubah sistem data, route, schema, atau alur CTA.

**Architecture:** Tetap menggunakan `src/pages/index.astro` sebagai halaman homepage dan data loader yang sudah ada. Perubahan berfokus pada komposisi markup serta style halaman: hero editorial, section layanan yang lebih asimetris, jalur kompetensi, jadwal sebagai agenda, pusat pengetahuan sebagai feature list, dan CTA penutup yang lebih kuat.

**Tech Stack:** Astro, CSS lokal, data loader katalog/jadwal/artikel yang sudah ada, aset hero K3 yang sudah tersedia.

**Spec:** Arah Industrial Editorial yang disetujui dalam percakapan dan diagnosis visual homepage saat ini.

## Global Constraints

- Jangan mengubah content collections, schema, loader, route, URL, API, atau data bisnis.
- Jangan mengubah layout global yang dipakai halaman katalog selain style yang memang dibatasi oleh selector homepage.
- Gunakan data yang sudah dimuat: `featuredPrograms`, `upcomingSchedules`, `featuredArticles`.
- Pertahankan tepat satu H1, CTA WhatsApp, navigasi utama, aksesibilitas, dan dukungan reduced motion.
- Pertahankan header terang dan footer gelap beserta pasangan logo yang sudah benar.
- Visual harus tetap terbaca pada 320px, 768px, dan desktop.

## Design Direction

- Hero: pernyataan besar, foto K3 dominan, metadata editorial, dan CTA yang jelas.
- Services: tiga layanan tetap ada, tetapi diberi satu panel unggulan dan dua panel pendukung dengan ritme visual berbeda.
- Programs: framing sebagai jalur kompetensi, dengan indeks numerik dan daftar yang mudah dipindai.
- Schedule: agenda terdekat dengan tanggal sebagai anchor visual.
- Knowledge: artikel sebagai bukti keahlian, bukan sekadar kartu.
- Contact: penutup gelap yang terasa seperti undangan konsultasi profesional.

## Tasks

### Task 1: Add homepage regression coverage

**Files:**
- Create: `tests/homepage-visual.test.ts`

- [ ] **Step 1:** Tambahkan tes yang memeriksa homepage memiliki hook visual Industrial Editorial baru, hero image, H1 tunggal, program list, schedule list, knowledge list, dan contact CTA.
- [ ] **Step 2:** Jalankan tes dan pastikan gagal sebelum markup baru tersedia.

### Task 2: Recompose homepage markup

**Files:**
- Modify: `src/pages/index.astro`

- [ ] **Step 1:** Perbarui markup hero dengan eyebrow, label lokasi, metadata program, dan CTA hierarchy tanpa mengubah copy faktual utama.
- [ ] **Step 2:** Tambahkan hook kelas untuk section numbering, service feature, program rail, schedule agenda, knowledge feature, dan contact panel.
- [ ] **Step 3:** Pertahankan semua loader dan href yang sudah ada, termasuk links ke program, jadwal, artikel, WhatsApp, dan maps.

### Task 3: Implement visual system for homepage

**Files:**
- Modify: `src/pages/index.astro` style block

- [ ] **Step 1:** Terapkan rhythm editorial: surface terang/abu/navy, garis pembatas, indeks, dan komposisi asimetris.
- [ ] **Step 2:** Perkuat hero image treatment tanpa menambah dependency atau mengubah aset data.
- [ ] **Step 3:** Atur hover, focus, mobile stacking, crop hero, dan reduced-motion states.
- [ ] **Step 4:** Pastikan selector tetap ter-scope ke homepage dan tidak mengubah katalog internal.

### Task 4: Verify and review

**Files:**
- Verify: `src/pages/index.astro`, `src/styles/catalog.css`, generated homepage.

- [ ] **Step 1:** Jalankan tes khusus, `npm test`, `npm run build`, dan `git diff --check`.
- [ ] **Step 2:** Review output desktop, tablet, dan mobile untuk clipping, contrast, focus state, H1 uniqueness, CTA visibility, and image crop.
- [ ] **Step 3:** Pastikan diff tidak mengubah sistem data atau halaman non-homepage.

