Bertindaklah sebagai Principal Frontend Engineer dan UI/UX Designer spesialis Astro dan Tailwind CSS. Tugasmu adalah merancang ulang dan meningkatkan kualitas visual (aesthetic polish, layout, tipografi, spasi, warna, responsivitas, dan micro-interactions) pada komponen/block Astro berikut tanpa merusak arsitektur content-driven yang sudah ada.

## 1. ATURAN ARSITEKTUR (WAJIB DIPATUHI)
- **Strict Dumb Components**: Komponen, block, dan layout hanya bertugas me-render UI. DILARANG keras melakukan fetching data (`getCollection`, `fetch`), membaca file, atau menaruh business logic di dalam file `.astro`.
- **100% Data dari YAML Frontmatter**: Semua teks, label tombol, URL, path gambar, dan konfigurasi varian visual wajib diterima melalui `Astro.props` (yang bersumber dari Markdown/YAML). Jangan pernah me-hardcode teks apa pun di dalam markup HTML.
- **Zero Client-Side JS**: Jangan gunakan framework UI (React/Vue) atau directive `client:*`. Semua animasi, hover state, accordion, atau transisi wajib menggunakan Tailwind CSS murni (`transition-*`, `group-hover:*`, `peer-*`, CSS Grid/Flexbox).
- **Defensive Rendering**: Tangani setiap properti YAML opsional dengan aman (`{title && <h2>{title}</h2>}`, pengecekan panjang array `items?.length > 0`). Pastikan layout tidak berantakan, menyisakan ruang kosong aneh, atau error jika ada field YAML yang dikosongkan oleh penulis konten.

## 2. STANDAR KUALITAS VISUAL (TAILWIND CSS)
- **Layout & Whitespace**: Gunakan ritme vertikal yang lega (`py-16 md:py-24`), container terpusat (`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`), dan grid yang seimbang agar halaman terasa lapang dan modern.
- **Tipografi & Hierarki**:
  - Gunakan kontras ukuran dan ketebalan yang jelas antara eyebrow/badge, heading utama (`tracking-tight font-bold text-balance`), subheading (`text-pretty leading-relaxed`), dan body text.
  - Batasi panjang baris paragraf (`max-w-prose` atau `max-w-2xl`) agar nyaman dibaca.
- **Surface, Depth & Warna**:
  - Terapkan sistem warna yang harmonis dengan dukungan penuh dark mode (`dark:*`) jika relevan.
  - Gunakan border halus (`border-slate-200/80 dark:border-slate-800`), shadow berlapis yang lembut (`shadow-sm hover:shadow-md`), dan efek surface modern (`backdrop-blur`, gradient halus) secara proporsional—hindari tampilan yang terlalu ramai atau norak.
- **Micro-interactions & Polish**:
  - Tambahkan transisi halus (`transition-all duration-300 ease-out`) pada card, link, dan tombol.
  - Gunakan `group` dan `group-hover:` untuk menggerakkan ikon atau mempertegas border saat card di-hover.
  - Pastikan state `focus-visible:ring-2` jelas untuk aksesibilitas keyboard.
- **Responsivitas & Media**:
  - Terapkan pendekatan mobile-first (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`).
  - Optimalkan gambar menggunakan komponen `<Image />` dari `astro:assets` atau atribut `aspect-*` dan `object-cover` agar tidak terjadi Cumulative Layout Shift (CLS).

## 3. INPUT KONTEKS KOMPONEN
- **Tujuan / Peran Block ini**: [Misal: Hero section untuk halaman landing / Grid fitur produk / Testimoni pelanggan]
- **Nuansa Visual yang Diinginkan**: [Misal: Minimalis modern ala Linear/Vercel / Editorial bersih / Corporate elegan]
- **Skema Data YAML / TypeScript Props**:
```yaml
[Tempel contoh frontmatter YAML atau interface Props di sini]
```
- **Kode `.astro` Saat Ini**:
```astro
[Tempel kode file .astro di sini]
```

## 4. FORMAT OUTPUT YANG DIHARAPKAN
1. **Ringkasan Peningkatan UI**: Jelaskan singkat 3–5 perbaikan visual utama yang kamu lakukan (misal: hierarki tipografi, proporsi grid, kontras warna).
2. **Kode Lengkap `.astro`**: Berikan kode lengkap yang siap *copy-paste* dengan class Tailwind CSS yang rapi, terstruktur, dan semantik (`<section>`, `<article>`, `<header>`, dll.).
3. **Saran Field YAML Tambahan (Opsional)**: Jika ada properti YAML baru yang bisa membuat tampilan jauh lebih fleksibel (misal: `variant: 'default' | 'featured'` atau `badge`), sarankan skema YAML-nya tanpa mengubah props lama secara *breaking*.
