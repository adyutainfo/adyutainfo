# Desain Normalisasi Ukuran Font Situs

## Intent

Meningkatkan keterbacaan label, metadata, navigasi kecil, dan anotasi di seluruh situs tanpa mengubah hierarki heading atau ukuran teks utama.

## Pendekatan

1. Menyamakan semua teks ke minimum 11px: sederhana, tetapi tidak mengikuti contoh konversi yang diberikan dan dapat mengurangi perbedaan hierarki.
2. Menambah 5px pada ukuran di bawah 11px: `8px → 13px`, `9px → 14px`, `10px → 15px`, sementara `11px` ke atas tetap. Ini pendekatan yang dipilih karena mengikuti contoh pengguna dan mempertahankan skala relatif.
3. Mengganti semua ukuran dengan token global: lebih konsisten untuk jangka panjang, tetapi memperluas cakupan dan berisiko mengubah layout lebih banyak dari yang diminta.

## Keputusan desain

- Terapkan pendekatan kedua.
- Ubah hanya deklarasi tipografi eksplisit di `src/styles/catalog.css` dan style halaman muka `src/pages/index.astro`.
- Jangan mengubah ukuran berbasis `clamp()`, token `rem`, ukuran heading besar, line-height, letter-spacing, atau spacing.
- Target minimum baru untuk ukuran eksplisit yang terdampak adalah 13px; tidak ada ukuran 7px di repo.

## Validasi

- Tidak ada `font-size` eksplisit di bawah 13px setelah perubahan, kecuali nilai yang tidak termasuk target seperti token atau ukuran dinamis yang memang tidak diubah.
- `npm test` dan `npm run build` harus lulus.
- Build tetap menghasilkan tepat satu H1 per halaman dan seluruh validator konten/SEO tetap lulus.
