# Aset Logo & Favicon — Spesifikasi yang Diharapkan

Tanggal: 2026-12-09
Terkait: `docs/superpowers/specs/2026-12-09-adyuta-website-design.md` §8.7

Dokumen ini mencatat **apa yang sudah ada**, **apa yang kurang**, dan **bentuk berkas yang
saya harapkan** sebelum logo dipasang di situs. Tujuannya agar tidak ada lagi logo yang
dipaksa masuk ke tempat yang tidak cocok, dan agar penggantian aset nanti tidak menyentuh kode.

---

## 1. Aset yang ada sekarang

| Berkas | Ukuran | Format | Catatan |
| --- | --- | --- | --- |
| `public/images/logo-adyuta.png` | 303 × 338 px | PNG RGBA | Logo *stacked* (mark di atas, dua baris teks di bawah) |
| `public/images/favicon-adyuta.png` | 24 × 24 px | PNG RGBA | Terlalu kecil untuk favicon modern |

### Struktur logo (hasil pemindaian piksel)

| Bagian | Kotak konten | Rasio |
| --- | --- | --- |
| Mark (tiga bentuk) | 237 × 211 px | 1,12 : 1 |
| Wordmark "ADYUTA" | 282 × 53 px | 5,32 : 1 |
| Subline "BUANA MANDIRI" | 288 × 31 px | 9,29 : 1 |

### Warna yang dipakai logo

| Peran | Nilai | Kontras vs putih | Kontras vs `#0B1220` |
| --- | --- | --- | --- |
| Teal terang (highlight mark) | `#41C4C8` | 2,11 : 1 | 8,88 : 1 |
| Teal utama (mark) | `#06AFB8` | 2,68 : 1 | 6,98 : 1 |
| Jingga aksen (mark) | `#F4A65A` | 2,01 : 1 | 9,32 : 1 |
| Abu terang (teks) | `#EBEBEB` | 1,19 : 1 | 15,71 : 1 |
| Garis gelap pada teks | `#424242` | — | — |

---

## 2. Tiga masalah pada berkas sekarang

1. **Teksnya tidak terbaca di latar putih.** `#EBEBEB` di atas putih hanya 1,19 : 1 — jauh di
   bawah batas 4,5 : 1. Logo ini dibuat untuk latar gelap, padahal header dan sebagian besar
   halaman berlatar terang. Kalau dipasang apa adanya, nama perusahaan praktis hilang.
2. **Bentuknya vertikal (303 × 338), bukan lockup horizontal.** Di header setinggi 36–40 px,
   logo ini hanya selebar ± 36 px dan wordmark-nya menjadi ± 5 px — tidak terbaca. Yang
   dibutuhkan header adalah mark + "ADYUTA" menyamping.
3. **Favicon 24 × 24 terlalu kecil dan bukan turunan mark.** Favicon perlu terbaca pada 16 px,
   jadi harus berupa potongan mark yang disederhanakan, bukan logo utuh yang diperkecil.

Kesimpulan: berkas yang ada **cukup sebagai sumber**, tetapi belum bisa langsung dipakai.
Perlu varian turunan.

---

## 3. Aset yang saya harapkan

### 3.1 Prioritas wajib (memblokir pemasangan logo)

| Nama berkas | Isi | Format | Ukuran ideal | Dipakai di |
| --- | --- | --- | --- | --- |
| `logo-adyuta-horizontal-light.svg` | Mark + "ADYUTA", teks gelap | SVG (utama) atau PNG ≥ 1200 px lebar | tinggi kanonik 40 px | Header, halaman terang |
| `logo-adyuta-horizontal-dark.svg` | Sama, teks putih | SVG / PNG | idem | Footer, panel CTA gelap, hero |
| `logo-adyuta-mark.svg` | Mark saja, persegi | SVG (utama) atau PNG ≥ 512 px | 1 : 1 | Favicon, OG image, app icon |
| `favicon.svg` | Mark yang disederhanakan untuk 16 px | SVG | viewBox 32 × 32 | `<link rel="icon">` |

### 3.2 Prioritas menengah

| Nama berkas | Isi | Ukuran | Dipakai di |
| --- | --- | --- | --- |
| `logo-adyuta-stacked-light.png` | Logo lengkap (mark + 2 baris), teks gelap | tinggi ≥ 800 px | Halaman tentang, kartu profil, dokumen |
| `logo-adyuta-stacked-dark.png` | Idem, teks putih | tinggi ≥ 800 px | Panel gelap, sampul |

### 3.3 Turunan yang saya buat sendiri (tidak perlu dikirim)

Semua ini bisa dihasilkan skrip dari berkas sumber, jadi jangan dibuat manual:

- `favicon-32.png`, `favicon-48.png`, `apple-touch-icon-180.png`, `icon-192.png`, `icon-512.png`
  — dari `logo-adyuta-mark`.
- `og-default.webp` (1200 × 630) — komposisi mark + judul, dibuat generator.
- Versi WebP/AVIF untuk gambar konten.

---

## 4. Aturan pemakaian yang akan saya patuhi

| Aturan | Nilai |
| --- | --- |
| Ruang kosong di sekitar logo | minimal ½ tinggi mark |
| Tinggi minimum lockup di layar | 28 px (ideal 36–40 px) |
| Tinggi minimum mark | 24 px |
| Latar | hanya `#FFFFFF`, `#F6F7F9`, `#0B1220`, `#101A2B` |
| Di atas foto | wajib *scrim* gelap ≥ 55 % atau panel solid |
| Dilarang | meregangkan, memutar, mengubah warna, memberi bayangan, menaruh di latar ramai |
| Teks alternatif | `alt="PT Adyuta Buana Mandiri"` bila logo bermakna; `alt=""` bila hanya dekorasi |

**Aturan warna teks logo:** di latar terang, wordmark memakai `#0B1220` atau `#1C2537`; di latar
gelap, `#FFFFFF`. Mark (teal + jingga) tidak diubah di kedua versi — warna mark adalah
identitas dan tetap terbaca di keduanya (6,98 : 1 dan 8,88 : 1 terhadap latar gelap).

---

## 5. Keputusan warna (ditetapkan)

Palet **rencana awal dipertahankan**: jingga–tinta. Teal hanya hidup **di dalam mark logo**,
tidak dipakai sebagai warna antarmuka. Dengan begitu logo tetap setia pada berkas aslinya,
sementara situs punya wajah sendiri yang tidak mengikuti warna mark.

| Peran | Nilai | Kontras | Catatan |
| --- | --- | --- | --- |
| Aksen utama (tombol, garis, ikon besar) | `#F78828` | 2,47 : 1 di putih · 7,58 : 1 di `#0B1220` | Bukan untuk teks di putih |
| Teks di atas tombol jingga | `#0B1220` | 7,58 : 1 | Putih di atas jingga gagal (2,47 : 1) |
| Jingga gelap (hover/press) | `#D96C12` | — | Turunan, bukan warna baru |
| Jingga lembut (latar badge) | `#FFF4E8` | — | Latar, bukan teks |
| Fondasi gelap | `#0B1220` / `#1C2537` | — | Header topbar, hero, footer |
| Teal status | `#0F766E` | — | Lebih gelap dari teal mark `#06AFB8`, agar tidak terbaca sebagai logo |
| Teks utama/sekunder | `#0B1220` / `#475569` | — | Netral tanpa warna merek |

Konsekuensi yang harus dijaga: teal mark (8,88 : 1 di latar gelap, 2,11 : 1 di putih) tetap
terbaca di kedua latar karena bentuknya padat, tetapi **tidak boleh dipakai sebagai satu-satunya
penanda status** — status selalu disampaikan dengan teks + ikon + warna sekaligus.

Rincian token lengkap ada di design doc §8.1.

---

## 6. Kalau aset belum tersedia

Urutan sementara yang saya pakai, tanpa mengarang logo baru:

1. Header memakai **wordmark tipografis** "PT ADYUTA BUANA MANDIRI" (teks, bukan gambar) dengan
   `#0B1220` di atas putih — jelas, terbaca, dan tidak berpura-pura menjadi logo.
2. Footer/panel gelap memakai **mark** yang sudah ada (bagian teal tetap terbaca di latar gelap).
3. Favicon sementara: potongan mark yang saya turunkan ke 32 px dan 180 px dari berkas yang ada.
4. Semua penggunaan logo lewat satu komponen (`Logo.astro`) dengan props `variant` dan `tone`,
   supaya penggantian berkas nanti tidak menyentuh header, footer, atau halaman.

---

## 7. Daftar periksa sebelum logo dipasang

- [ ] Ada versi horizontal (mark + wordmark) untuk header, latar terang dan gelap.
- [ ] Teks pada versi terang terbaca: kontras ≥ 4,5 : 1 terhadap `#FFFFFF`.
- [ ] Mark tersedia terpisah, persegi, resolusi ≥ 512 px.
- [ ] Favicon terbaca pada 16 px (bukan logo utuh yang diperkecil).
- [ ] Tidak ada tepi putih/halo dari latar lama; latar transparan.
- [ ] Diuji pada tinggi 28 px, 36 px, 40 px, dan 64 px tanpa kehilangan detail.
- [ ] Berkas SVG (lebih disukai) atau PNG ≥ 3× ukuran tampil.
- [ ] Nama berkas dan lokasi sesuai §3 sehingga `src/config/site.ts` cukup menunjuk path.
