# PT Adyuta Buana Mandiri — Website

Website Astro untuk katalog pelatihan K3, kalender pelaksanaan, artikel edukasi, panduan, dan glosarium istilah keselamatan kerja.

## Arsitektur konten

- **Jadwal:** `docs/jadwal-training.csv` dan `docs/jadwal-paa.csv` adalah sumber kebenaran. Jadwal dirender ke halaman indeks, arsip tahun/bulan/hari, dan detail `/jadwal/{tahun}/{bulan}/{hari}/{slug}/`.
- **Program:** katalog dibentuk dari CSV, sedangkan narasi program dikelola sebagai Markdown di `src/content/trainings/`.
- **Artikel:** `src/content/articles/` → `/artikel/{slug}/`.
- **Panduan:** `src/content/guides/` → `/panduan/{slug}/`.
- **Glosarium:** `src/content/glossary/` → `/glosarium/{slug}/`, dengan schema.org `DefinedTerm` dari sumber data yang sama.
- **Schema dan SEO:** koleksi didefinisikan di `src/content.config.ts`; graph JSON-LD terpusat di `src/lib/structured-data.ts`; metadata halaman di `src/layouts/SiteLayout.astro`.
- **Sitemap:** `/sitemap.xml` dibuat dari katalog dan koleksi yang dipublikasikan.

## Pengembangan

Memerlukan Node.js sesuai `engines` di `package.json`.

```bash
npm install
npm run dev
npm test
npm run build
```

Panduan editorial, frontmatter, tautan internal, DefinedTerm, dan pemeriksaan SEO ada di [docs/PANDUAN-KONTEN-SEO.md](docs/PANDUAN-KONTEN-SEO.md).
