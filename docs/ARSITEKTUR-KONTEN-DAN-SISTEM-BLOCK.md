# Keputusan Arsitektur Konten dan Sistem Block Adyuta

**Status:** keputusan arsitektur yang disepakati sebagai arah pengembangan  
**Tanggal:** 2026-12-09  
**Repositori:** `adyutainfo/adyutainfo`  
**Dokumen acuan:** `AGENTS.md`, `docs/TANGGAPAN-RENCANA-SITUS-ADYUTA.md`

Dokumen ini mencatat hasil pemeriksaan terhadap dua repositori referensi dan keputusan arsitektur untuk Adyuta. Tujuannya agar alasan, batasan, dan rancangan yang dipilih tidak hilang ketika pekerjaan dilanjutkan atau dikerjakan pada sesi berbeda.

---

## 1. Keputusan utama

Adyuta **tidak menyalin salah satu repositori secara utuh**. Fondasi domain dan relasi data mengikuti pola **Pusattraining**, sedangkan sistem block generik dan modular mengikuti pola **Konsultan Lingker**.

Keputusan ringkas:

- **Pusattraining menjadi acuan utama untuk model data domain pelatihan:** master pelatihan, jadwal/batch, relasi artikel, renderer detail pelatihan, dan validasi hubungan antarkoleksi.
- **Konsultan Lingker menjadi acuan utama untuk sistem block editorial:** kontrak block berbasis schema, registry komponen, renderer generik, dan pustaka block reusable.
- **Adyuta harus memperkuat type safety:** jangan menyalin penggunaan `any` atau registry longgar dari contoh referensi.
- **Frontmatter YAML adalah sumber editorial utama.** Komponen Astro hanya merender data dan tidak menjadi tempat menyimpan isi halaman.
- **Semua file `.md` di `src/content/**` harus 100% YAML.** Tidak boleh ada Markdown, HTML, atau teks apa pun setelah delimiter penutup `---`.
- **Schema Zod adalah kontrak validasi konten**, sedangkan TypeScript menjaga kontrak komponen dan registry.
- **JSON-LD/structured data diturunkan dari sumber konten yang sama**, bukan ditulis ulang secara terpisah di halaman.

Dengan demikian, pilihan arsitektur adalah: **Pusattraining untuk domain dan relasi; Konsultan Lingker untuk sistem block; aturan YAML-only dan type safety Adyuta sebagai standar yang lebih ketat.**

## 2. Hasil pemeriksaan repositori referensi

### 2.1 Konsultan Lingker

Repositori: [pramateklingker/konsultan-lingker](https://github.com/pramateklingker/konsultan-lingker)

File penting yang diperiksa:

- [Schema konten](https://github.com/pramateklingker/konsultan-lingker/blob/main/src/content.config.ts)
- [Registry block](https://github.com/pramateklingker/konsultan-lingker/blob/main/src/components/blocks.ts)
- [Block renderer](https://github.com/pramateklingker/konsultan-lingker/blob/main/src/components/blocks/BlockRenderer.astro)
- [Utilitas schema/SEO](https://github.com/pramateklingker/konsultan-lingker/tree/main/src/utils)

Pola arsitektur yang ditemukan:

1. `src/content.config.ts` menggunakan schema Zod, termasuk discriminated union untuk tipe block.
2. `src/components/blocks.ts` menjadi registry yang memetakan nama block ke komponen Astro.
3. `BlockRenderer.astro` menjadi dispatcher generik untuk merender block berdasarkan field `component`.
4. Komponen block dipisah ke direktori tersendiri; komponen bersama ditempatkan di `shared/`.
5. Pustaka block mencakup section, card, FAQ, glossary, steps, process timeline, checklist, comparison table, document list, feature-card grid, stats grid, gallery, source links, dan CTA.
6. Konten halaman disusun dari data block di frontmatter, termasuk block yang dapat memuat struktur konten bertingkat seperti paragraf dan daftar.
7. Structured data/JSON-LD dikelola melalui utilitas dan komponen SEO terpusat. Block glossary merupakan komponen untuk menjelaskan istilah di dalam konteks topik yang sedang dibahas; istilahnya menjadi bagian dari konten topikal, bukan alasan untuk membuat koleksi/halaman glossary yang berdiri sendiri.

**Kekuatan yang diadopsi:**

- Satu registry untuk pemetaan block ke komponen.
- Renderer generik sehingga halaman dapat disusun dari data.
- Schema konten sebagai kontrak bentuk data.
- Block kecil dan reusable, bukan satu komponen halaman raksasa.
- Pustaka block editorial yang dapat tumbuh sesuai kebutuhan.
- Block glossary dipakai secara kontekstual di dalam konten topik terkait, bukan sebagai konten/entitas editorial mandiri.

**Kelemahan yang tidak boleh diwarisi:**

- Beberapa bagian registry dan props memakai `any` atau tipe yang terlalu longgar.
- Fleksibilitas generik tidak otomatis menyelesaikan kebutuhan domain pelatihan seperti relasi batch, program, dan artikel.
- Taksonomi, teks, warna, dan identitas domain lingkungan tidak relevan untuk disalin ke Adyuta.

### 2.2 Pusattraining

Repositori: [betracom/pusattraining](https://github.com/betracom/pusattraining)

File penting yang diperiksa:

- [Schema konten](https://github.com/betracom/pusattraining/blob/main/src/content.config.ts)
- [Tipe block](https://github.com/betracom/pusattraining/blob/main/src/blocks/types.ts)
- [Registry block](https://github.com/betracom/pusattraining/blob/main/src/blocks/registry.ts)
- [Training detail renderer](https://github.com/betracom/pusattraining/blob/main/src/blocks/training/TrainingDetailRenderer.astro)
- [Contoh konten Ahli K3 Umum](https://github.com/betracom/pusattraining/blob/main/src/content/trainings/ahli-k3-umum.md)
- [Validator konten](https://github.com/betracom/pusattraining/blob/main/src/lib/validate-content.ts)

Pola arsitektur yang ditemukan:

1. Schema Zod memvalidasi koleksi pages, trainings, schedules, dan konten terkait.
2. Tipe block didefinisikan terpisah dan registry digunakan untuk block halaman umum.
3. Halaman detail pelatihan memiliki renderer khusus, bukan dipaksa menggunakan renderer halaman generik.
4. Block detail pelatihan mencakup intro, summary, content section, FAQ, CTA, dan daftar jadwal.
5. Renderer detail dapat membangun navigasi halaman dari block yang tersedia, mengambil jadwal terkait, dan menyediakan CTA yang sesuai.
6. Master pelatihan dipisahkan dari jadwal/batch. Relasi jadwal menggunakan `trainingId` numerik positif yang harus merujuk ke ID master yang ada.
7. Artikel/brosur dapat berelasi ke pelatihan melalui identitas pelatihan.
8. Validator memeriksa keunikan ID/ULID/slug, kategori, relasi training, relasi jadwal, struktur rute jadwal, dan duplikasi rute publik.

**Kekuatan yang diadopsi:**

- Model master pelatihan dan batch jadwal yang terpisah.
- Relasi eksplisit dengan slug/ID, bukan menyalin data program ke setiap jadwal.
- Renderer khusus untuk halaman detail pelatihan.
- Block domain pelatihan yang memang memahami struktur silabus, persyaratan, dan jadwal.
- Validator lintas koleksi untuk mencegah konten yatim dan relasi yang rusak.

**Kelemahan yang tidak boleh diwarisi:**

- Jangan membuat block domain menjadi sistem tertutup yang tidak dapat memakai komponen editorial umum.
- Jangan menyalin struktur, label, atau kebutuhan khusus Pusattraining yang tidak relevan.
- Jangan mengorbankan kontrak tipe yang ketat demi kemudahan menambah block.

## 3. Perbandingan dan keputusan per lapisan

| Lapisan | Acuan yang dipilih | Alasan |
|---|---|---|
| Master data pelatihan | Pusattraining | Memahami program sebagai entitas stabil |
| Master data jadwal/batch | Pusattraining | Setiap batch adalah pelaksanaan konkret dari satu program |
| Relasi jadwal ke pelatihan | Pusattraining | Relasi eksplisit melalui slug/ID |
| Relasi artikel ke pelatihan | Pusattraining | Artikel dapat terkait tanpa menduplikasi data program |
| Renderer detail pelatihan | Pusattraining | Halaman detail memiliki struktur dan perilaku domain khusus |
| Validasi relasi antarkoleksi | Pusattraining | Mencegah jadwal, artikel, atau kategori yatim |
| Schema block | Pola discriminated union Konsultan Lingker, diperkuat | Satu kontrak data per jenis block |
| Registry block | Konsultan Lingker | Pemetaan nama block ke komponen terpusat |
| Renderer halaman generik | Konsultan Lingker | Menampilkan urutan block dari frontmatter |
| Pustaka block editorial | Konsultan Lingker | Reusable untuk halaman, artikel, dan panduan |
| Type safety | Standar Adyuta yang lebih ketat | Hindari `any` dan cast yang tidak perlu |
| SEO/JSON-LD | Gabungan, dengan satu sumber data | Structured data konsisten dengan konten yang ditampilkan |

## 4. Prinsip arsitektur yang wajib dipertahankan

### 4.1 Data dan presentasi terpisah

- Frontmatter menyimpan isi, metadata, relasi, dan urutan block.
- Schema memvalidasi data.
- Registry memilih komponen berdasarkan tipe block.
- Komponen Astro merender props yang diterima.
- CSS mengatur presentasi.
- File route menghubungkan data ke layout/renderer; route tidak menjadi tempat menulis copy halaman.
- Teks yang terlihat pengguna tidak boleh ditanam secara hardcoded di komponen Astro. Label UI bersama berada di konfigurasi UI; isi spesifik halaman berada di frontmatter.
- Fallback komponen tidak boleh menyisipkan klaim, harga, jadwal, atau teks editorial rekaan.

### 4.2 Frontmatter YAML-only: aturan mutlak

Setiap file `.md` di `src/content/**` adalah file data YAML untuk kebutuhan Astro Content Collections, bukan dokumen Markdown.

Format yang diperbolehkan:

```yaml
---
id: 101
slug: contoh-pelatihan
title: Contoh Pelatihan
contentBlocks:
  - component: paragraph
    text: Deskripsi yang bersumber dari data konten.
  - component: list
    items:
      - Materi pertama
      - Materi kedua
---
```

Ketentuan:

1. File harus dimulai dengan delimiter `---`.
2. Seluruh isi di antara delimiter harus berupa YAML yang valid.
3. File harus berakhir tepat pada delimiter penutup `---`.
4. **Tidak boleh ada satu karakter isi pun setelah delimiter penutup.**
5. Tidak boleh ada Markdown: heading `#`, bold/italic, tautan Markdown, daftar Markdown, blockquote, inline code, atau fenced code.
6. Tidak boleh ada HTML atau markup presentasi.
7. Daftar harus memakai sequence YAML (`-`), bukan sintaks daftar Markdown.
8. Konten bertingkat harus dinyatakan sebagai mapping/sequence YAML.
9. Jangan mengubah ekstensi menjadi format lain untuk menghindari aturan ini; ekstensi `.md` tetap dipakai demi kompatibilitas koleksi Astro.
10. Validator wajib menggagalkan build bila aturan dilanggar.

CSV hanya merupakan **daftar mentah/sumber masukan**. CSV bukan hasil pekerjaan editorial dan bukan sumber yang dibaca langsung oleh komponen halaman. Data CSV harus ditelaah, diverifikasi, lalu dikonversi menjadi frontmatter YAML sebelum menjadi konten situs.

Aturan ini sudah dicatat di [AGENTS.md](../AGENTS.md) dan ditegakkan oleh `scripts/check-frontmatter-integrity.mjs`. Setiap perubahan pada sistem konten harus tetap mematuhi aturan tersebut.

### 4.3 Sumber kebenaran tunggal

Satu fakta sebaiknya disimpan pada satu tempat yang tepat:

- Identitas program disimpan di master `trainings`.
- Tanggal, lokasi, status, dan informasi batch disimpan di `schedules`.
- Isi artikel disimpan di `articles`; relasi ke program hanya berupa referensi.
- Label antarmuka umum disimpan di konfigurasi UI.
- Identitas badan hukum dan kontak resmi disimpan di konfigurasi situs.
- JSON-LD diturunkan dari data tersebut.

Jangan menyalin tanggal batch ke master pelatihan, menyalin ulang silabus ke setiap jadwal, atau membuat fakta yang sama memiliki beberapa sumber yang dapat berbeda.

## 5. Model koleksi dan relasi domain

Nama koleksi berikut adalah rancangan domain yang harus dijaga. Penyesuaian nama file/field hanya boleh dilakukan bila konsisten dengan schema dan seluruh pemakainya.

### 5.1 Pages

Berisi halaman editorial seperti beranda, tentang kami, kontak, galeri, dan halaman informasi lain.

- Memiliki metadata halaman dan urutan `blocks`.
- Menggunakan renderer halaman generik.
- Tidak menyimpan detail batch atau mengulang master data program.

### 5.2 Trainings

Berisi master program pelatihan yang stabil.

Contoh informasi yang menjadi milik master pelatihan:

- Nama resmi program dan slug.
- Ringkasan/tujuan pelatihan.
- Kategori.
- Jenis sertifikasi bila terverifikasi.
- Metode penyelenggaraan yang memang tersedia.
- Durasi hanya bila ada sumber yang sah.
- Silabus/kurikulum.
- Persyaratan peserta.
- Kompetensi/hasil belajar.
- Fasilitas atau informasi program yang terverifikasi.
- FAQ khusus program.
- Relasi ke artikel atau dokumen pendukung.

Satu master training dapat memiliki nol, satu, atau banyak jadwal.

### 5.3 Schedules

Berisi satu batch atau pelaksanaan konkret dari sebuah program.

Data yang menjadi milik jadwal antara lain:

- Identitas batch.
- `trainingId` berupa bilangan bulat positif yang merujuk ke `id` master training.
- Tanggal mulai dan selesai.
- Metode.
- Kota dan lokasi.
- Status batch.
- Kuota, harga, tautan pendaftaran, dan catatan hanya bila datanya tersedia dan disetujui.

Jadwal tidak boleh menjadi salinan master training. Jika nama atau ringkasan program diperlukan saat render, ambil dari master training melalui relasi.

### 5.4 Articles

Berisi konten editorial seperti artikel edukasi, berita, atau pembahasan topik. Penjelasan istilah/glossary yang diperlukan pembaca disimpan di dalam konten artikel atau topik yang relevan melalui block/field bertipe glossary, bukan dibuat sebagai entri koleksi glossary tersendiri.

- Artikel boleh memiliki relasi opsional ke satu atau beberapa program sesuai kebutuhan schema.
- Relasi harus menggunakan `relatedTrainingIds`, array ID numerik positif yang tervalidasi terhadap master training.
- Artikel tidak boleh menjadi tempat menyimpan ulang silabus atau fakta jadwal.
- Renderer artikel menggunakan sistem block editorial umum.

### 5.5 Glossary sebagai bagian konten topikal

**Adyuta tidak menggunakan glossary sebagai koleksi konten atau jenis halaman mandiri.** Istilah dan definisinya harus melekat pada konten yang sedang membahas topik tersebut.

Aturannya:

1. Istilah terkait K3 umum dijelaskan pada konten pelatihan atau artikel K3 umum yang relevan.
2. Istilah terkait pesawat angkat/angkut dijelaskan pada konten pelatihan atau artikel topik tersebut.
3. Istilah yang hanya relevan pada satu halaman disimpan di frontmatter halaman itu.
4. Jika satu istilah memang diperlukan pada beberapa topik, setiap topik harus tetap memiliki penjelasan kontekstual yang cukup; jangan membuat halaman glossary terpisah hanya demi menghindari pengulangan kecil.
5. Block `glossary` adalah **block presentasi/struktur di dalam konten**, bukan collection, route, atau jenis halaman tersendiri.
6. Jangan membuat menu, indeks, sitemap, atau URL publik glossary mandiri sebagai bagian dari arsitektur default.
7. Saat memindahkan istilah dari sumber lama, tempatkan istilah pada konten topik yang tepat dan pastikan tidak ada informasi yang hilang sebelum koleksi glossary lama dihapus.

Dengan aturan ini, pembaca menemukan definisi tepat ketika istilah tersebut dibutuhkan, dalam konteks materi yang sedang dibaca.

### 5.6 Categories

Berisi taksonomi kategori program.

- Slug kategori harus unik.
- Training yang menunjuk kategori harus menunjuk kategori yang tersedia dan bukan draft.
- Warna kategori harus berasal dari token/slot warna yang aksesibel, bukan warna acak yang ditulis berulang di tiap komponen.

### 5.6 Relasi utama

```text
Category
   └── Training (category reference)
          ├── Schedule 2027-01 (training reference)
          ├── Schedule 2027-02 (training reference)
          ├── Schedule 2027-03 (training reference)
          └── Article (optional training reference)
```

Validator harus menolak:

- Slug/ID duplikat.
- Training dengan kategori yang tidak ada atau kategori draft.
- Schedule dengan referensi training yang tidak ada atau draft.
- Artikel dengan referensi training yang tidak valid.
- Jadwal yang tidak memiliki master training.
- Rute publik jadwal yang bertabrakan.
- Relasi yang menggunakan field referensi tidak lengkap atau salah format.

## 6. Sistem block: dua lapisan renderer

Arsitektur target memakai **renderer generik untuk halaman editorial** dan **renderer khusus untuk detail pelatihan**. Keduanya menggunakan schema dan komponen block yang dapat berbagi komponen umum.

### 6.1 Schema block

Setiap block memiliki field discriminator, misalnya `component`.

Contoh konseptual:

```yaml
blocks:
  - component: section
    title: Materi pelatihan
    content:
      - component: paragraph
        text: Uraian materi.
      - component: list
        items:
          - Materi A
          - Materi B
  - component: faq
    items:
      - question: Siapa yang dapat mengikuti?
        answer: Persyaratan peserta mengikuti ketentuan program.
```

Contoh tersebut hanya menunjukkan bentuk data; nama field final harus mengikuti schema aktual di repo. Jangan menambahkan tipe block ke konten sebelum schema, tipe TypeScript, registry, renderer, dan pengujian disiapkan bersama.

Gunakan Zod discriminated union agar setiap nilai `component` mempunyai bentuk props yang jelas. Hindari schema longgar yang menerima sembarang object.

### 6.2 Registry generik

Registry menjadi satu peta eksplisit:

```text
component name → Astro component
```

Tanggung jawab registry:

- Menentukan komponen untuk setiap tipe block yang didukung.
- Menjaga daftar tipe yang sah.
- Menolak/menangani tipe tidak dikenal secara aman melalui validasi, bukan diam-diam menampilkan konten kosong.
- Menjaga props sesuai tipe block.
- Tidak menyimpan isi editorial atau nilai presentasi spesifik halaman.

### 6.3 Generic BlockRenderer

Renderer generik:

1. Menerima daftar block tervalidasi.
2. Mempertahankan urutan yang diberikan frontmatter.
3. Mencari komponen dari registry.
4. Meneruskan props sesuai kontrak tipe.
5. Menghasilkan markup yang aksesibel dan konsisten.

Renderer tidak boleh mengandung percabangan domain yang membuatnya mengetahui detail jadwal, status batch, atau aturan sertifikasi.

### 6.4 TrainingDetailRenderer

Halaman detail pelatihan memakai renderer khusus yang memahami domain training.

Tanggung jawab:

- Mengambil master training.
- Menghasilkan navigasi/subnav dari bagian yang benar-benar tersedia.
- Merender bagian detail program dengan komponen training.
- Mengambil jadwal melalui relasi training.
- Menampilkan artikel terkait bila ada.
- Menyediakan CTA yang relevan melalui data/config yang sah.
- Tidak membuat jadwal atau informasi yang tidak ada.
- Menyembunyikan bagian yang tidak memiliki data, bukan menampilkan placeholder palsu.

Renderer khusus ini boleh menggunakan komponen editorial umum seperti FAQ, note, CTA, table, atau document list. Dengan demikian, domain renderer dan block registry bukan dua sistem yang saling bersaing.

## 7. Katalog block yang dituju

Katalog ini adalah arah pengembangan, bukan instruksi untuk membuat seluruh komponen sekaligus. Implementasikan sesuai kebutuhan halaman dan data nyata. Setiap block yang ditambahkan wajib memiliki schema, tipe, registry, komponen, contoh data, dan pengujian.

### 7.1 Block dasar/editorial

- `section`: kelompok konten dengan heading dan isi bertingkat.
- `heading`: subjudul dengan level yang dibatasi schema.
- `paragraph`: paragraf teks.
- `list`: daftar berurutan atau tidak berurutan.
- `note`: catatan dengan varian yang ditentukan.
- `table`: data tabular dengan header dan baris yang tervalidasi.
- `comparison-table`: perbandingan beberapa opsi.
- `document-list`: daftar dokumen/brosur dengan metadata.
- `glossary`: istilah dan definisi yang ditanam di dalam konten topikal terkait; bukan halaman atau koleksi glossary mandiri.

### 7.2 Block pelatihan

- `training-summary`: ringkasan program.
- `training-facts`: fakta program label–nilai.
- `training-content-section`: bagian uraian atau materi.
- `training-syllabus`: silabus/kurikulum bertingkat.
- `training-requirements`: persyaratan peserta.
- `training-outcomes`: kompetensi/hasil belajar.
- `training-benefits`: manfaat yang dapat dibuktikan.
- `training-faq`: pertanyaan khusus program.
- `training-cta`: ajakan konsultasi/pendaftaran.
- `related-training`: program terkait.

### 7.3 Block sertifikasi dan kepatuhan

- `certification-info`: informasi sertifikasi dan penerbit.
- `competency-list`: unit/kelompok kompetensi.
- `legal-basis`: dasar regulasi dengan referensi yang dapat ditelusuri.

Klaim sertifikasi, lisensi, regulasi, atau status lembaga harus didukung sumber yang sah. Komponen hanya menampilkan data; komponen tidak boleh menciptakan klaim.

### 7.4 Block jadwal

- `schedule-list`: daftar batch terkait.
- `schedule-overview`: ringkasan jadwal.
- `schedule-table`: tabel batch.
- `schedule-status`: status batch dengan teks dan indikator, tidak hanya warna.

Jadwal harus mengambil data dari koleksi schedules. Jangan menyalin tanggal atau status jadwal ke frontmatter halaman dan master training.

### 7.5 Block interaksi dan proses

- `faq`: pertanyaan umum.
- `cta`: ajakan bertindak.
- `contact-panel`: kanal kontak.
- `steps`: tahapan.
- `process-timeline`: urutan proses.
- `checklist-card`: daftar periksa.
- `stats-grid`: angka/fakta yang terverifikasi.
- `gallery`: dokumentasi visual.
- `source-links`: referensi sumber.

### 7.6 Prinsip prioritas

Jangan membangun semua block hanya karena ada di repo referensi. Prioritaskan:

1. Block yang benar-benar dipakai oleh halaman yang sedang dikerjakan.
2. Block yang menghindari duplikasi markup pada beberapa halaman.
3. Block yang mewakili struktur informasi yang jelas.
4. Block dengan data yang sudah tersedia dan dapat diverifikasi.

Hindari block yang hanya membungkus satu paragraf tanpa memberi struktur atau perilaku yang bermakna.

## 8. Kontrak implementasi setiap block

Untuk setiap block baru atau perubahan block, periksa seluruh lapisan berikut:

1. **Schema Zod:** definisi nama component dan props wajib/opsional.
2. **TypeScript:** tipe props yang eksplisit; hindari `any`.
3. **Registry:** pemetaan component ke file Astro.
4. **Komponen Astro:** hanya menerima dan merender data; tidak menjadi sumber copy.
5. **Renderer:** memastikan block diproses sesuai urutan dan kontrak.
6. **Contoh frontmatter:** setidaknya satu fixture/contoh data valid.
7. **Validasi negatif:** contoh data invalid harus ditolak.
8. **Aksesibilitas:** heading, landmark, tabel, daftar, tombol, dan gambar semantik.
9. **SEO:** bila relevan, structured data berasal dari data yang sama.
10. **Visual responsif:** desktop, tablet, dan mobile diuji.

Jangan mengubah hanya komponen tanpa memperbarui schema/tipe/registry. Jangan menambahkan nama block ke frontmatter sebelum implementasinya tersedia.

## 9. Validasi dan quality gates

Build produksi harus memeriksa setidaknya:

- Integritas frontmatter YAML-only.
- Schema seluruh koleksi dan block.
- Keunikan ID, ULID, dan slug.
- Relasi kategori–training.
- Relasi training–schedule.
- Relasi training–article.
- Validitas tanggal dan urutan tanggal jadwal.
- Konsistensi status jadwal terhadap tanggal sesuai aturan domain yang disepakati.
- Rute publik yang duplikat atau tujuan internal yang tidak ada.
- Tidak ada placeholder/TODO atau fakta rekaan pada konten terbit.
- Typecheck untuk komponen dan registry.
- Build Astro.
- SEO output, canonical, title/description, breadcrumb, dan JSON-LD.
- Alt text gambar dan pemeriksaan aksesibilitas yang dapat diotomasi.

Validator harus memberi pesan yang menyebut file dan field bermasalah agar koreksi dapat dilakukan langsung. Jangan menurunkan ketatnya validasi hanya agar build menjadi hijau.

## 10. SEO dan structured data

- Schema.org/JSON-LD dibentuk dari data koleksi dan relasi yang telah divalidasi.
- Data Organization/WebSite/WebPage/BreadcrumbList berasal dari konfigurasi situs dan rute.
- Data Course berasal dari master training.
- Data CourseInstance berasal dari schedule yang valid dan dipublikasikan.
- FAQPage hanya dihasilkan jika konten FAQ benar-benar ditampilkan dan memenuhi aturan Google/schema yang berlaku.
- Jangan menghasilkan structured data untuk konten yang tidak terlihat atau tidak benar.
- Hindari dua sumber JSON-LD yang saling menduplikasi atau bertentangan.

## 11. Batasan khusus Adyuta

Keputusan teknis ini harus mengikuti aturan dan keputusan produk Adyuta yang sudah ada:

1. Nama badan hukum menggunakan **PT Adyuta Buana Mandiri**; konfigurasi identitas legal memakai `legalName`, bukan mengganti istilah menjadi `siteName` untuk klaim badan hukum.
2. Hanya menampilkan harga, durasi, kuota, jadwal, sertifikasi, fasilitas, dan klaim yang memiliki sumber.
3. CSV jadwal/program adalah data mentah untuk ditelaah dan dikonversi menjadi frontmatter YAML.
4. Program master dan jadwal batch tetap dua entitas terpisah.
5. Jangan menghidupkan kembali menu atau halaman `/layanan/` yang telah diputuskan untuk dihapus.
6. Jangan menaruh copy editorial di komponen Astro.
7. Jangan mengubah desain atau CSS yang sudah disetujui sebagai efek samping refactor arsitektur.
8. Pertahankan keterbacaan: body 16px; navigasi desktop 14px; navigasi tablet/mobile 12px, kecuali ada keputusan desain baru.
9. Footer dapat bersifat kontekstual/dinamis berdasarkan halaman atau pelatihan, tetapi identitas legal dan sumber klaim harus tetap benar.
10. Semua pekerjaan repository dilakukan langsung ke branch `main` sesuai instruksi pemilik; jangan membuat pull request kecuali diminta secara eksplisit.

## 12. Kondisi saat keputusan ini dicatat

Pada saat keputusan ini ditulis, Adyuta telah memiliki fondasi awal:

- File konten `.md` telah dimigrasikan menjadi YAML-only.
- Koleksi glossary lama (8 entri) masih merupakan warisan struktur sebelumnya dan **bukan pola target**. Entri-entrinya perlu dipindahkan ke konten pelatihan/artikel/topik yang sesuai sebelum koleksi dan route glossary mandiri dihapus. Migrasi harus menjaga seluruh definisi dan memastikan penempatan kontekstualnya benar.
- Pemeriksa `scripts/check-frontmatter-integrity.mjs` telah ditambahkan.
- Schema `contentBlocks` dan komponen `StructuredContent.astro` telah digunakan untuk merender tipe block dasar.

Fondasi tersebut **belum berarti sistem block Adyuta sudah setara dengan dua repositori referensi**. Ini adalah tahap awal yang harus dievaluasi dan dikembangkan secara bertahap.

Sebelum melakukan refactor, periksa implementasi aktual di branch `main`: schema, tipe, semua komponen, seluruh pemakai renderer, dan semua konten yang menggunakannya. Dokumen ini menetapkan arah arsitektur; dokumen ini bukan bukti bahwa semua fitur target sudah diimplementasikan.

## 13. Urutan implementasi yang disarankan

1. Audit struktur block Adyuta saat ini: schema, tipe, renderer, registry (jika ada), komponen, dan seluruh pemakai.
2. Buat peta kesenjangan antara implementasi saat ini dan arsitektur target pada dokumen ini.
3. Rapikan kontrak block dengan discriminated union dan tipe TypeScript yang ketat.
4. Bentuk registry generik dan renderer halaman generik tanpa merusak output halaman yang ada.
5. Rancang renderer detail pelatihan khusus yang mengambil master training dan jadwal dari relasi.
6. Tambahkan validator relasi antarkoleksi.
7. Tambahkan block berdasarkan kebutuhan nyata, satu kelompok pada satu waktu.
8. Pastikan JSON-LD diturunkan dari sumber data yang sama.
9. Jalankan validator, typecheck, build, dan pemeriksaan tampilan pada semua rute terdampak.
10. Migrasikan glossary lama ke frontmatter konten topikal yang tepat; setelah seluruh istilah terakomodasi dan route/tautan terkait diperiksa, hapus koleksi serta route glossary mandiri.
11. Commit langsung ke `main` dan verifikasi workflow GitHub Actions sebelum menyatakan pekerjaan selesai.

**Jangan melakukan refactor besar sekaligus tanpa audit dan peta dependensi.** Perubahan harus bertahap, dapat diuji, dan tidak menghapus konten atau merusak CSS/route yang sudah berjalan.

## 14. Kriteria keputusan dianggap terlaksana

Arsitektur ini baru dianggap terimplementasi apabila:

- File konten tetap 100% YAML dan validator menolak isi non-YAML.
- Schema block menjadi kontrak yang eksplisit.
- Registry dan renderer generik berjalan untuk halaman editorial.
- Detail pelatihan menggunakan renderer domain yang sesuai.
- Jadwal mengambil data melalui relasi master training.
- Validator mendeteksi relasi yang rusak dan data duplikat.
- Komponen tidak menyimpan copy editorial hardcoded.
- Structured data konsisten dengan konten yang benar-benar dirender.
- Build dan pemeriksaan rute/SEO lulus.
- Tampilan dan CSS halaman yang sudah ada tidak mengalami regresi.

---

## 15. Referensi

### Repositori pembanding

- [Konsultan Lingker](https://github.com/pramateklingker/konsultan-lingker)
- [Pusattraining](https://github.com/betracom/pusattraining)

### File referensi utama

- [Konsultan Lingker — content.config.ts](https://github.com/pramateklingker/konsultan-lingker/blob/main/src/content.config.ts)
- [Konsultan Lingker — blocks registry](https://github.com/pramateklingker/konsultan-lingker/blob/main/src/components/blocks.ts)
- [Konsultan Lingker — BlockRenderer](https://github.com/pramateklingker/konsultan-lingker/blob/main/src/components/blocks/BlockRenderer.astro)
- [Pusattraining — content.config.ts](https://github.com/betracom/pusattraining/blob/main/src/content.config.ts)
- [Pusattraining — block types](https://github.com/betracom/pusattraining/blob/main/src/blocks/types.ts)
- [Pusattraining — training detail renderer](https://github.com/betracom/pusattraining/blob/main/src/blocks/training/TrainingDetailRenderer.astro)
- [Pusattraining — content validator](https://github.com/betracom/pusattraining/blob/main/src/lib/validate-content.ts)

### Dokumen internal Adyuta

- [AGENTS.md](../AGENTS.md)
- [Tanggapan & Rencana Awal — Situs Adyuta](./TANGGAPAN-RENCANA-SITUS-ADYUTA.md)

---

**Keputusan akhir:** Pusattraining adalah fondasi domain pelatihan Adyuta; Konsultan Lingker adalah acuan sistem block generik. Adyuta menggabungkan keduanya dengan type safety yang lebih kuat dan aturan frontmatter YAML-only yang tidak dapat ditawar.


## 16. Validator editorial untuk paragraf pembuka pelatihan

Setiap berkas master pelatihan di \`src/content/trainings/*.md\` wajib memiliki paragraf pembuka yang konsisten dan langsung mendefinisikan program. Validator berjalan pada setiap \`npm run build\`; pelanggaran menggagalkan build.

### Kontrak yang divalidasi

1. Field frontmatter \`title\` wajib tersedia sebagai string dan menjadi judul resmi program.
2. \`contentBlocks\` wajib memiliki setidaknya satu block \`type: paragraph\`. Validator mengambil block paragraf pertama, bukan paragraf setelah heading atau paragraf pilihan editor.
3. Kalimat pembuka paragraf pertama wajib dimulai dengan judul yang sama persis dengan field \`title\`, kemudian kata \`adalah\`. Pola wajib: \`<title> adalah <definisi program>.\`
4. Setelah frasa tersebut harus ada uraian substantif minimal 30 karakter. Pengulangan judul, frasa kosong, atau pembuka yang hanya menyebut nama program tidak memenuhi syarat.
5. Judul tidak boleh digandakan atau diparafrasekan pada posisi pembuka. Contoh salah: \`Pelatihan Pelatihan Ahli K3 Kimia adalah ...\`; contoh benar: \`Pelatihan Ahli K3 Kimia adalah ...\`.
6. Validasi berlaku untuk seluruh berkas master pelatihan, termasuk draft, agar kesalahan terdeteksi sebelum konten diterbitkan.
7. Validator hanya memeriksa struktur dan pola pembuka. Ketepatan substansi definisi, dasar hukum, kurikulum, klaim sertifikasi, biaya, dan durasi tetap memerlukan verifikasi editorial/sumber; validator tidak boleh menganggap hal-hal tersebut benar hanya karena kalimat lolos pola.

Contoh frontmatter:

\`\`\`yaml
---
title: "Pelatihan Ahli K3 Listrik"
contentBlocks:
  - type: paragraph
    text: "Pelatihan Ahli K3 Listrik adalah program pembinaan untuk membekali peserta dengan pemahaman dan kemampuan pengawasan keselamatan pada pekerjaan serta instalasi kelistrikan sesuai ruang lingkup program."
---
\`\`\`

Implementasi: \`scripts/check-training-intros.mjs\`. Script dipanggil oleh perintah \`build\` setelah pemeriksaan YAML-only dan sebelum pemeriksaan tanggal, typecheck, serta proses build Astro.

## 17. Arsitektur JSON-LD hasil penggabungan Lingker dan Pusattraining

Adyuta menggabungkan dua kekuatan repositori referensi:

- **Konsultan Lingker:** satu graph terhubung, generator reusable, identitas Organization/WebSite/WebPage yang konsisten, breadcrumb, entitas utama halaman, dan hubungan istilah.
- **Pusattraining:** pemodelan domain pelatihan melalui Course dan CourseInstance, relasi master program dengan batch, serta FAQ yang diturunkan dari konten yang benar-benar ditampilkan.

Implementasi Adyuta menggunakan kontrak TypeScript eksplisit dan tidak menyalin nilai contoh atau default rekaan dari repositori referensi.

### 17.1 Identitas graph global

Setiap halaman yang menggunakan SiteLayout harus memiliki node berikut:

- Organization dengan `@id` stabil `/#organization`, `name` dan `legalName` menggunakan `PT Adyuta Buana Mandiri`.
- WebSite dengan `@id` stabil `/#website`, terhubung ke Organization melalui `publisher`.
- WebPage atau tipe turunannya, memiliki URL canonical, bahasa `id-ID`, hubungan `isPartOf` ke WebSite dan `about` ke Organization.
- BreadcrumbList hanya ketika breadcrumb halaman tersedia.

Semua referensi node memakai `@id`, bukan menyalin objek organisasi lengkap berulang kali.

### 17.2 Pemetaan schema berdasarkan halaman

| Jenis halaman | Entitas utama / schema |
|---|---|
| Beranda | Organization, WebSite, WebPage |
| Katalog program | CollectionPage dan ItemList |
| Kategori program | CollectionPage dan ItemList |
| Detail program | Course |
| Detail jadwal | CourseInstance dan Course |
| Artikel | Article |
| Panduan | Article atau tipe yang sesuai dengan konten |
| FAQ | FAQPage hanya bila pertanyaan dan jawaban terlihat pada halaman |

### 17.3 Hubungan Course dan CourseInstance

Master pelatihan adalah satu Course. Setiap batch jadwal adalah CourseInstance yang memiliki identitas tersendiri dan URL halaman jadwal yang unik.

- Course berasal dari data master pelatihan/frontmatter.
- CourseInstance berasal dari data jadwal yang sudah lolos validasi relasi.
- Course menghubungkan batch melalui `hasCourseInstance`.
- Setiap CourseInstance menghubungkan kembali ke Course melalui `about`.
- Tanggal mulai dan selesai harus berasal dari sumber jadwal, bukan dihitung atau ditebak.
- `courseMode`, lokasi, instruktur, harga, kuota, dan properti opsional lainnya hanya boleh dimasukkan jika sumber datanya benar-benar tersedia.
- Jangan mengisi properti dengan placeholder atau default hanya untuk menghilangkan peringatan validator.

CourseInstance merupakan turunan Event dalam Schema.org. Namun, Adyuta **tidak otomatis menambahkan node Event terpisah** atau mengklaim kelayakan Google Event rich result. Data jadwal saat ini belum menyediakan nama venue dan alamat rinci yang diperlukan Google untuk pengalaman Event. Ketika data venue yang valid tersedia dan halaman jadwal memenuhi pedoman Google, dukungan Event dapat ditambahkan secara terukur.

### 17.4 FAQ dan istilah kontekstual

- FAQPage dibuat hanya dari FAQ yang ditampilkan pada halaman.
- DefinedTerm yang dipakai di suatu halaman menggunakan fragment lokal halaman tersebut, misalnya `/pelatihan/nama-program/#term-istilah`.
- Relasi `mentions` menunjuk ke node DefinedTerm pada graph halaman yang sama.
- Generator tidak boleh membentuk URL glossary mandiri atau DefinedTermSet yang mengandaikan adanya route glossary.
- Definisi istilah tetap harus berasal dari konten topikal yang relevan. Migrasi koleksi glossary lama tetap mengikuti rencana migrasi pada bagian 5.5 dan tidak dianggap selesai hanya karena JSON-LD sudah page-local.

### 17.5 Implementasi

- `src/lib/structured-data.ts`: generator Organization, WebSite, WebPage, BreadcrumbList, DefinedTerm, Course, CourseInstance, FAQPage, dan ItemList.
- `src/pages/index.astro`: memakai graph bersama, bukan membentuk graph homepage secara terpisah.
- `src/pages/pelatihan/[slug].astro`: Course dan seluruh CourseInstance terkait.
- `src/pages/jadwal/[year]/[month]/[day]/[slug]/index.astro`: Course dan CourseInstance spesifik untuk halaman jadwal.
- Halaman katalog dan kategori menggunakan CollectionPage dan ItemList.
- Article dan guide tetap memasukkan entitas Article ke graph bersama.

### 17.6 Validator hasil build

`scripts/check-jsonld-graph.mjs` dijalankan setelah `astro build` dan pemeriksaan SEO output. Validator memeriksa:

1. Setiap halaman HTML memiliki tepat satu script JSON-LD yang valid.
2. Setiap graph memiliki tepat satu Organization, WebSite, dan WebPage.
3. Tidak ada `@id` ganda dalam graph halaman.
4. Referensi `@id` lokal harus memiliki node tujuan.
5. Halaman detail pelatihan memiliki tepat satu Course.
6. Halaman detail jadwal memiliki tepat satu Course dan satu CourseInstance.
7. Relasi Course.hasCourseInstance dan CourseInstance.about harus saling menunjuk ke node yang benar.
8. Course memiliki nama, deskripsi, URL, dan provider.
9. CourseInstance memiliki nama, URL, tanggal ISO yang valid, dan rentang tanggal yang benar.
10. Halaman artikel memiliki tepat satu Article.
11. FAQPage, bila ada, harus memiliki setidaknya satu pertanyaan.

Validator berjalan dalam perintah `npm run build`. Build harus gagal jika graph rusak; jangan melonggarkan pemeriksaan untuk membuat build tampak hijau.

### 17.7 Referensi standar

- Schema.org Course: https://schema.org/Course
- Schema.org CourseInstance: https://schema.org/CourseInstance
- Google Search Central — Course structured data: https://developers.google.com/search/docs/appearance/structured-data/course
- Google Search Central — Event structured data: https://developers.google.com/search/docs/appearance/structured-data/event

---

## 10. Status implementasi pada 9 Desember 2026

Bagian ini mencatat implementasi yang sudah masuk ke branch `main`, bukan sekadar rancangan.

### 10.1 Sistem block editorial

- Kontrak schema block berada di `src/content/schemas/content-blocks.ts`.
- Registry berada di `src/components/blocks.ts`.
- Dispatcher Astro berada di `src/components/blocks/BlockRenderer.astro`.
- `src/components/shared/StructuredContent.astro` menjadi renderer koleksi block.
- Terdapat 15 jenis block yang telah memiliki schema, registry, dan renderer: `heading`, `paragraph`, `list`, `table`, `code`, `cta`, `note`, `quote`, `steps`, `checklist`, `glossary`, `timeline`, `sourceLinks`, `documentList`, dan `statistics`.
- Validasi cakupan ketiganya dijalankan melalui `scripts/check-content-blocks.mjs`.
- Jenis block baru harus ditambahkan serentak pada schema, registry, renderer, dan pengujian. Jangan menambahkan block hanya pada YAML.

### 10.2 Master pelatihan dan jadwal

- Koleksi master pelatihan berisi 28 program: 22 program K3 yang telah memiliki konten editorial dan 6 master PAA yang masih berstatus draft/review.
- Enam master PAA tidak dipublikasikan sebagai halaman editorial sampai kontennya selesai diverifikasi.
- Sebanyak 336 jadwal dari dua CSV sumber telah dikonversi menjadi file YAML individual di `src/content/schedule-items/`.
- Koleksi `schedules` didefinisikan di `src/content.config.ts`.
- Setiap jadwal mempunyai identitas sendiri dan relasi numerik `trainingId` ke master pelatihan.
- `src/lib/training-catalog.ts` membaca Astro Content Collections. File CSV di `docs/` hanya dipertahankan sebagai arsip bahan mentah dan tidak lagi digunakan untuk membangun katalog atau halaman jadwal.
- Field `scheduleSlug` digunakan untuk segmen URL detail jadwal. Slug entry Content Collection tetap berasal dari nama file sehingga tidak terjadi duplikasi slug antarbanyak jadwal.

### 10.3 Relasi konten

- Jadwal mengacu ke master melalui `trainingId` numerik positif.
- Artikel dan panduan mengacu ke pelatihan melalui `relatedTrainingIds`, bukan slug.
- Halaman detail pelatihan, detail jadwal, artikel, panduan, dan footer mengambil relasi berdasarkan ID master yang sama.
- `scripts/check-content-relations.mjs` memeriksa keberadaan master untuk setiap jadwal dan seluruh relasi numerik pada training, artikel, serta panduan.
- Field slug-array lama `relatedPrograms` sudah dihentikan: schema tidak lagi memuat field tersebut dan validator menolak bila field itu muncul kembali.
- Relasi antarmaster pelatihan juga menggunakan `relatedTrainingIds`; jangan menambahkan relasi slug atau nama program bebas.

### 10.4 Tampilan halaman pelatihan

- Halaman detail pelatihan menggunakan ID master untuk menemukan konten editorial.
- Renderer aktual berada di `src/components/shared/TrainingDetailRenderer.astro`; `src/pages/pelatihan/[slug].astro` bertugas mengambil data, relasi, metadata, dan meneruskan props ke renderer.
- Bagian `learningScope` sekarang ditampilkan sebagai materi dan ruang lingkup pembelajaran; sebelumnya data ini sudah ada di frontmatter tetapi tidak ditampilkan pada halaman.
- Status konten editorial mempertimbangkan blok, sasaran peserta, hasil pembelajaran, ruang lingkup, persyaratan, dan FAQ. Halaman tidak dianggap kosong hanya karena `contentBlocks` tidak menjadi satu-satunya sumber informasi.

### 10.5 Pemeriksaan build

Pada commit migrasi jadwal dan relasi, GitHub Actions menjalankan:

- 34 pengujian lulus.
- 379 file konten lolos pemeriksaan YAML-only.
- 379 ID numerik dan 379 ULID dinyatakan unik.
- 28 master pelatihan lolos pemeriksaan paragraf pembuka.
- 15 jenis block lolos pemeriksaan schema, registry, dan renderer.
- 28 master pelatihan dan 336 jadwal lolos pemeriksaan relasi.
- 471 halaman HTML berhasil dibangun.
- 18.188 referensi internal lolos pemeriksaan.
- 471 halaman lolos pemeriksaan SEO, JSON-LD, dan satu H1 per halaman.
- 942 gambar lolos pemeriksaan atribut alt.
- 930 gambar sosial lokal tersedia dengan fallback WebP dan SVG.

Perubahan berikutnya tetap harus menjalankan seluruh perintah validasi yang tercantum di `AGENTS.md`. Status lulus ini berlaku untuk commit yang diperiksa; setiap perubahan sesudahnya harus diuji ulang.
