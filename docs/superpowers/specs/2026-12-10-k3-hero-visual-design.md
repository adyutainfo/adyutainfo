# Desain Visual Hero Halaman Muka Adyuta

## Intent

Mengganti panel grafis abstrak pada hero halaman muka dengan visual yang lebih relevan terhadap pelatihan K3, sehingga pengunjung langsung memahami konteks layanan dan merasa lebih percaya pada Adyuta Buana Mandiri.

## Goals

- Menampilkan suasana pelatihan K3 yang profesional dan manusiawi.
- Mempertahankan ruang visual yang cukup untuk komposisi hero serta teks yang sudah ada.
- Menggunakan palet yang selaras dengan identitas saat ini: navy gelap, putih, dan oranye.
- Menyediakan aset yang dapat digunakan ulang untuk hero dan metadata sosial bila sesuai.

## Non-goals

- Tidak mengubah copy, struktur navigasi, layanan, atau alur CTA halaman muka.
- Tidak mengubah global CSS atau layout yang tidak berkaitan dengan hero.
- Tidak memakai klaim visual tentang sertifikasi, perusahaan, atau fasilitas tertentu yang tidak diverifikasi.

## Pendekatan yang dipertimbangkan

1. Foto dokumenter realistis: paling autentik, tetapi lebih sulit menjaga framing dan konsistensi brand.
2. Ilustrasi editorial: mudah dikontrol dan aman secara lisensi, tetapi kurang membangun kepercayaan personal.
3. Hybrid foto + overlay grafis: menggabungkan kredibilitas foto dengan kontrol visual brand. Pendekatan yang dipilih karena paling sesuai dengan desain hero saat ini.

## Desain yang dipilih

Buat satu gambar landscape untuk area hero: instruktur atau fasilitator sedang memberi safety briefing kepada peserta pelatihan K3 yang mengenakan APD secara wajar, dengan suasana ruang pelatihan atau lingkungan kerja yang generik dan tidak mengklaim lokasi tertentu. Komposisi menempatkan aktivitas utama di sisi kanan atau tengah-kanan, menyisakan area tenang di sisi kiri bila gambar digunakan berdampingan dengan copy.

Gambar akan diberi treatment warna dan overlay geometris yang ringan agar menyatu dengan panel navy–oranye yang sudah ada. Teks hero tetap menjadi sumber kebenaran editorial; gambar tidak memuat teks penting, logo pihak lain, atau detail sertifikasi.

## Implementasi tersisa

- Membuat aset raster hero yang teroptimasi untuk web.
- Menambahkan aset ke `public/images/` dengan nama yang jelas.
- Mengganti visual hero di `src/pages/index.astro` tanpa mengubah bagian halaman lain.
- Meninjau crop desktop dan mobile serta menjalankan pemeriksaan build yang relevan.
