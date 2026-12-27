# Panduan Konten dan SEO Adyuta

Dokumen ini menjelaskan cara menambah dan memelihara konten tanpa mengubah struktur URL, sumber jadwal, tema, atau sistem metadata.

## Prinsip utama

1. **Jadwal dan editorial adalah dua sumber data berbeda.** Jadwal hanya berasal dari `docs/jadwal-training.csv` dan `docs/jadwal-paa.csv`. Jangan menulis tanggal, kuota, lokasi, biaya, atau status kelas secara manual di Markdown program.
2. **Markdown adalah sumber konten editorial.** Artikel, panduan, istilah glosarium, dan penjelasan program ditulis di `src/content/`.
3. **Jangan mengarang informasi formal.** Persyaratan peserta, kurikulum resmi, durasi, biaya, lembaga penerbit, pengakuan sertifikat, dan kewenangan harus diverifikasi kepada sumber yang berwenang sebelum dipublikasikan.
4. **Structured data harus menggambarkan konten yang terlihat.** FAQPage hanya dibuat dari FAQ yang ditampilkan. DefinedTerm hanya dibuat dari entri glosarium yang dipublikasikan. Course hanya digunakan untuk halaman program.
5. **Satu topik, satu halaman utama.** Hindari membuat banyak halaman tipis yang menargetkan kata kunci sama. Gunakan tautan internal untuk menghubungkan artikel, program, jadwal, kategori, dan glosarium.

## Koleksi konten

| Koleksi | Folder | URL |
| --- | --- | --- |
| Program pelatihan | `src/content/trainings/` | `/pelatihan/{slug}/` |
| Artikel | `src/content/articles/` | `/artikel/{slug}/` |
| Panduan | `src/content/guides/` | `/panduan/{slug}/` |
| Glosarium | `src/content/glossary/` | `/glosarium/{slug}/` |

Schema setiap koleksi didefinisikan di `src/content.config.ts`. Astro memvalidasi frontmatter ketika sinkronisasi tipe dan build berjalan.

## Menulis artikel dan panduan

Gunakan frontmatter berikut:

```yaml
---
title: "Judul yang spesifik dan menjawab kebutuhan pembaca"
description: "Ringkasan unik sekitar 140–250 karakter yang menjelaskan manfaat halaman."
excerpt: "Ringkasan singkat untuk kartu artikel."
pubDate: 2026-12-10T01:00:00Z
updatedDate: 2026-12-10T02:00:00Z
author: "Tim Editorial Adyuta"
category: "Manajemen Risiko"
tags: ["K3", "manajemen risiko"]
relatedTerms: ["k3", "hiradc"]
relatedPrograms: ["calon-ahli-k3-umum"]
draft: false
featured: false
---
```

- `pubDate` dan `updatedDate` harus berupa timestamp UTC unik dengan format `YYYY-MM-DDTHH:mm:ssZ`.
- `updatedDate` harus lebih baru daripada `pubDate`.
- Tulis isi artikel sebagai Markdown setelah frontmatter.
- Gunakan H2 untuk bagian utama dan H3 untuk subbagian. Daftar isi dibuat dari heading.
- Tambahkan FAQ hanya jika pertanyaannya benar-benar dijawab dalam isi.
- Gunakan tautan internal ke program dan istilah yang relevan, bukan menjejalkan kata kunci.
- Cantumkan penulis atau reviewer yang benar-benar bertanggung jawab. Jangan mengarang identitas ahli.

## Definisi utama dan glosarium program

Setiap halaman program wajib memiliki satu definisi utama dan glosarium kontekstual pada frontmatter:

```yaml
definition: "Judul program adalah ... (definisi ringkas yang menjelaskan tujuan dan ruang lingkup inti)."
glossary:
  - term: "Istilah teknis"
    definition: "Definisi istilah yang jelas dan sesuai konteks program."
  - term: "Istilah terkait"
    definition: "Definisi istilah yang jelas dan sesuai konteks program."
  - term: "Konsep utama"
    definition: "Definisi istilah yang jelas dan sesuai konteks program."
```

Ketentuannya:
- `definition` wajib diawali dengan judul frontmatter secara persis, diikuti kata **adalah**.
- Definisi ditargetkan ringkas (sekitar 30–55 kata), menjelaskan pengertian, tujuan, dan ruang lingkup utama tanpa menjadi paragraf promosi.
- Nilai `definition` harus sama dengan paragraf pertama `contentBlocks`; renderer menampilkannya sebagai `<p class="catalog-lead">` tepat setelah H1.
- `glossary` wajib berisi 3–10 istilah khusus yang relevan dengan program. Setiap istilah mempunyai definisi mandiri dan tidak boleh kosong atau duplikat.
- Definisi utama dan istilah glosarium yang sama ditampilkan kepada pembaca dan direpresentasikan dalam JSON-LD sebagai `DefinedTerm` di dalam satu `DefinedTermSet` khusus halaman.
- Jangan membuat istilah atau kewenangan formal tanpa verifikasi. Glosarium bukan kumpulan kata kunci SEO dan tidak menjamin kemunculan pada AI Overview.

## Menulis halaman program

File program harus cocok dengan slug program yang berasal dari katalog CSV. Judul frontmatter dipakai untuk mencocokkan entri katalog.

Field tambahan yang tersedia:
- `description`, `excerpt`
- `audience`: kelompok peserta yang relevan
- `learningOutcomes`: hasil pembelajaran yang dituju
- `learningScope`: ruang lingkup topik yang relevan
- `prerequisites`: persyaratan yang sudah diverifikasi atau instruksi untuk konfirmasi
- `faq`: pasangan pertanyaan dan jawaban yang juga ditampilkan di halaman
- `relatedTerms`, `relatedPrograms`
- `contentStatus`: `needs-review`, `editorial`, atau `verified`

Bedakan dengan tegas antara **orientasi editorial** dan **kurikulum resmi**. Jangan menulis durasi, sertifikasi, nomor peraturan, persyaratan, atau kewenangan jika belum diverifikasi. Data jadwal tetap berasal dari CSV.

## Menulis istilah glosarium

Satu file Markdown untuk satu istilah. Contoh:

```yaml
---
title: "Identifikasi Bahaya dan Penilaian Risiko"
description: "Definisi singkat yang berdiri sendiri dan menjelaskan istilah secara akurat."
termCode: "IBPR"
alternateNames: ["Hazard Identification and Risk Assessment"]
category: "Manajemen Risiko"
relatedTerms: ["k3", "smk3"]
draft: false
---
```

Halaman glosarium menghasilkan schema.org `DefinedTerm`. Nama, kode istilah, deskripsi, alias, dan relasi diambil dari frontmatter yang sama dengan konten terlihat. Jangan membuat DefinedTerm manual di komponen lain karena akan menghasilkan dua sumber kebenaran.

## SEO dan metadata

- Setiap halaman harus mempunyai title, meta description, canonical, Open Graph, Twitter Card, dan satu graph JSON-LD yang valid.
- Title harus menjelaskan halaman dan konteks merek secara natural.
- Description harus unik dan sesuai isi, bukan daftar keyword.
- Jangan menerbitkan konten duplikat atau halaman yang hanya mengganti lokasi/kata kunci.
- Gunakan tanggal publikasi dan pembaruan yang benar.
- Breadcrumb harus mengikuti struktur navigasi dan URL.
- Sitemap dibuat otomatis dari route dan koleksi yang dipublikasikan.
- Halaman draft tidak dibuat menjadi route publik atau sitemap.
- Detail program yang belum memiliki isi editorial substantif diberi `noindex,follow` dan tidak dimasukkan ke sitemap. Setelah narasi program disusun dan ditinjau, halaman dapat dibuka untuk indeks dengan menambahkan konten Markdown yang layak.
- Gambar konten harus mempunyai alt text yang menjelaskan fungsi atau isi gambar.

### Override metadata melalui frontmatter

Semua koleksi konten yang menggunakan schema di `src/content.config.ts` menerima field SEO opsional berikut. Field ini boleh dipakai pada `trainings`, `articles`, `schedules`, `services`, dan `pages`.

| Field | Fungsi | Nilai fallback |
| --- | --- | --- |
| `title` | Judul utama halaman dan dasar judul dokumen | Wajib diisi |
| `description` | Meta description halaman | Wajib diisi sesuai schema koleksi |
| `canonicalURL` | Canonical absolut untuk kasus khusus | URL halaman saat ini |
| `ogTitle` | Judul Open Graph | Judul dokumen |
| `ogDescription` | Deskripsi Open Graph | `description` |
| `ogImage` | Gambar Open Graph | Gambar sosial halaman atau `/images/og-default.webp` |
| `twitterTitle` | Judul Twitter Card | `ogTitle` |
| `twitterDescription` | Deskripsi Twitter Card | `ogDescription` |
| `twitterImage` | Gambar Twitter Card | `ogImage` |
| `robots` | Instruksi pengindeksan, misalnya `noindex,follow` | Tidak ditulis; mesin pencari memakai default `index,follow` |

Contoh override khusus:

```yaml
canonicalURL: "https://www.adyuta.id/path-kanonis/"
ogTitle: "Judul untuk pratinjau berbagi"
ogDescription: "Deskripsi ringkas yang disiapkan khusus untuk pratinjau sosial."
ogImage: "/images/og/artikel-contoh.webp"
twitterTitle: "Judul Twitter yang berbeda"
twitterDescription: "Deskripsi Twitter yang berbeda bila memang diperlukan."
twitterImage: "/images/og/artikel-contoh-twitter.webp"
robots: "noindex,follow"
```

Ketentuan:
- Semua field override bersifat opsional. Jangan mengisi `canonicalURL` jika halaman menggunakan URL kanonisnya sendiri.
- `canonicalURL` wajib berupa URL absolut HTTP atau HTTPS. Gunakan hanya untuk kebutuhan canonical lintas URL yang memang disengaja.
- `ogImage` dan `twitterImage` wajib menunjuk ke gambar raster PNG, JPEG, WebP, atau GIF; SVG tidak digunakan untuk preview sosial.
- `robots` yang mengandung `noindex` atau bernilai `none` menghilangkan canonical link dan mengecualikan halaman dari sitemap.
- Nilai Twitter dapat berbeda dari Open Graph jika ada alasan distribusi yang jelas. Jika tidak, biarkan fallback otomatis.
- Jangan menambahkan meta keywords. Google tidak menggunakan meta keywords untuk pengindeksan atau pemeringkatan.

## Pemeriksaan sebelum merge/deploy

Jalankan:

```bash
npm test
npm run build
```

Build menjalankan pemeriksaan frontmatter, tanggal editorial, tipe Astro, internal link, metadata SEO, JSON-LD, gambar, dan konten terlarang/placeholder. Perbaiki semua kegagalan sebelum menyatakan rilis siap.
