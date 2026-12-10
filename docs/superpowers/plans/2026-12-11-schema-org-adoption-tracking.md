# Schema.org Adoption Tracking

Dokumen ini melacak pemeriksaan dan adopsi pola Schema.org yang relevan dari repository sibling `../pusattraining/pusattraining` ke `adyutainfo`. Tujuannya adalah memperkaya structured data tanpa mengganti graph yang sudah berjalan atau menyalin data bisnis yang belum diverifikasi.

## Baseline

- Sumber pembanding: `../pusattraining/pusattraining`.
- Implementasi target: `src/lib/structured-data.ts`, halaman program pelatihan, halaman detail jadwal, halaman artikel, dan graph Beranda.
- Graph target saat ini sudah memiliki `Organization`, `WebSite`, `WebPage`, `Course`, `CourseInstance`, `BreadcrumbList`, `FAQPage`, `HowTo`, `ItemList`, dan `DefinedTerm` pada konteks yang relevan.
- Tidak ada perubahan content YAML atau schema yang diperlukan untuk tahap awal.

## Aturan adopsi

- Reuse pola structured data, bukan data bisnis milik repository sibling.
- Jangan menyalin `taxID`, `identifier`, alamat, nomor telepon, logo, harga, jadwal, atau klaim sertifikasi tanpa sumber Adyuta yang terverifikasi.
- Semua node baru harus memiliki `@id` stabil dan terhubung ke graph halaman yang sesuai.
- Field opsional hanya dirender jika datanya tersedia atau memiliki fallback yang benar-benar valid.
- Setelah perubahan, validasi JSON-LD, SEO metadata, heading, internal links, content relations, test, dan build.

## Stage tracking

### Stage 0 — Review baseline

- [x] Baca implementasi Schema.org di `pusattraining`.
- [x] Bandingkan dengan `src/lib/structured-data.ts` dan halaman target di `adyutainfo`.
- [x] Pisahkan pola yang layak diadopsi dari data bisnis yang tidak boleh disalin.

### Stage 1 — Event graph untuk detail jadwal

- [ ] Tambahkan node `Event` untuk detail jadwal.
- [ ] Map status jadwal ke `eventStatus`.
- [ ] Map delivery ke `eventAttendanceMode`.
- [ ] Render `Place` dan `PostalAddress` untuk jadwal tatap muka.
- [ ] Render `VirtualLocation` untuk jadwal online jika URL registrasi tersedia.
- [ ] Tambahkan `organizer`, `performer`, `image`, dan `offers` hanya dari data yang didukung schema.
- [ ] Hubungkan `Event` dengan `Course` dan `CourseInstance` melalui `@id`.

### Stage 2 — Enrichment CourseInstance

- [ ] Tambahkan `about` pada setiap `CourseInstance`.
- [ ] Tambahkan `courseMode`, `location`, dan `inLanguage` bila tersedia.
- [ ] Pastikan jadwal lampau, berlangsung, mendatang, postponed, dan cancelled tetap memiliki status yang benar.
- [ ] Tambahkan regression tests untuk relasi `Course` → `CourseInstance` → `Event`.

### Stage 3 — Article structured data

- [ ] Tambahkan `image` atau `ImageObject` pada node artikel bila gambar tersedia.
- [ ] Pastikan `datePublished` dan `dateModified` berasal dari timestamp UTC content.
- [ ] Pastikan `articleSection`, `keywords`, `author`, `publisher`, dan `mainEntityOfPage` tetap konsisten.
- [ ] Validasi artikel representatif dan halaman artikel tanpa gambar khusus.

### Stage 4 — Homepage schedule ItemList

- [ ] Audit `ItemList` jadwal di Beranda.
- [ ] Tambahkan URL detail, tanggal, mode, lokasi, dan offer hanya bila tersedia.
- [ ] Pastikan item hanya memuat jadwal yang memang ditampilkan kepada pengguna.
- [ ] Pastikan jumlah `numberOfItems` sama dengan item yang dirender.

### Stage 5 — Validation and review

- [ ] Jalankan `npm test`.
- [ ] Jalankan `npm run build`.
- [ ] Jalankan validator internal link, SEO output, JSON-LD graph, heading, image-alt, content relations, dan published content.
- [ ] Inspeksi JSON-LD halaman program, detail jadwal, artikel, dan Beranda.
- [ ] Periksa hasil workflow/CI remote.
- [ ] Catat temuan reviewer dan commit implementasi per tahap.

## Kriteria selesai

Pekerjaan dianggap selesai jika seluruh Stage 1–5 dicentang, tidak ada dangling `@id`, tidak ada data bisnis yang diada-adakan, validator build lulus, dan graph JSON-LD tetap terhubung pada halaman representatif.

## Catatan keputusan

Implementasi `pusattraining` memiliki contoh kaya untuk `Event`, `Place`, `VirtualLocation`, `Offer`, dan `CourseInstance`. Pola tersebut menjadi referensi implementasi, tetapi graph `adyutainfo` yang sudah terhubung tetap menjadi arsitektur utama.
