# Tanggapan & Rencana Awal — Situs Adyuta (repo `adyutainfo`)

Status: **catatan tanggapan, belum disetujui.** Dokumen ini menampung hasil pemeriksaan
tiga sumber (`../konsultan-lingker`, `../pusattraining/pusattraining`, dan situs lama
`https://adyutabuanamandiri.com/`) sekaligus pendapat teknis saya dan pilihan arah yang
perlu Anda putuskan. Setelah arah dipilih, isinya dipadatkan menjadi design doc di
`docs/superpowers/specs/`, lalu rencana kerja di `docs/superpowers/plans/`.

Tanggal: 2026-12-09

---

## 1. Permintaan yang saya tangkap

1. **Struktur meniru `../konsultan-lingker`** — yaitu arsitektur Astro yang seluruh isinya
   berasal dari frontmatter Markdown, dirender oleh registry blok, dengan gerbang validasi
   build berlapis.
2. **Visual ditingkatkan** — hasilnya harus terasa lebih menarik dan lebih modern daripada
   situs lama (WordPress/Cosmobit) maupun kedua repo acuan.
3. **Isi berbeda: domain training**, seperti `../pusattraining/pusattraining` — program
   pelatihan, kategori, jadwal/batch, brosur, bukan hierarki pilar layanan lingkungan.
4. **Merek: PT Adyuta Buana Mandiri** (final), deskriptor "Professional HSE Training &
   Consulting", Cilegon, Banten.
5. **WhatsApp baru: `+62 813-8201-173`** (`wa.me/628138201173`) dan email **`adyutainfo@gmail.com`**.

---

## 2. Apa yang ada di `../konsultan-lingker` (yang layak ditiru)

Poin kuatnya bukan tampilan, melainkan **disiplin pemisahan data dan theme** plus gerbang
build. Ini yang saya sarankan dibawa:

| Aspek | Isi di konsultan-lingker | Nilai untuk Adyuta |
| --- | --- | --- |
| Konten | `src/content/{pages,services,articles,guides}/*.md`, semua teks di frontmatter | Semua teks terlihat & meta SEO bisa diaudit mesin |
| Skema | `src/content.config.ts` + `z.discriminatedUnion('component', …)` | Satu sumber kebenaran bentuk data |
| Blok | `src/components/blocks.ts` (registry) + `BlockRenderer.astro` | Halaman baru = susun blok, bukan bikin file .astro |
| Halaman | File `.astro` minimal: `getEntry` → `BlockRenderer` | Tidak ada teks di kode |
| Label UI | `src/config/ui.ts`, identitas `src/config/site.ts` | Ganti teks tanpa menyentuh komponen |
| JSON-LD | `src/utils/schema.ts` + `BaseLayout.astro` (Organization, WebSite, WebPage, BreadcrumbList, Service/Article) | SEO rapi sejak awal |
| Gerbang build | `check-frontmatter-integrity`, `check-content-dates`, `check-service-hierarchy`, typecheck, `astro build`, `check-internal-links`, `check-seo-output`, `check-image-alt`, `check-article-content-output`, `check-published-content` | Build gagal kalau konten/SEO rusak — ini yang paling berharga |
| Aset | `generate-illustrations.mjs`, `generate-social-images.mjs`, `svg-to-raster.mjs`, `generate-ulid.mjs` | Ilustrasi & OG image otomatis, tanpa aset pihak lain |
| Disiplin tanggal | `pubDate`/`updatedDate` unik global + hook pre-commit | Riwayat konten jujur, tidak "memalsukan" tanggal baru |
| Deploy | `vercel.json` + redirect 301 untuk slug lama | Wajib untuk migrasi dari WordPress |

**Yang tidak saya bawa** dari konsultan-lingker: palet emerald/amber/zinc, taksonomi tujuh
pilar layanan lingkungan, identitas Pramatek, dan `docs/PRD-MIGRASI-WEBSITE.md`-nya.
Itu milik domain lain dan akan membuat situs ini terasa "Pramatek kedua".

---

## 3. Apa yang ada di `../pusattraining/pusattraining` (model isi training)

Repo ini sudah punya bentuk data training yang matang dan relevan langsung:

- Koleksi `trainings` (program stabil) + `schedules` (batch konkret) + `pages` + `articles`
  + `services`, dengan relasi `trainingSlug`.
- Pemisahan tegas **artikel editorial vs brosur promosi** (`docs/ARTICLE-AND-BROCHURE-CONTENT-CONTRACT.md`);
  brosur tidak menduplikasi fakta jadwal, cukup menunjuk `trainingSlug`.
- Blok domain: `HeroTraining`, `TrainingCatalog`, `TrainingCategoryPage`, `TrainingSummary`,
  `TrainingSyllabus`, `TrainingRequirementList`, `TrainingScheduleList`, `ScheduleCard`,
  `ScheduleCalendar`, `ScheduleFilter`, `ScheduleTable`, `ScheduleStatus`.
- `src/data/category-colors.json`: setiap kategori punya **slot warna aksesibel**
  (`bg`, `textOnBg`, `bgSoft`, `textOnSoft`, `border`, `focusRing`) — ide bagus yang saya
  sarankan diadopsi (lihat §6).
- Generator redirect `.htaccess`, generator frontmatter jadwal, validator konten
  (`src/lib/validate-content.ts`), dan aturan hero yang menuntut nama pelatihan lengkap.

**Yang tidak saya bawa** dari pusattraining: palet slate+amber (terlalu dekat dengan nuansa
"portal training generik"), halaman kosong dengan empty state permanen sebagai hasil akhir,
dan tumpukan dokumen audit legacy yang tidak relevan untuk repo baru. Aturan mutunya
(validasi konten, kontrak frontmatter, redirect) tetap diadopsi.

---

## 4. Situs lama `adyutabuanamandiri.com` — inventaris

WordPress 7.x, tema Cosmobit/anak tema Chitvi, warna primer `#f78828`, logo 159×38 px
(terlihat kecil dan pecah di layar retina), `wp-sitemap.xml` mengembalikan 404, dan halaman
memuat jQuery + Owl Carousel + Font Awesome + plugin galeri + tombol WhatsApp mengambang.

**Struktur navigasi lama:**

```text
Home
About Us        → Tentang Kami, Mitra Perusahaan
Training        → Sertifikasi, Non Sertifikasi, Lain-Lain  (kategori WordPress)
Gallery         → Dokumentasi, Brosur Pelatihan, Sarana & Prasarana
Cek Sertifikat
Contact Us
COMPANY PROFILE → tautan eksternal fliphtml5
```

**Isi program yang terlihat** (kategori Sertifikasi): operator forklift, rigger, operator
alat berat, hoist crane, mobile crane, conveyor, perpanjangan & mutasi lisensi (SIO), Ahli K3
Umum (Kemnaker & BNSP), TKBT II, petugas P3K, penanggulangan kebakaran, operator boiler,
operator pesawat angkat & angkut BNSP. Non sertifikasi: leadership, presentation &
communication, warehouse management, bahasa Inggris dasar. Lain-lain: pra purnabakti,
outbound/EO.

**Temuan penting untuk migrasi:** di situs lama, *program pelatihan adalah post WordPress*,
bukan halaman. Jadi migrasi harus memetakan **post → `trainings`**, **kategori → `categories`**,
bukan post → artikel. Klaim angka di beranda (100+ klien, 500+ proyek, 2500+ peserta) dan
status PJK3 perlu konfirmasi ulang sebelum dipakai di versi baru.

**Kontak yang dipakai (final, dari Anda):**

| Kanal | Nilai |
| --- | --- |
| WhatsApp | `+62 813-8201-173` → `wa.me/628138201173` |
| Email | `adyutainfo@gmail.com` |
| Alamat | Griya Sambirata Permai 2 No 3, Cibeber, Cilegon, Banten |
| Jam kerja | Senin–Jumat 08.00–17.00 WIB |

Nomor lama `(0254) 7879220` dan `081336381010` serta email `info@adyutabuanamandiri.com`
**diganti seluruhnya** dan tidak boleh muncul di halaman, footer, JSON-LD, maupun tombol CTA.
Karena itu `src/config/site.ts` menjadi satu-satunya tempat nomor kontak ditulis, dan
`check-published-content` menolak kemunculan nomor lama di konten terbit.

---

## 5. Tanggapan saya (ringkas dan terus terang)

1. **Meniru struktur konsultan-lingker adalah keputusan yang tepat**, tetapi yang ditiru
   sebaiknya *lapisan disiplinnya* (frontmatter, registry blok, config, gerbang build), bukan
   lapisan visualnya. Kalau visual ikut ditiru, hasilnya akan terlihat seperti situs
   lingkungan dengan logo lain — justru itu masalah yang ingin dihindari.
2. **Jangan membuat satu sistem besar sekaligus.** Model `trainings` + `schedules` saja sudah
   cukup untuk fase pertama; brosur, artikel, galeri, dan cek sertifikat menyusul. Gerbang
   build yang terlalu banyak di awal memperlambat tanpa menambah mutu.
3. **Perbedaan terbesar dengan kedua repo acuan harus ada di tiga hal**: kualitas visual
   (tipografi, warna, foto, ritme halaman), kualitas informasi jadwal (batch nyata, status,
   filter), dan kejelasan jalur konversi (WhatsApp sebagai CTA utama).
4. **Warna merek sebaiknya dilanjutkan, bukan diganti.** Jingga `#f78828` sudah menjadi
   identitas situs lama. Saya sarankan mempertahankannya sebagai aksen di atas fondasi
   biru-tinta gelap, lalu memperbaiki kontras dan pemakaiannya — bukan memulai dari palet
   baru yang memutus kontinuitas.
5. **Nomor WhatsApp baru berarti situs lama dan semua materi cetak tidak sinkron.** Ini harus
   jadi satu baris keputusan di `src/config/site.ts` dan satu catatan di dokumen migrasi.
6. **Build harus tetap bisa lulus tanpa data yang belum ada.** Jangan pernah mengarang
   jadwal, harga, durasi, atau sertifikasi agar halaman "terisi". Prinsip ini sudah tertulis
   di pusattraining dan wajib dibawa.
7. **Repo `adyutainfo` saat ini adalah repo profil GitHub** (README-nya tampil di halaman
   profil `github.com/adyutainfo`). Kalau repo ini dijadikan situs, README profil itu hilang.
   Perlu keputusan eksplisit (lihat §9).

---

## 6. Rancangan yang saya usulkan

### 6.1 Fondasi teknis

- Astro 7 + Tailwind CSS v4 (`@tailwindcss/vite`), TypeScript, `sharp` untuk rasterisasi.
- Font mandiri lewat `@fontsource-variable` (tanpa Google Fonts runtime).
- Struktur direktori mengikuti konsultan-lingker, ditambah folder domain training:

```text
src/
├── components/
│   ├── blocks/            # dispatcher + satu komponen per blok
│   ├── shared/            # elemen lintas halaman (Button, Badge, Breadcrumb, …)
│   ├── training/          # memahami entitas program
│   ├── schedule/          # memahami batch & tanggal
│   └── seo/               # JsonLd
├── config/site.ts         # identitas, kontak, domain
├── config/ui.ts           # seluruh label UI
├── content/{pages,trainings,schedules,categories,articles}/
├── layouts/{BaseLayout,TrainingLayout,ScheduleLayout,ArticleLayout}.astro
├── pages/                 # rute minimal
├── styles/{global,tokens,components}.css
└── utils/{schema,trainings,schedules,format}.ts
scripts/                   # generator + gerbang validasi
docs/                      # PRD, kontrak frontmatter, design system, spec/plan
```

### 6.2 Model data (fase 1)

| Koleksi | Isi | Relasi |
| --- | --- | --- |
| `pages` | beranda, tentang, kontak, galeri, cek sertifikat, 404 | blok bebas |
| `categories` | Sertifikasi, Non Sertifikasi, Lain-Lain (+ kategori baru) | `order`, warna kategori |
| `trainings` | program stabil: judul resmi, ringkasan, kategori, sertifikasi, durasi, metode, silabus, persyaratan, gambar | `categorySlug` |
| `schedules` | batch: tanggal mulai/selesai, metode, lokasi, status, kuota, tautan daftar | `trainingSlug` |
| `articles` | editorial/berita (opsional, menyusul) | `relatedTraining` opsional |

Aturan yang diadopsi dari kedua repo: `id` unik, `ulid` unik lintas koleksi,
`pubDate`/`updatedDate` unik global dan `updatedDate > pubDate`, `draft` disaring dari build,
`image` wajib berpasangan `imageAlt` (atau `alt`), `relatedType`+`relatedId` berpasangan,
tanpa placeholder di konten terbit.

### 6.3 Rute

```text
/                                   beranda
/tentang-kami/                      profil, legalitas, mitra
/pelatihan/                         katalog + filter kategori/metode
/pelatihan/<slug>/                  detail program (ringkasan, silabus, syarat, jadwal)
/kategori/<slug>/                   halaman kategori
/jadwal/                            indeks batch, filter bulan/kategori
/jadwal/<yyyy-mm>/                  batch per bulan
/galeri/dokumentasi|brosur|sarana-prasarana/
/artikel/ + /artikel/<slug>/        (menyusul)
/cek-sertifikat/                    form + status hasil
/kontak/
```

Setiap slug lama WordPress wajib punya entri 301 (`vercel.json` dan/atau `.htaccess`),
terutama `/about-company/`, `/mitra-perusahaan/`, `/category/*`,
`/contact-us/`, `/dokumen*/`, dan seluruh URL post program pelatihan.

### 6.4 Blok (mulai kecil, tumbuh sesuai kebutuhan)

`page-header`, `home-hero`, `training-list` (grid + filter), `category-grid`,
`training-facts`, `training-syllabus`, `training-requirements`, `training-schedule-list`,
`schedule-table`, `schedule-status`, `gallery`, `stats`, `testimonial`, `partner-logos`,
`faq`, `note`, `cta`, `contact-panel`, `certificate-check`, `article-list`, `not-found`.

### 6.5 Gerbang build (fase 1)

```text
npm run build =
  check-frontmatter-integrity
  + check-content-dates
  + check-training-relations      (kategori ada, trainingSlug valid, tidak ada batch yatim)
  + check-schedule-integrity      (tanggal valid, mulai <= selesai, status konsisten)
  + typecheck (astro sync + tsc --noEmit)
  + astro build
  + check-internal-links
  + check-seo-output              (title, description, canonical, JSON-LD, satu H1)
  + check-image-alt
  + check-published-content       (tanpa placeholder/TODO)
```

Ditambah hook pre-commit untuk `updatedDate`, generator ULID, generator ilustrasi, dan
generator OG image. Semua wajib lulus sebelum pekerjaan dianggap selesai.

---

## 7. Arah visual: "safety editorial", bukan template training generik

Tiga kata pegangan: **tegas, lapang, terpercaya.** Referensi rasa: laporan keselamatan
industri dan katalog pelatihan kelas atas — bukan brosur diskon.

**Token warna (usulan, diturunkan dari jingga merek yang sudah ada):**

```text
ink-950   #0b1220   fondasi gelap (header, hero, footer)
ink-800   #1c2537
slate-600 #475569   teks sekunder
surface   #ffffff / #f6f7f9
brand-500 #f78828   aksen utama (dari situs lama)
brand-600 #d96c12   hover/press
brand-50  #fff4e8   latar lembut badge & highlight
signal-600#0f766e   status "tersedia/buka" (teal, bukan emerald)
danger-600#be123c   status "ditutup/penuh"
```

Kontras teks diuji minimal 4.5:1; `#f78828` hanya untuk aksen besar/ikon, teks di atasnya
memakai `ink-950`, bukan putih.

**Tipografi:** display grotesk rapat (`Archivo Variable` atau `Sora`) untuk judul, body
netral humanis (`Public Sans` atau `Plus Jakarta Sans`). Skala heading kontras tinggi,
label mikro huruf kapital dengan tracking lebar — ini yang membuat halaman terasa "dirancang"
dan bukan hasil tema.

**Sketsa beranda (teks):**

```text
┌──────────────────────────────────────────────────────────────┐
│ topbar gelap: email · jam kerja · sosial                     │
│ nav: logo  Pelatihan  Jadwal  Galeri  Cek Sertifikat  [WA]   │
├──────────────────────────────────────────────────────────────┤
│ HERO  panel ink + pola garis diagonal tipis                  │
│  "Pelatihan K3 bersertifikasi Kemnaker & BNSP"               │
│  subjudul 2 baris · [Lihat jadwal] [Konsultasi via WA]       │
│  kanan: foto pelatihan, kartu melayang "Batch terdekat"      │
│  strip fakta: 100+ klien · 500+ proyek · 2500+ peserta       │
├──────────────────────────────────────────────────────────────┤
│ KATEGORI  3 kartu besar, tiap kartu punya aksen warnanya     │
│ SERTIFIKASI (12)   NON SERTIFIKASI (6)   LAIN-LAIN (3)       │
├──────────────────────────────────────────────────────────────┤
│ JADWAL TERDEKAT  tabel ringkas: program · tanggal · kota ·   │
│ status pil · [Daftar]        + tautan "semua jadwal"         │
├──────────────────────────────────────────────────────────────┤
│ PROGRAM UNGGULAN  grid kartu: gambar, badge sertifikasi,     │
│ durasi, metode, jumlah batch tersedia                        │
├──────────────────────────────────────────────────────────────┤
│ MENGAPA ADYUTA  tiga kolom: instruktur tersertifikasi,       │
│ sarana praktik, pendampingan pasca-pelatihan                 │
├──────────────────────────────────────────────────────────────┤
│ MITRA  logo monokrom, berwarna saat hover                    │
│ DOKUMENTASI  potongan galeri 3:2 + tautan                    │
│ CTA  panel jingga: "Butuh pelatihan in-house?" [WhatsApp]    │
└──────────────────────────────────────────────────────────────┘
```

**Peningkatan yang saya usulkan secara spesifik:**

1. **Hero asimetris** dengan pola garis diagonal (SVG, bukan gambar) + satu foto nyata;
   kartu "batch terdekat" melayang — informasi paling dicari langsung terlihat.
2. **Kartu kategori berwarna aksesibel**, memakai pola slot `category-colors` dari
   pusattraining, diturunkan dari satu hue per kategori agar konsisten.
3. **Jadwal sebagai warga kelas satu**: filter bulan/kategori/metode lewat query URL yang
   bisa dibagikan, pil status (Buka / Segera / Penuh / Selesai), kartu & tabel.
4. **Detail program ber-subnav lengket** (Ringkasan · Silabus · Persyaratan · Jadwal · FAQ)
   dan fakta program dalam grid label–nilai, bukan paragraf panjang.
5. **Galeri** masonry ringan dengan lightbox native `<dialog>`; brosur ditampilkan sebagai
   kartu dokumen, bukan gambar mentah.
6. **Gerak secukupnya**: reveal 12–16 px saat masuk viewport, transisi 150–220 ms, semuanya
   dimatikan oleh `prefers-reduced-motion`.
7. **Ilustrasi & OG image** dibuat generator sendiri dengan palet jingga–tinta; logo resmi
   Adyuta dipakai apa adanya (perlu berkas resolusi tinggi dari Anda).
8. **Aksesibilitas sejak awal**: skip link, landmark, focus-visible, target sentuh ≥ 44 px,
   label form, pengumuman error, satu H1 per halaman.

---

## 8. Tiga pendekatan (pilih satu sebelum saya menulis design doc)

### A. Cermin penuh konsultan-lingker, domain diganti
Salin seluruh scaffold + gerbang + skrip, lalu ganti `services` → `trainings`/`schedules`
dan seluruh teks. Paling cepat sampai "jalan", tetapi membawa bobot yang tidak perlu
(tujuh pilar, hierarki tiga tingkat, panduan, artikel) dan risiko komponen yatim.

- Untung: cepat, disiplin build sudah teruji.
- Rugi: banyak kode mati; visual cenderung mewarisi tampilan acuan; refactor besar di tengah jalan.

### B. Fondasi konsultan-lingker, model isi pusattraining, visual baru (rekomendasi saya)
Ambil *lapisan disiplin* konsultan-lingker (frontmatter, registry, config, gerbang build,
generator), ambil *model data* pusattraining (`trainings`, `schedules`, kategori, kontrak
brosur/artikel), lalu bangun theme baru dari nol dengan token dan komposisi di §7. Hanya blok
yang benar-benar dipakai yang dibuat.

- Untung: arsitektur terbukti, tanpa warisan visual; ruang penuh untuk peningkatan visual;
  build gates tumbuh bersama kebutuhan.
- Rugi: butuh satu putaran kerja theme dari nol (justru ini yang diminta).

### C. Lanjutkan pusattraining sebagai basis, tambahkan gerbang konsultan-lingker
Fork pusattraining, rapikan tampilannya, tambah gerbang validasi.

- Untung: paling cepat karena komponen training sudah ada.
- Rugi: mewarisi palet, struktur dokumen, dan tumpukan legacy yang tidak relevan; "meningkatkan
  visual" berubah menjadi menambal tema lama — hasilnya paling kecil kemungkinannya terasa baru.

**Pilihan saya: B.** Alasannya sederhana — yang diminta adalah struktur yang disiplin *dan*
visual yang lebih baik. A mengorbankan visual, C mengorbankan kebaruan. B memisahkan keduanya
dengan bersih: disiplin dari satu repo, model data dari repo kedua, tampilan baru.

---

## 9. Keputusan

### Sudah ditetapkan

1. **Merek:** `PT Adyuta Buana Mandiri`, deskriptor "Professional HSE Training & Consulting".
   "Adyuta Academy" tidak dipakai sebagai nama utama.
2. **Kontak:** WhatsApp `+62 813-8201-173`, email `adyutainfo@gmail.com`. Nomor dan email lama
   dihentikan sepenuhnya.
3. **Arah kerja:** pendekatan B — fondasi disiplin konsultan-lingker, model data pusattraining,
   theme baru "safety editorial" (jingga–tinta). Anda menyerahkan keputusan visual kepada saya.
4. **Repo (saran saya):** pakai repo `adyutainfo` ini sebagai repo situs. Alasannya, `README.md`
   di dalamnya masih template bawaan GitHub yang belum pernah diisi — tidak ada isi profil
   yang hilang. Kalau nanti profil GitHub ingin punya README, repo ini bisa diganti nama
   menjadi `adyutainfo-web` di GitHub (kode dan folder tidak berubah, hanya URL remote), lalu
   repo `adyutainfo` baru dibuat khusus profil. Tidak ada pekerjaan yang terbuang dengan
   urutan ini.
5. **Domain:** fallback produksi `https://adyuta.info`, dibaca dari `process.env.SITE_URL` agar
   pindah domain cukup mengganti env. Domain lama `adyutabuanamandiri.com` tetap menerima
   redirect 301 ke domain baru bila nanti diputuskan pindah penuh.

### Masih terbuka

6. **Data jadwal:** apakah ada batch 2027 yang siap diisi, atau fase pertama tanpa `/jadwal/`
   (katalog saja) sampai data tersedia?
7. **Cek Sertifikat:** form yang mengarah ke WhatsApp/admin, atau ada daftar/API sertifikat
   yang bisa diverifikasi? Menentukan blok statis vs butuh backend.
8. **Aset:** logo resolusi tinggi, foto pelatihan milik sendiri, dan daftar mitra yang boleh
   ditampilkan.
9. **Klaim:** apakah angka 100+ klien / 500+ proyek / 2500+ peserta dan status PJK3 masih
   akurat untuk dipublikasikan?

Poin 6–9 bisa menyusul sambil pembangunan berjalan, tetapi tidak boleh diisi dengan tebakan.

---

## 10. Tahapan kerja (setelah arah disetujui)

| Fase | Isi | Selesai bila |
| --- | --- | --- |
| 0 | Design doc + rencana kerja | Anda menyetujui dokumen |
| 1 | Scaffold: Astro, Tailwind, token, layout, header/footer, `site.ts`, `ui.ts` | `npm run dev` menampilkan kerangka; typecheck lulus |
| 2 | Model data + 6 blok inti + gerbang validasi awal | `npm run build` hijau dengan 1 halaman contoh |
| 3 | Halaman inti: beranda, katalog, kategori, detail program, kontak, tentang | Semua rute ada, tautan internal bersih |
| 4 | Peningkatan visual: hero, kartu kategori berwarna, jadwal, galeri, gerak, OG image | Audit kontras & keyboard lulus |
| 5 | Migrasi konten + redirect 301 + sitemap/robots + deploy | Build produksi hijau, URL lama tidak 404 |

Definisi selesai untuk setiap fase: `npm run build` lulus penuh, tidak ada teks di dalam
komponen theme, dan setiap klaim di konten bisa ditelusuri ke sumber yang Anda setujui.

---

## 11. Catatan kepatuhan

- Konten dan aset dari `adyutabuanamandiri.com` adalah milik klien sendiri, jadi boleh
  dimigrasi — tetapi tetap **tidak** menyalin kode, stylesheet, atau aset milik situs/repo
  lain (Wahana Totalita, Pramatek, dan sebagainya).
- Tidak ada klaim akreditasi, sertifikasi, harga, durasi, atau jadwal yang ditulis tanpa
  verifikasi.
- Palet, tipografi, dan komponen dibuat khusus untuk Adyuta; kemiripan dengan repo acuan
  hanya pada tingkat pola arsitektur.
