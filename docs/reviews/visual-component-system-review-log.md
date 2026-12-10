# Visual Component System — Review Log

Dokumen ini menjadi catatan permanen seluruh review bertahap untuk pekerjaan Visual Component System di repository `adyutainfo/adyutainfo`.

## Tujuan dan aturan pencatatan

- Setiap review commit baru dicatat di dokumen ini, secara kronologis.
- Review dilakukan terhadap commit yang sudah masuk ke branch `main`; tidak membuat PR atau mengubah implementasi sebagai bagian dari review.
- Setiap entri mencatat commit yang diperiksa, ruang lingkup, hasil pemeriksaan, temuan, status validasi, dan tindak lanjut.
- Temuan yang belum diselesaikan tetap dibawa ke review berikutnya sampai ada bukti perbaikannya.
- Status **Disetujui** berarti perubahan dapat dilanjutkan, bukan jaminan bahwa seluruh tahap pekerjaan telah selesai atau bebas regresi.
- Pemeriksaan build/test dan pemeriksaan visual dicatat terpisah. Build yang lulus tidak dengan sendirinya membuktikan kualitas tampilan desktop dan mobile.

## Acuan review

Review menggunakan dokumen desain dan rencana implementasi berikut:

- [Visual component system design](../superpowers/specs/2026-12-10-visual-component-system-design.md)
- [Visual component system implementation plan](../superpowers/plans/2026-12-10-visual-component-system-plan.md)

Prinsip yang harus dijaga sepanjang pekerjaan:

1. Pertahankan arsitektur Astro static/content-driven dan CSS yang sudah ada.
2. Jangan menambahkan UI framework, dependency UI, atau perilaku client-side baru tanpa kebutuhan yang jelas.
3. Pertahankan konten, schema, URL, SEO metadata, structured data, sitemap, pencarian program, navigasi, serta relasi konten.
4. Pertahankan arah visual **safety editorial**: dark ink, neutral surfaces, orange accent, Archivo untuk display, dan Public Sans untuk body.
5. Pastikan responsivitas, aksesibilitas keyboard, focus-visible, dan dukungan prefers-reduced-motion.
6. Jangan mengubah YAML atau content schema pada fase awal yang direncanakan.
7. Periksa bahwa menu mobile, pencarian program, kalender jadwal, dan WhatsApp CTA tetap berfungsi.
8. Periksa tampilan nyata pada desktop dan mobile; jangan menyamakan keberhasilan build dengan selesainya QA visual.

---

## Riwayat review

### Review 001 — Dokumen rencana implementasi

- **Tanggal review:** 10 Desember 2026
- **Commit:** [69ce3bc2967fd219d88f2f43e6cebbdb4c1587c8](https://github.com/adyutainfo/adyutainfo/commit/69ce3bc2967fd219d88f2f43e6cebbdb4c1587c8)
- **Pesan commit:** `docs: add visual component implementation plan`
- **File utama:** `docs/superpowers/plans/2026-12-10-visual-component-system-plan.md`
- **Status:** **Disetujui dengan catatan**
- **Tahap:** Perencanaan; belum merupakan persetujuan atas implementasi visual.

**Ruang lingkup yang ditinjau**

Rencana membagi pekerjaan menjadi tahapan: menetapkan kontrak design system dan token, menstandarkan komponen bersama, memperbarui layout shell, menyelaraskan block renderer, memigrasikan komposisi halaman utama, lalu melakukan QA visual akhir.

**Hasil review**

Rencana sejalan dengan dokumen desain dan batasan proyek. Pendekatan bertahap serta upaya mempertahankan arsitektur, konten, URL, dan SEO dinilai tepat.

**Catatan yang wajib diperiksa pada commit implementasi berikutnya**

1. Jangan sampai tampilan menjadi generik; identitas visual safety editorial harus tetap terasa.
2. Perubahan komponen/layout tidak boleh merusak menu mobile, pencarian program, kalender jadwal, atau WhatsApp CTA.
3. Seluruh konten dan struktur 28 program pelatihan yang telah diselesaikan harus tetap terjaga.
4. Props opsional yang kosong tidak boleh menghasilkan markup rusak.
5. Status jadwal lampau, berlangsung, dan mendatang harus dapat dibedakan.
6. Focus-visible, keyboard accessibility, reduced motion, dan potensi horizontal overflow pada mobile harus diperiksa.
7. H1, internal links, JSON-LD, metadata SEO, sitemap, dan relasi konten harus tetap utuh.
8. QA akhir harus mencakup pemeriksaan visual desktop dan mobile, bukan hanya test dan build.

**Validasi**

- Rencana implementasi telah dibaca dan ditinjau.
- Persetujuan pada entri ini terbatas pada kelayakan rencana; implementasi belum dinilai.
- Catatan status workflow yang tersedia dari tahap dokumen desain sebelumnya: workflow **Validate site**, run **#581**, berstatus completed/success. Status tersebut bukan validasi untuk commit implementasi ini.

**Tindak lanjut**

Lanjutkan ke Task 1 pada implementation plan. Review berikutnya akan memeriksa perubahan kode dan bukti test/build pada commit implementasi yang masuk ke `main`.

---

### Review 002 — Implementasi visual system dan final QA

- **Tanggal review:** 11 Desember 2026
- **Rentang commit:** `33572eb` sampai `b106777` (6 commit implementasi/dokumentasi)
- **HEAD yang diperiksa:** [b106777bafb7439504acd323caafbf787c396dcd](https://github.com/adyutainfo/adyutainfo/commit/b106777bafb7439504acd323caafbf787c396dcd)
- **Status:** **Disetujui dengan catatan**
- **Tahap:** Token, shared primitives/cards, layout shell, block rendering, page-level migration, dan final QA.

**Commit yang ditinjau**

1. [33572eb](https://github.com/adyutainfo/adyutainfo/commit/33572eb6e82dc7d6c27ff6d02b3340fb1ec57dc1) — `style: establish shared visual system tokens`
2. [2258cc2](https://github.com/adyutainfo/adyutainfo/commit/2258cc252b237e8f651291d35aa6b202e7ed9f94) — `style: polish shared Astro components`
3. [014a5cf](https://github.com/adyutainfo/adyutainfo/commit/014a5cfc1280e6842a5f5b5dcf57f543564ba61d) — `style: refine shared site layout`
4. [d7b7ecc](https://github.com/adyutainfo/adyutainfo/commit/d7b7ecc323a4d3d5552d12e594696d5b52b9a056) — `style: align content blocks with visual system`
5. [0dc3fd6](https://github.com/adyutainfo/adyutainfo/commit/0dc3fd631ba3fabfce0b8ce746c6afb8da8b5b9c) — `style: apply visual system across primary pages`
6. [b106777](https://github.com/adyutainfo/adyutainfo/commit/b106777bafb7439504acd323caafbf787c396dcd) — `docs: record final visual QA status`

**Ruang lingkup yang ditinjau**

Diff keenam commit, komponen bersama, layout shell, block renderer, perubahan halaman homepage/katalog/jadwal, konfigurasi script npm, review log, dan status workflow CI untuk HEAD.

**Hasil review**

Implementasi secara umum mengikuti rencana. Token semantic, focus-visible, reduced-motion, komponen kartu, status jadwal, shell navigasi/footer, wrapper block editorial, dan kelas komposisi halaman telah ditambahkan. Dari diff yang diperiksa, tidak terlihat perubahan pada file konten YAML atau schema konten pelatihan. Metadata SEO dan JSON-LD pada SiteLayout tetap dipertahankan.

**Temuan**

- **Kritis:** Tidak ditemukan dari pemeriksaan diff dan file yang dibaca.
- **Penting:**
  1. **QA visual browser belum selesai.** Dokumen rencana mencatat pemeriksaan desktop/mobile untuk homepage, katalog, kalender, artikel, detail pelatihan, dan detail jadwal masih belum dicentang. Catatan menyebut Playwright tidak dapat diunduh karena kegagalan jaringan npm (`EAI_AGAIN`) dan browser lokal tidak tersedia. Karena itu Stage 7 tidak tepat dinyatakan selesai sepenuhnya; yang selesai baru verifikasi statis/produksi.
  2. Ada ketidaksesuaian status: Stage 7 ditandai selesai, sementara langkah pemeriksaan visual desktop/mobile tetap unchecked dan terblokir. Sebaiknya status tahap ditulis **QA parsial / menunggu pemeriksaan browser**, sampai bukti visual tersedia.
  3. Pada `src/styles/catalog.css`, aturan `.page-composition { overflow: clip; }` diterapkan ke halaman homepage, katalog, dan jadwal. Periksa saat browser QA bahwa aturan ini tidak memotong focus outline, shadow kartu, elemen dekoratif, atau konten yang perlu meluber; jangan menganggapnya aman hanya dari build.
  4. Perubahan `BlockRenderer.astro` membungkus setiap block dengan `div.editorial-block`. Secara struktur masuk akal, tetapi perlu cek hasil visual spacing, margin heading, table overflow, serta layout CTA/note/steps pada artikel, panduan, dan detail pelatihan.
- **Minor:** Test visual yang ditambahkan banyak memeriksa keberadaan string/class pada source. Test tersebut berguna sebagai kontrak markup, tetapi bukan pengganti pemeriksaan browser, interaksi, atau screenshot regression.

**Validasi**

- **Diff/code review:** Dilakukan untuk keenam commit; beberapa file utama dibaca langsung dari HEAD.
- **Test, typecheck, build, contrast check, diff check:** Implementation plan mencatat full verification set telah dijalankan, tetapi hasil log/output masing-masing perintah tidak disertakan dalam commit yang ditinjau; status dicatat sebagai klaim dokumentasi, belum diverifikasi ulang secara independen.
- **Workflow/CI:** Workflow `Validate site`, run [#584](https://github.com/adyutainfo/adyutainfo/actions/runs/48601464985), untuk HEAD `b106777` masih **queued** saat pemeriksaan. Belum dapat dinyatakan lulus.
- **Pemeriksaan visual desktop:** Belum diperiksa; terblokir menurut catatan implementasi.
- **Pemeriksaan visual mobile:** Belum diperiksa; terblokir menurut catatan implementasi.
- **SEO, structured data, URL, internal links:** Perubahan yang terlihat tidak mengubah kontrak SEO/JSON-LD atau rute; pemeriksaan output build tidak dijalankan ulang secara independen pada review ini.

**Tindak lanjut**

1. Jangan tutup pekerjaan visual sebagai selesai penuh sebelum pemeriksaan browser desktop/mobile dapat dilakukan.
2. Setelah kendala Playwright/browser teratasi, periksa enam tipe halaman yang disebut dalam plan dan uji navigasi mobile, pencarian program, filter/kalender jadwal, WhatsApp CTA, focus states, serta overflow.
3. Beri perhatian khusus pada efek `overflow: clip` dan wrapper editorial blocks.
4. Periksa ulang hasil workflow #584 setelah selesai. Jika gagal, telusuri log sebelum melanjutkan.
5. Perbarui status Stage 7 agar mencerminkan QA parsial sampai pemeriksaan visual benar-benar selesai.

---

**Pembaruan verifikasi — 11 Desember 2026**

- Pemeriksaan ulang riwayat commit menunjukkan tidak ada commit implementasi baru setelah review ini; HEAD implementasi tetap `b106777`. Commit setelahnya hanya pencatatan review (`0024024`).
- Workflow **Validate site #584** untuk `b106777` kini berstatus **completed / success**: [lihat workflow](https://github.com/adyutainfo/adyutainfo/actions/runs/48601464985).
- Keberhasilan CI menutup catatan bahwa workflow masih queued pada saat review awal.
- Pemeriksaan browser desktop/mobile tetap belum dilakukan. Implementation plan masih menandai langkah tersebut sebagai blocked/unchecked. Stage 7 hanya selesai untuk verifikasi statis/produksi, bukan QA visual browser penuh.

**Keputusan penutupan review:** Review kode dan CI untuk rangkaian commit ini **ditutup dengan catatan**. Tidak ada temuan kode kritis/penting yang menghalangi kelanjutan. Namun, item QA visual desktop/mobile tetap terbuka sebagai tindak lanjut dan tidak boleh dianggap selesai atau dihapus dari daftar pekerjaan.

---

## Template entri review berikutnya

Salin bagian ini untuk setiap review baru dan isi berdasarkan bukti commit:

### Review NNN — [judul tahap/perubahan]

- **Tanggal review:**
- **Commit:**
- **Pesan commit:**
- **File/area yang ditinjau:**
- **Status:** Menunggu review / Disetujui / Disetujui dengan catatan / Perlu revisi
- **Tahap implementation plan:**

**Ruang lingkup yang ditinjau**

[Ringkasan perubahan aktual.]

**Hasil review**

[Penilaian kesesuaian dengan design spec, implementation plan, dan batasan proyek.]

**Temuan**

- **Kritis:**
- **Penting:**
- **Minor:**
- Jika tidak ada, tulis secara eksplisit bahwa tidak ditemukan temuan pada ruang lingkup yang diperiksa.

**Validasi**

- Test:
- Typecheck:
- Build:
- Workflow/CI:
- Pemeriksaan visual desktop:
- Pemeriksaan visual mobile:
- Pemeriksaan SEO, structured data, URL, dan internal links:

Tuliskan `Belum diperiksa` jika tidak ada bukti; jangan mengasumsikan lulus.

**Tindak lanjut**

[Perbaikan yang diperlukan atau tahap berikutnya.]

