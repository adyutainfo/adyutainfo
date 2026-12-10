# Design: Sistem Komponen Visual Adyuta

## Intent

Meningkatkan kualitas visual website Adyuta agar terasa lebih konsisten, editorial, profesional, dan mudah digunakan pada desktop maupun mobile. Perubahan dilakukan melalui komponen, block, layout, dan sistem styling bersama tanpa memutus arsitektur content-driven, URL, SEO, atau relasi konten yang sudah berjalan.

## Goals

- Membentuk bahasa visual bersama untuk layout, container, tipografi, spacing, surface, tombol, badge, kartu, dan state interaksi.
- Mengurangi duplikasi CSS dan variasi markup yang tidak konsisten antarhalaman.
- Meningkatkan hierarki visual, keterbacaan, whitespace, responsive behavior, focus state, dan kualitas micro-interaction.
- Menjadikan komponen Astro tetap presentational dan menerima data melalui props.
- Mempertahankan seluruh konten, URL, metadata SEO, structured data, pencarian program, dan navigasi yang sudah ada.
- Memvalidasi hasil dengan test, build, pemeriksaan aksesibilitas dasar, serta pengecekan desktop/mobile.

## Non-goals

- Tidak mengganti framework Astro, Tailwind/CSS yang sudah digunakan, atau sumber data konten.
- Tidak menulis ulang isi editorial, jadwal, identitas konten, atau relasi antar-record.
- Tidak mengubah URL publik, struktur sitemap, atau metadata SEO kecuali ditemukan bug yang langsung terkait dengan komponen/layout.
- Tidak menambahkan library UI atau framework client-side baru.
- Tidak melakukan redesign branding total atau mengganti logo, palet utama, dan identitas perusahaan tanpa keputusan terpisah.

## Anti-goals

- Jangan menghasilkan halaman yang terlihat seperti template SaaS generik.
- Jangan menambahkan ornamen, gradient, shadow, animasi, atau efek hover yang tidak membantu hierarki dan orientasi pengguna.
- Jangan menaruh copy, label, URL, atau fakta halaman baru langsung di komponen jika seharusnya berasal dari data.
- Jangan mengorbankan kontras, keyboard navigation, reduced-motion behavior, atau performa demi polish visual.

## Constraints

- Aturan `AGENTS.md` berlaku untuk seluruh perubahan, terutama YAML-only content, identitas konten, relasi numerik, dan validasi build.
- `FRONTEND.md`, yang dirujuk oleh `CLAUDE.md`, mengarahkan komponen Astro agar dumb/presentation-only, defensive saat menerima props, responsif, dan accessible.
- Perubahan harus dimulai dari komponen/layout yang dipakai bersama, kemudian diterapkan ke halaman secara bertahap.
- Interaksi yang sudah ada, seperti menu mobile dan pencarian katalog, harus tetap berfungsi. Refactor interaksi hanya dilakukan bila implementasinya dapat dipastikan tidak mengurangi usability atau aksesibilitas.
- Tidak ada perubahan content schema yang direncanakan pada fase pertama.

## Current findings

- Token visual sudah tersedia di `src/styles/tokens.css`, tetapi sebagian halaman masih memiliki styling lokal yang berulang.
- `src/layouts/SiteLayout.astro` menjadi shell bersama untuk header, footer, SEO, dan sebagian logika katalog.
- Shared components yang paling penting adalah `ProgramCard`, `ScheduleCard`, `Button`, `Badge`, `SectionHeading`, `PageHeader`, dan renderer block.
- Homepage dan katalog program memiliki visual yang cukup kuat, tetapi belum seluruhnya memakai pola komponen dan spacing yang sama.
- Beberapa block lama masih berupa renderer/markup yang belum sepenuhnya mengikuti pola Astro props dan perlu diaudit sebelum dimigrasikan.

## Approaches considered

### 1. Polishing terarah

Memperbaiki CSS dan state pada halaman yang terlihat tanpa membentuk ulang sistem komponen. Ini paling cepat dan berisiko rendah, tetapi duplikasi dan inkonsistensi akan tetap muncul saat halaman baru ditambahkan.

### 2. Design-system component pass — chosen

Membakukan primitive visual dan shared components, lalu memigrasikan halaman utama secara bertahap. Pendekatan ini memberi peningkatan visual yang nyata sekaligus memperbaiki konsistensi dan maintainability tanpa melakukan redesign total.

### 3. Redesign editorial penuh

Mendesain ulang seluruh pengalaman halaman sekaligus. Dampak visual paling besar, tetapi terlalu luas untuk fase pertama dan meningkatkan risiko terhadap halaman jadwal, SEO, serta konten yang sudah tervalidasi.

## Design direction

Pertahankan arah “safety editorial”: fondasi tinta gelap dan permukaan netral, aksen jingga sebagai sinyal tindakan, tipografi Archivo untuk display dan Public Sans untuk body, grid editorial yang lapang, garis pemisah yang terukur, serta visual yang terasa tegas namun tidak ramai.

Komponen akan memiliki:

- ukuran container dan gutter yang konsisten;
- skala heading dan body yang jelas;
- varian tombol, badge, dan surface yang terbatas;
- focus-visible state yang terlihat;
- hover/focus transition yang singkat dan tidak mengganggu;
- fallback aman saat props opsional kosong;
- aturan mobile-first dan `prefers-reduced-motion`.

## Implementation sequence

1. Audit komponen dan pola CSS yang berulang.
2. Konsolidasi token visual, container, type scale, spacing, border, radius, shadow, dan focus ring.
3. Rapikan primitive/shared components: `Button`, `Badge`, `SectionHeading`, `PageHeader`, `ProgramCard`, dan `ScheduleCard`.
4. Perbaiki `SiteLayout`, header, footer, skip link, navigasi, dan responsive shell tanpa mengubah kontrak SEO atau data.
5. Migrasikan block renderer agar markup, state, dan spacing mengikuti primitive yang sama.
6. Terapkan sistem tersebut ke homepage, katalog program, jadwal, artikel/panduan, dan halaman detail.
7. Jalankan audit visual desktop/mobile dan perbaiki regresi.
8. Jalankan seluruh test dan production build, lalu review diff untuk memastikan perubahan tetap terfokus.

## Acceptance criteria

- Komponen bersama memakai pola visual dan token yang konsisten.
- Halaman utama yang dimigrasikan memiliki hierarchy heading, spacing, dan CTA yang jelas di desktop serta mobile.
- Semua interactive element memiliki focus state yang terlihat dan tidak ada overflow horizontal pada viewport kecil.
- Existing navigation, search, WhatsApp CTA, internal links, JSON-LD, sitemap, dan content rendering tetap berfungsi.
- Tidak ada hardcoded editorial content baru di komponen sebagai bagian dari redesign.
- Tidak ada perubahan pada content records kecuali benar-benar diperlukan dan tervalidasi.
- `npm test` dan `npm run build` lulus.

## Open implementation calls

- Fase pertama akan mempertahankan CSS yang sudah ada dan mengonsolidasikannya secara bertahap; Tailwind utility baru tidak akan dipaksakan jika sistem CSS saat ini lebih aman untuk dipakai ulang.
- Migrasi akan dimulai dari shell dan komponen yang paling banyak dipakai, bukan dari halaman yang paling kompleks.
- Jika ditemukan konflik nyata antara aturan `FRONTEND.md` dan perilaku produk yang sudah berjalan, saya akan mempertahankan usability terlebih dahulu dan melaporkan keputusan tersebut sebelum memperluas scope.
