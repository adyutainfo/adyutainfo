# Design — Situs PT Adyuta Buana Mandiri (Astro)

Tanggal: 2026-12-09
Status: **disetujui arahnya** (pendekatan B, tema "safety editorial"), siap masuk rencana kerja.
Pendamping: `docs/TANGGAPAN-RENCANA-SITUS-ADYUTA.md` (hasil pemeriksaan tiga sumber).

---

## 1. Intent dan alasannya

Situs lama `adyutabuanamandiri.com` adalah WordPress dengan tema pembelian (Cosmobit/Chitvi):
logo 159×38 px, sitemap 404, jQuery + Owl Carousel + Font Awesome, tombol WhatsApp mengambang,
dan struktur informasi yang mencampur "post" dengan "program pelatihan". Pemilik ingin situs
baru yang:

1. **Lebih menarik secara visual** daripada situs lama dan kedua repo acuan internal.
2. **Disiplin datanya**, mengikuti arsitektur `../konsultan-lingker`: seluruh isi berasal dari
   frontmatter Markdown, dirender registry blok, dijaga gerbang validasi build.
3. **Berisi domain training**, mengikuti model `../pusattraining/pusattraining`: program
   (`trainings`) terpisah dari jadwal/batch (`schedules`), dengan kategori sebagai navigasi.

Yang diukur sebagai keberhasilan: pengunjung bisa menemukan program yang tepat dan menghubungi
Adyuta lewat WhatsApp dalam dua klik; pengelola bisa menambah program atau batch dengan menulis
satu file Markdown tanpa menyentuh komponen; build menolak konten yang tidak lengkap, tautan
mati, atau kontak lama yang bocor.

**Bukan sekadar "memindahkan WordPress ke Astro".** Nilai tambahnya adalah katalog program yang
bisa dipindai, jadwal yang nyata (bila datanya ada), dan tampilan yang terasa dirancang.

---

## 2. Sasaran, non-sasaran, anti-sasaran

### Sasaran

- Beranda yang langsung menjawab: Adyuta ini apa, apa saja programnya, kapan batch terdekat,
  bagaimana menghubungi.
- Katalog program dengan filter kategori dan metode, URL yang bisa dibagikan.
- Halaman detail program: ringkasan, fakta, silabus, persyaratan, jadwal terkait, CTA.
- Halaman kategori, tentang, mitra, galeri, cek sertifikat, kontak, 404.
- Identitas dan kontak hanya ditulis di satu tempat (`src/config/site.ts`).
- Build gagal bila konten, tautan, SEO, `alt`, atau kontak lama bermasalah.
- Skor Lighthouse: performa ≥ 95 (desktop), aksesibilitas 100, SEO 100.

### Non-sasaran (fase ini)

- LMS, login peserta, pembayaran, penerbitan sertifikat online.
- Panel admin/CMS: pengelolaan konten lewat Git + Markdown.
- Multi-bahasa. Bahasa Indonesia saja, istilah teknis tetap dalam bentuk aslinya.
- Pencarian full-text sisi klien (boleh ditambahkan nanti setelah katalog > 40 program).

### Anti-sasaran (kalau ini terjadi, pekerjaan dianggap gagal meskipun "jalan")

- Menyalin tampilan, warna, atau taksonomi `konsultan-lingker` atau `pusattraining`.
- Menyalin kode/aset milik situs pihak ketiga (Wahana Totalita dan sejenisnya).
- Mengarang jadwal, harga, durasi, kuota, atau status sertifikasi agar halaman terisi.
- Menampilkan nomor lama `081336381010`, `(0254) 7879220`, atau `info@adyutabuanamandiri.com`.
- Teks yang terlihat pengguna ditulis di dalam komponen theme.
- Menambah kerangka JS (React/Vue) atau pustaka animasi untuk kebutuhan yang bisa diselesaikan
  CSS.

---

## 3. Batasan

| Batasan | Konsekuensi |
| --- | --- |
| Astro 7 + Tailwind v4 (`@tailwindcss/vite`), TypeScript | Tidak memakai `@astrojs/tailwind` atau konfigurasi v3 |
| `npm` + `package-lock.json` | Jangan pnpm/yarn |
| Node ≥ 22.22 | Menyamai repo Astro lain di server; `node --test` butuh type stripping |
| Versi paket dipin seperti repo lain (`astro` 7.4.0, `tailwindcss` 4.3.3, `vite` 8.3.4, `rolldown` 1.2.14) | CPU server tidak punya AVX2; binding compiler/rolldown versi lebih baru memicu SIGILL saat build. Naikkan hanya bersama seluruh repo lain |
| Domain fallback `https://adyuta.info`, dibaca dari `SITE_URL` lewat `scripts/site-url.mjs` | Pindah domain tanpa ubah kode |
| Konten dari situs lama milik klien | Boleh dimigrasi; aset pihak ketiga tidak |
| Klaim (angka, PJK3, sertifikasi) harus terverifikasi | Bila belum, jangan tampilkan |
| Tanpa backend | Cek sertifikat statis dulu |

---

## 4. Pendekatan yang dipertimbangkan

| | A. Cermin penuh konsultan-lingker | B. Fondasi konsultan-lingker + model pusattraining + theme baru | C. Lanjutkan pusattraining |
| --- | --- | --- | --- |
| Yang diambil | seluruh scaffold, ganti domain | disiplin (frontmatter, registry, config, gerbang) + model training + theme baru | tema dan komponen training yang sudah ada |
| Kelebihan | tercepat sampai jalan | tidak mewarisi visual acuan; ruang penuh untuk peningkatan | komponen training siap pakai |
| Kekurangan | kode mati (pilar layanan, panduan, hierarki 3 tingkat); visual mewarisi acuan | theme dikerjakan dari nol | mewarisi palet, struktur dokumen, dan legacy; "peningkatan visual" jadi menambal |
| Dipilih | — | **ya** | — |

Alasan B: yang diminta ada dua hal sekaligus — struktur yang disiplin *dan* visual yang lebih
baik. A mengorbankan visual, C mengorbankan kebaruan. B memisahkan ketiganya dengan bersih.

Tema visual diserahkan kepada pelaksana (pemilik menyetujui arah "safety editorial"
jingga–tinta, lihat §8).

---

## 5. Keputusan yang sudah ditetapkan

| Hal | Keputusan |
| --- | --- |
| Merek | `PT Adyuta Buana Mandiri`, deskriptor "Professional HSE Training & Consulting" |
| WhatsApp | `+62 813-8201-173` → `wa.me/628138201173` |
| Email | `adyutainfo@gmail.com` |
| Alamat | Griya Sambirata Permai 2 No 3, Cibeber, Cilegon, Banten |
| Jam kerja | Senin–Jumat 08.00–17.00 WIB |
| Kontak lama | dihentikan; dilarang muncul |
| Domain | `SITE_URL` env, fallback `https://adyuta.info` |
| Palet | jingga merek `#F78828` sebagai aksen di atas fondasi biru-tinta |
| Bahasa | Indonesia |
| Rute | istilah Indonesia (`/pelatihan/`, `/jadwal/`, `/tentang-kami/`) |

---

## 6. Arsitektur

### 6.1 Struktur direktori

```text
src/
├── components/
│   ├── blocks/            BlockRenderer.astro + satu file per blok
│   ├── shared/            Button, Badge, Breadcrumb, SectionHeading, Container,
│   │                      Stat, EmptyState, Pagination, Icon
│   ├── training/          TrainingCard, TrainingFacts, Syllabus, RequirementList
│   ├── schedule/          ScheduleCard, ScheduleStatus, ScheduleTable, ScheduleFilter
│   └── seo/               JsonLd.astro
├── config/
│   ├── site.ts            identitas, kontak, sosial, alamat
│   └── ui.ts              seluruh label UI + navigasi
├── content/
│   ├── pages/*.md
│   ├── categories/*.md
│   ├── trainings/*.md
│   ├── schedules/**/*.md
│   └── articles/*.md      (menyusul)
├── data/
│   ├── category-colors.json
│   └── redirects.json     sumber tunggal redirect 301
├── layouts/
│   ├── BaseLayout.astro       head, meta, JSON-LD, skip link
│   ├── TrainingLayout.astro
│   ├── ArticleLayout.astro    (menyusul)
│   └── SimpleLayout.astro
├── lib/                   validate-content.ts, schedule-utils.ts, format.ts
├── pages/                 rute (minimal)
├── styles/                global.css, tokens.css, components.css
└── utils/                 schema.ts, trainings.ts, schedules.ts
scripts/                   generator + gerbang validasi
docs/                      PRD/kontrak, design system, spec, plan
public/                    logo, foto, ilustrasi, og
```

### 6.2 Pemisahan theme ↔ data (aturan inti)

- **Theme** menerima data lewat props; tidak boleh ada teks literal yang terlihat pengguna,
  tidak ada nilai fallback berupa teks.
- **Data** (judul, deskripsi, label, `alt`, meta) berasal dari frontmatter atau `src/config/`.
- Label bersama di `src/config/ui.ts`; teks unik halaman di frontmatter. Ditegakkan oleh
  `check-theme-literals` (lihat §7.3).

### 6.3 Koleksi konten

**`pages`** — beranda, tentang, mitra, galeri (3 halaman), cek sertifikat, kontak, 404.

```
id, ulid, slug, title, description, draft, image?, imageAlt?, socialImage?,
navLabel?, seoTitle?, keywords[], canonical?, noindex, pubDate, updatedDate,
blocks[]
```

**`categories`** — Sertifikasi, Non Sertifikasi, Lain-Lain (+ kategori baru bila perlu).

```
id, ulid, slug, title, description, order, icon, image?, imageAlt?,
colorIndex (0–n, memilih slot warna aksesibel), draft, pubDate, updatedDate
```

**`trainings`** — program stabil. Satu training banyak schedule.

```
id, ulid, slug, title (nama resmi), description, categorySlug, draft,
certification: 'kemnaker' | 'bnsp' | 'kemnaker-bnsp' | 'none',
deliveryModes: ('offline'|'online'|'blended'|'in-house')[],
durationLabel?      (hanya bila terverifikasi),
participantsLabel?  (hanya bila terverifikasi),
syllabus[]          { title, topics[] },
requirements[]      (string),
outcomes[]          (string),
facilities[]        (string),
brochureUrl?, image, imageAlt, socialImage?, featured, order,
seoTitle?, keywords[],
pubDate, updatedDate, blocks[]
```

**`schedules`** — satu pelaksanaan batch. Tidak boleh menduplikasi fakta program.

```
id, ulid, slug, trainingSlug, startDate, endDate, method, city, venue?,
status: 'open' | 'closing' | 'full' | 'done' | 'cancelled',
quotaLabel?, priceLabel?, registrationUrl?, notes?,
draft, pubDate, updatedDate
```

**`articles`** — disiapkan (schema sama dengan editorial), belum wajib terisi.

Aturan lintas koleksi (mengikuti konsultan-lingker): `id` integer positif unik per koleksi;
`ulid` 26 karakter Crockford unik lintas koleksi; `pubDate`/`updatedDate` format
`YYYY-MM-DDTHH:mm:ssZ`, unik global, `updatedDate > pubDate`; `relatedType`/`relatedId`
berpasangan; `image` wajib `imageAlt`; tanpa placeholder di konten terbit.

### 6.4 Rute

| Rute | Sumber | Catatan |
| --- | --- | --- |
| `/` | `pages/home` | blok `home-hero`, `category-grid`, `training-list` (featured), `schedule-list` (upcoming), `stats-strip`, `partner-logos`, `gallery` (ringkas), `cta` |
| `/pelatihan/` | `pages/pelatihan` | katalog + filter kategori/metode via query URL |
| `/pelatihan/<slug>/` | `trainings` | `TrainingLayout` + JSON-LD `Course` |
| `/kategori/<slug>/` | `categories` | daftar training per kategori |
| `/jadwal/` | `pages/jadwal` | indeks batch 2027, filter bulan/kategori. **Dirilis penuh** di nav + sitemap (data 336 batch sudah disetujui pemilik) |
| `/jadwal/<yyyy-mm>/` | `schedules` | batch per bulan; rute dihasilkan untuk 12 bulan 2027 yang punya batch terbit |
| `/tentang-kami/` | `pages/tentang` | profil, legalitas, mitra ringkas |
| `/mitra-perusahaan/` | `pages/mitra` | `partner-logos` |
| `/galeri/dokumentasi/` | `pages/galeri-dokumentasi` | `gallery` + lightbox |
| `/galeri/brosur/` | `pages/galeri-brosur` | `document-list` |
| `/galeri/sarana-prasarana/` | `pages/galeri-sarana` | `gallery` |
| `/cek-sertifikat/` | `pages/cek-sertifikat` | `certificate-check` (statis → WhatsApp) |
| `/kontak/` | `pages/kontak` | `contact-panel` + peta |
| `/404` | `pages/404` | `not-found` |
| `/artikel/`, `/artikel/<slug>/` | `articles` | menyusul |

Tidak ada halaman detail batch terpisah pada fase 1. Bila data batch tumbuh, tambahkan
`/jadwal/<yyyy-mm>/<training>/<batch>/` tanpa mengubah rute lain.

### 6.5 Registry blok

`src/components/blocks.ts` memetakan nama blok → komponen; `BlockRenderer.astro` menjadi
dispatcher tunggal. Hanya blok yang dipakai dibuat.

| Blok | Dipakai di | Inti props |
| --- | --- | --- |
| `page-header` | halaman dalam | eyebrow, heading, intro, image, imageAlt |
| `home-hero` | beranda | eyebrow, title, highlight, description, 2 CTA, note, image, facts[] |
| `stats-strip` | beranda, tentang | items[] {value,label} |
| `category-grid` | beranda, katalog | heading, source kategori |
| `training-list` | beranda, katalog, kategori | heading, mode (`featured`/`filterable`/`category`), categorySlug? |
| `schedule-list` | beranda, jadwal, detail | heading, mode (`upcoming`/`table`/`month`), limit, trainingSlug? |
| `training-facts` | detail | items[] {label,value} |
| `training-syllabus` | detail | sections[] {title, topics[]} |
| `training-requirements` | detail | items[] |
| `training-outcomes` | detail | items[] |
| `training-cta` | detail | heading, text, label, href |
| `partner-logos` | beranda, mitra | items[] {name, logo, url?} |
| `testimonial-grid` | beranda, tentang | items[] {quote, name, role, org} |
| `gallery` | galeri, beranda | items[] {src, alt, caption}, columns |
| `document-list` | brosur | items[] {name, purpose, url, size?} |
| `certificate-check` | cek sertifikat | heading, intro, steps[], cta (statis → WhatsApp; tanpa data sertifikat) |
| `faq` | detail, kontak | items[] {question, answer} |
| `note` | bebas | variant, title, text |
| `cta` | bebas | heading, message, button, href |
| `contact-panel` | kontak, detail | title, intro, channels[], hours, mapEmbed? |
| `article-list` | beranda, artikel | (menyusul) |
| `not-found` | 404 | heading, message, cta[] |

### 6.6 Konfigurasi terpusat

`src/config/site.ts`:

```ts
export const site = {
  name: 'PT Adyuta Buana Mandiri',
  shortName: 'Adyuta',
  tagline: 'Professional HSE Training & Consulting',
  description: '…',
  whatsapp: '628138201173',
  whatsappDisplay: '+62 813-8201-173',
  email: 'adyutainfo@gmail.com',
  address: { street, village, city, province, postalCode, country, full },
  hours: { days: 'Senin–Jumat', time: '08.00–17.00 WIB' },
  socials: { facebook, instagram, linkedin, youtube },
  domain: 'https://adyuta.info',
} as const;
```

`src/config/ui.ts`: navigasi (header/footer), label tombol, label status jadwal, label filter,
label blok, teks `aria-label`. Tidak ada komponen yang menulis label sendiri.

---

## 7. Mutu dan penjagaan otomatis

### 7.1 Gerbang build

```text
npm run build
  = check-frontmatter-integrity
  + check-content-dates
  + check-training-relations
  + check-schedule-integrity
  + check-theme-literals
  + check-redirects
  + npm run typecheck            (astro sync && tsc --noEmit)
  + astro build
  + check-internal-links
  + check-seo-output
  + check-image-alt
  + check-published-content
```

| Pemeriksa | Menolak build bila |
| --- | --- |
| `check-frontmatter-integrity` | delimiter `---` ganda, `blocks` kosong pada konten terbit, field wajib hilang |
| `check-content-dates` | tanggal tidak format UTC, `updatedDate <= pubDate`, nilai kembar lintas koleksi |
| `check-training-relations` | `categorySlug` tidak ada/draft, `trainingSlug` pada schedule tidak ada/draft, slug ganda |
| `check-schedule-integrity` | `startDate > endDate`, status tidak konsisten dengan tanggal (mis. `open` padahal sudah lewat) |
| `check-theme-literals` | ada string teks di `src/components/**` yang bukan nama kelas/prop/atribut |
| `check-redirects` | `redirects.json` memuat tujuan yang tidak ada di build, atau duplikat sumber |
| `check-internal-links` | tautan internal menuju rute yang tidak dihasilkan |
| `check-seo-output` | `<title>`/description kosong, canonical hilang, >1 `<h1>`, JSON-LD tidak valid |
| `check-image-alt` | `<img>` tanpa `alt` (kecuali dekoratif eksplisit) |
| `check-published-content` | placeholder (`TODO`, `lorem`, "nomor WhatsApp"), kontak lama, klaim tanpa sumber |

`check-published-content` memuat daftar terlarang: `081336381010`, `6281336381010`,
`(0254) 7879220`, `0254-7879220`, `info@adyutabuanamandiri.com`.

### 7.2 Tes unit

`node --test` untuk logika murni: status jadwal dari tanggal, format tanggal Indonesia,
pemilihan slot warna kategori + uji kontras, pembentukan URL (termasuk bulan `yyyy-mm`),
pembacaan `redirects.json`.

### 7.3 Hook & skrip

- `.githooks/pre-commit` → `update-content-dates.mjs` (menulis `updatedDate` unik untuk konten
  yang berubah); dipasang dengan `npm run hooks:install`.
- `generate-ulid.mjs`, `generate-illustrations.mjs` (palet jingga–tinta), `generate-social-images.mjs`
  (WebP 1200×630), `svg-to-raster.mjs`.
- `generate-category-colors.mjs` menghasilkan `src/data/category-colors.json` dari daftar
  kategori, dengan pengujian kontras ≥ 4.5:1 untuk pasangan teks/latar.
- `generate-redirects.mjs` membaca `src/data/redirects.json` → menulis `vercel.json` dan
  `.htaccess`.

---

## 8. Sistem visual "safety editorial"

Rasa yang dituju: laporan keselamatan industri dan katalog pelatihan kelas atas — tegas,
lapang, terpercaya. Bukan template training generik, bukan brosur diskon.

### 8.1 Token warna

```css
:root {
  /* fondasi */
  --ink-950: #0b1220;  --ink-900: #101a2b;  --ink-800: #1c2537;  --ink-700: #2a3548;
  --neutral-600: #475569; --neutral-500: #64748b; --neutral-300: #cbd5e1;
  --neutral-200: #e2e8f0; --neutral-100: #f1f5f9; --neutral-50: #f6f7f9;
  /* merek (dari situs lama) */
  --brand-700: #b4560a; --brand-600: #d96c12; --brand-500: #f78828;
  --brand-400: #ffa24d; --brand-100: #ffe6cc; --brand-50: #fff4e8;
  /* status */
  --signal-700: #0f5f59; --signal-600: #0f766e; --signal-50: #f0fdfa;
  --warning-700: #b45309; --warning-50: #fffbeb;
  --danger-700: #9f1239; --danger-600: #be123c; --danger-50: #fff1f2;
  /* semantik */
  --surface-page: #ffffff; --surface-subtle: var(--neutral-50);
  --text-primary: var(--ink-950); --text-secondary: var(--neutral-600);
  --text-inverse: #ffffff; --border-default: var(--neutral-200);
  --focus-ring: var(--brand-600);
}
```

Aturan: jingga `#f78828` hanya untuk aksen besar, ikon, garis, dan latar tombol; teks di atas
jingga memakai `--ink-950` (bukan putih, karena putih di atas jingga hanya 2,47 : 1). Setiap
pasangan teks/latar diuji ≥ 4.5:1; pasangan gagal di `generate-category-colors.mjs`
menggagalkan build.

**Keputusan warna:** palet jingga–tinta dipertahankan; teal `#06AFB8` dari logo tidak dipakai
sebagai warna antarmuka, hanya berada di dalam mark. Warna status memakai teal gelap `#0F766E`
agar tidak tertukar dengan teal logo, dan status selalu disertai teks + ikon, bukan warna saja.
Rincian di `docs/ASET-LOGO-DAN-FAVICON.md` §5.

### 8.2 Tipografi

- Display: **Archivo Variable** — judul, angka besar, label mikrokaps.
- Body: **Public Sans Variable** — paragraf, tabel, tombol.
- Skala: `h1 clamp(2.25rem, 4.2vw, 3.5rem)`, `h2 clamp(1.75rem, 2.6vw, 2.5rem)`,
  `h3 1.25–1.5rem`, body `1rem/1.7`, kecil `0.875rem`.
- Label mikro: `0.75rem`, kapital, `letter-spacing: 0.12em`, warna `--neutral-500`.
- Lebar baca isi: `68ch`; judul maksimum 22 kata per baris.

### 8.3 Ritme, bentuk, gerak

- Container `1240px`, gutter 20/24/32 px; jarak antar-section 64/96 px.
- Radius: kontrol 12 px, kartu 16 px, panel 24 px. Bayangan: kartu `0 8px 24px rgb(15 23 42 / .06)`,
  hover `0 16px 36px rgb(15 23 42 / .12)`.
- Garis aksen 2 px dan pola garis diagonal tipis (`stroke-opacity` 0.12) sebagai tekstur hero
  dan panel CTA — dibuat SVG/CSS, bukan gambar.
- Gerak: reveal 16 px + fade 180 ms `cubic-bezier(.25,1,.5,1)`; hover kartu 150 ms.
  Semua dimatikan oleh `prefers-reduced-motion: reduce`.

### 8.4 Komposisi beranda

```text
topbar gelap: email · jam kerja · sosial
nav: logo · Pelatihan · Jadwal · Galeri · Cek Sertifikat · [WhatsApp]
HERO ink + pola diagonal + foto pelatihan
  h1 + subjudul + [Lihat jadwal] [Konsultasi via WhatsApp]
  kartu melayang "Batch terdekat" (program · tanggal · kota · status)
  strip fakta (100+ klien · 500+ proyek · 2500+ peserta) — hanya bila terverifikasi
KATEGORI 3 kartu, aksen warna per kategori
JADWAL TERDEKAT tabel ringkas + tautan semua jadwal
PROGRAM UNGGULAN grid kartu (gambar, badge sertifikasi, metode, jumlah batch)
MENGAPA ADYUTA 3 kolom (instruktur tersertifikasi, sarana praktik, pendampingan)
MITRA logo monokrom → berwarna saat hover
DOKUMENTASI potongan galeri 3:2
CTA panel jingga: "Butuh pelatihan in-house?" [WhatsApp]
footer: identitas, navigasi, kontak, sosial
```

### 8.5 Halaman detail program

Sub-navigasi lengket (Ringkasan · Silabus · Persyaratan · Jadwal · FAQ), fakta program dalam
grid label–nilai, silabus sebagai `<details>` native, tabel jadwal dengan pil status, panel CTA
lengket di kolom kanan pada desktop dan di bawah pada mobile.

### 8.6 Aksesibilitas (wajib, bukan tambahan)

Skip link, landmark semantik, satu `h1`, urutan fokus logis, `focus-visible` 2 px + offset 2 px,
target sentuh ≥ 44 px, label form eksplisit, error diumumkan `aria-live`, `alt` bermakna,
kontras teruji, dan tidak ada informasi yang hanya disampaikan lewat warna (status jadwal
memakai teks + ikon + warna).

### 8.7 Aset

- Logo resmi dari pemilik (PNG/SVG resolusi tinggi) — versi terang dan terbalik. Tidak dibuat ulang.
- Foto pelatihan milik sendiri; sementara memakai ilustrasi SVG yang dihasilkan skrip dengan
  palet jingga–tinta, bukan foto stok hasil hotlink.
- OG image WebP 1200×630 per halaman konten, dihasilkan saat `prebuild`.

---

## 9. SEO dan data terstruktur

- `BaseLayout` menghasilkan: `Organization` (nama legal, alamat, `sameAs` sosial, email),
  `WebSite`, `WebPage`, `BreadcrumbList`.
- Detail training: `Course` (`name`, `description`, `provider`, `hasCourseInstance` dari
  schedule terbit, `courseMode`).
- Jadwal: `CourseInstance` dengan `startDate`, `endDate`, `location`, `courseMode`.
- FAQ: `FAQPage` bila blok `faq` ada.
- Canonical dari `site` + pathname; `noindex` untuk halaman draf/404; `sitemap.xml` dari
  `@astrojs/sitemap` dengan `lastmod` dari `updatedDate`; `robots.txt` generatif.
- Satu `<h1>` per halaman, heading berurutan tanpa lompatan.

---

## 10. Migrasi konten dan URL

1. Inventaris URL lama diambil manual (sitemap WordPress 404): beranda, 8 halaman, 3 kategori,
   seluruh post program, arsip tanggal/penulis, dan URL media.
2. Daftar program diambil dari **data jadwal 2027** yang disediakan pemilik
   (`docs/jadwal-training.csv` + `docs/jadwal-paa.csv`): 28 program unik, 336 baris batch
   (22 program × 12 bulan + 6 program × 12 bulan), bukan dari hitungan perkiraan.
3. Post program → `src/content/trainings/*.md`; kategori → `categories`; halaman → `pages`;
   setiap baris CSV → satu `schedules/*.md`.
   Judul resmi dipertahankan; deskripsi ditulis ulang agar sesuai fakta.
4. Setiap URL lama dipetakan di `src/data/redirects.json` dengan tujuan terdekat yang nyata;
   URL tanpa padanan diarahkan ke halaman relevan (bukan ke beranda secara massal).
5. `generate-redirects.mjs` menulis `vercel.json` dan `.htaccess`; `check-redirects.mjs`
   memastikan tidak ada tujuan mati.
6. Foto lama disalin hanya bila hak pakainya jelas; nama file baru, `alt` baru, WebP.

---

## 11. Deployment

- Build statis ke `dist/`.
- Utama: Vercel (`vercel.json` untuk redirect + header cache). Alternatif: Apache/DirectAdmin
  dengan `.htaccess` hasil generator yang sama.
- `SITE_URL` diatur di environment; fallback `https://adyuta.info`.
- Header: `Cache-Control` aset ber-hash panjang, HTML pendek; `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`.
- `npm run build` sebagai satu-satunya gerbang rilis.

---

## 12. Tahapan

| Fase | Isi | Selesai bila |
| --- | --- | --- |
| 1 | Scaffold, token, layout, header/footer, config, README, AGENTS.md | `npm run dev` tampil; typecheck lulus |
| 2 | Schema konten, 6 blok inti, 1 halaman contoh, 4 pemeriksa awal | `npm run build` hijau |
| 3 | Halaman inti (beranda, katalog, kategori, detail, kontak, tentang, 404) | Semua rute ada, tautan bersih |
| 4 | Jadwal, galeri, cek sertifikat, mitra, gerak, OG image, tes unit | Audit kontras & keyboard lulus |
| 5 | Migrasi 28 program + 336 batch, redirect, SEO, sitemap, deploy | Build produksi hijau; URL lama tidak 404 |

---

## 13. Keputusan pelaksana yang sudah diambil (hasil builder check)

| Pertanyaan | Keputusan | Alasan |
| --- | --- | --- |
| Perilaku `/jadwal/` saat data batch belum ada | Bila `schedules` terbit kosong: rute **tidak dirilis** (tidak masuk nav, sitemap, `noindex`). Saat ada batch terbit: rilis penuh. Rute bulanan mengikuti bulan yang punya batch | Bukan halaman kosong permanen, dan tidak menahan pekerjaan model data |
| Cek sertifikat fase 1 | Form statis yang menyusun pesan WhatsApp (nomor sertifikat + nama). Tanpa data sertifikat, tanpa backend | Konsisten dengan batasan "tanpa backend"; dapat ditingkatkan bila daftar verifikasi tersedia |
| Sumber inventaris URL lama | Diambil oleh pelaksana dari situs lama yang masih hidup (crawl halaman, kategori, post, arsip) dan ditulis ke `src/data/redirects.json`; pemilik hanya mengonfirmasi daftar | Sitemap WordPress 404, jadi crawl adalah satu-satunya jalan; konfirmasi tetap di pemilik |
| Redirect domain lama → `adyuta.info` | Redirect tingkat domain (DNS/hosting) dicatat sebagai langkah di luar repo; yang masuk repo hanya pemetaan *path* | Dua hal berbeda; mencampurnya membuat repo mengklaim sesuatu yang tidak dikendalikannya |
| Aset saat mulai | Header memakai wordmark tipografis "PT Adyuta Buana Mandiri" sampai logo resmi tersedia; ilustrasi SVG jingga–tinta dari generator, bukan foto stok; `/galeri/*` dan `/mitra-perusahaan/` tidak dirilis sebelum ada foto/mitra nyata | Tidak membuat ulang logo, tidak mengarang mitra |
| Tautan "COMPANY PROFILE" (fliphtml5) | Tidak di nav utama; ditempatkan sebagai tautan eksternal di footer + halaman tentang | Nav utama dijaga untuk jalur konversi |
| Akun sosial | Memakai empat akun yang sudah ada di situs lama; komponen sosial menghilang bersih bila nilainya kosong | Data tersedia, tanpa mengarang akun baru |
| Pustaka ikon | SVG inline di komponen, tanpa paket ikon | Bundle kecil, kontrol penuh |

Masih diserahkan ke pelaksana: urutan file dan pemecahan komponen, apakah token ditulis di
`@theme` Tailwind atau CSS variabel murni, markup internal tiap blok, konvensi penamaan kelas,
dan struktur tes di luar §7.2.

---

## 14. Keputusan pemilik dan yang masih terbuka

### Sudah diputuskan (2026-12-09)

1. **Publikasikan semua.** 28 program dan 336 batch dari dua CSV dinyatakan boleh tayang.
   Kolom `Keterangan` (catatan libur nasional, "kelas bersama I, II") **ikut ditampilkan**
   sebagai catatan batch, apa adanya. Tidak ada program yang dihapus.
2. **Enam program non-sertifikasi situs lama** (leadership, presentation, warehouse, English,
   pra purnabakti, outbound) tetap ditampilkan sebagai program, tanpa batch — karena memang
   tidak ada data jadwalnya. Statusnya jujur: "jadwal menyusul", bukan dikarang.
3. **Berkas CSV di-commit** ke repo meskipun repo publik.

### Masih terbuka (tidak memblokir fase 1–4)

4. **Cek sertifikat.** Sudah ada sistem/daftar verifikasi yang berjalan, atau cukup form ke
   WhatsApp seperti keputusan §13?
5. **Aset.** Logo resolusi tinggi (versi terang + terbalik), foto pelatihan milik sendiri, dan
   daftar mitra yang boleh ditampilkan. Sebelum ada, wordmark tipografis dan ilustrasi SVG
   dipakai, dan halaman galeri/mitra tidak dirilis.
6. **Klaim.** Apakah 100+ klien / 500+ proyek / 2500+ peserta masih akurat, dan apakah status
   PJK3 boleh ditampilkan (di halaman mana)?
7. **Sosial.** Konfirmasi empat tautan Facebook, Instagram, LinkedIn, YouTube masih aktif.
