# Tracking Konten Program Pelatihan

Dokumen kerja untuk melengkapi konten 28 program pelatihan pada `src/content/trainings/`. Dua record berikut dipakai sebagai referensi kedalaman editorial dan struktur halaman:

- `calon-ahli-k3-listrik.md` — Pelatihan Ahli K3 Listrik Sertifikasi Kemnaker RI, ID 24.
- `calon-ahli-k3-umum.md` — Pelatihan Calon Ahli K3 Umum, ID 25.

Status pada dokumen ini adalah status pekerjaan editorial, bukan klaim bahwa program telah diverifikasi atau disertifikasi oleh Adyuta.

## Snapshot status terbaru

Snapshot riset dan pekerjaan editorial diperbarui setelah validasi build pada 10 Desember 2026.

- **2 program menjadi referensi lengkap:** Calon Ahli K3 Listrik dan Calon Ahli K3 Umum.
- **26 program sudah diperkaya dan terbit, tetapi belum selesai review editorial:** Juru Ikat (Rigger), Operator Alat Berat, Operator Boiler Kelas I, Operator Boiler Kelas II, Operator Crane Kelas I, Operator Crane Kelas II, Operator Crane Kelas III, Operator Forklift Kelas II, Operator Penggerak Mula Kelas I, Operator Penggerak Mula Kelas II, Operator PTP I, Operator PTP II, Petugas Damkar Kelas A, Petugas Damkar Kelas B, Petugas Damkar Kelas C, Petugas Damkar Kelas D, Petugas K3 Penyelamat Ruang Terbatas (Rescuer), Supervisi Perancah, Teknisi K3 Deteksi Gas Ruang Terbatas, Teknisi K3 Listrik, Teknisi K3 Ruang Terbatas (CSE), Teknisi Perancah, Tenaga Kerja Bangunan Tinggi Tingkat 1 (TKBT I), Tenaga Kerja Bangunan Tinggi Tingkat 2 (TKBT II), Tenaga Kerja Pada Ketinggian Tingkat 1 (TKPK I), dan Tenaga Kerja Pada Ketinggian Tingkat 2 (TKPK II). Seluruh 26 program tersebut masih memerlukan review fakta/editorial sebelum dianggap selesai.
- **0 program tersisa dalam antrean baseline konten** pada daftar 28 program. Penyelesaian pengayaan konten tidak berarti seluruh program telah melewati review editorial atau verifikasi penyelenggaraan.
- **28 record sudah terbit secara teknis** (`draft: false`) dan **0 record masih draft**. Status terbit teknis tidak sama dengan konten selesai.

Dengan definisi tracking ini, konten disebut **selesai** hanya jika struktur baseline terpenuhi, riset dan review fakta selesai, klaim kritis memiliki sumber, dan `contentStatus` dapat dinaikkan setelah pemeriksaan editorial. `draft: false` hanya berarti record boleh dirender sebagai halaman publik.

## Aturan kerja wajib

Setiap program harus melalui riset web terlebih dahulu sebelum copy diterbitkan atau diperbarui. Riset harus dimulai dari sumber resmi dan sumber primer yang relevan, terutama JDIH Kemnaker, peraturan pemerintah, SKKNI/Kepmenaker, dokumen regulator, dan dokumen resmi penyelenggara jika tersedia.

Untuk setiap program, simpan hasil riset dalam record kontennya melalui blok `sourceLinks` jika schema/content-blocks mendukungnya. Catat:

- URL sumber.
- Judul dan nomor/tahun peraturan atau dokumen.
- Tanggal riset dan status berlaku yang ditemukan.
- Klaim editorial yang didukung sumber.
- Bagian yang masih harus dikonfirmasi kepada penyelenggara Adyuta.

Jangan mengarang durasi, biaya, jadwal, kuota, lokasi, prasyarat, status sertifikasi, kewenangan, atau dokumen kelulusan. Jika belum ada bukti resmi, gunakan copy yang menyatakan perlu konfirmasi atau hilangkan klaim tersebut.

## Standar kelengkapan dari dua record referensi

Setiap record yang dinyatakan lengkap minimal memiliki hal berikut, dengan isi yang disesuaikan dengan bidang pelatihannya:

1. Identitas valid: `id`, `ulid`, judul, slug/filename, kategori, dan status editorial.
2. `description`, `excerpt`, dan `definition` yang menjelaskan program secara spesifik; definisi bukan slogan penjualan.
3. `glossary` sekurang-kurangnya 3 istilah teknis dengan definisi yang cukup jelas.
4. `audience` yang menyebut peran kerja atau kebutuhan perusahaan yang relevan.
5. `learningOutcomes` yang dapat diamati dan tidak menjanjikan kewenangan di luar skema.
6. `learningScope` atau peta materi yang mencakup regulasi, bahaya, pengendalian, praktik, pemeriksaan/evaluasi, dan batas kewenangan sesuai topik.
7. `prerequisites` yang membedakan syarat mengikuti kelas, syarat kompetensi, syarat penunjukan/lisensi, dan dokumen yang harus dikonfirmasi.
8. `faq` yang menjawab pertanyaan nyata: sasaran, materi, durasi, evaluasi, sertifikat/lisensi, biaya, jadwal, dan perbedaan dengan program yang mirip.
9. `contentBlocks` yang menyusun halaman secara editorial:
   - pembuka yang dimulai tepat dengan pola `Judul Program adalah ...`;
   - konteks kebutuhan program;
   - dasar regulasi dan statusnya;
   - modul atau ruang lingkup materi yang spesifik;
   - kompetensi/capaian pembelajaran;
   - peserta, prasyarat, metode, praktik, dan evaluasi;
   - durasi hanya jika bersumber dari data resmi;
   - manfaat yang tidak berubah menjadi klaim jaminan kerja;
   - FAQ dan CTA konsultasi yang tidak mengarang data bisnis;
   - `sourceLinks` untuk sumber yang benar-benar diriset.
10. Relasi numerik aman melalui `relatedTrainingIds`; tidak memakai slug sebagai ID dan tidak membuat relasi yang tidak relevan.
11. `contentStatus` tetap `needs-review` sampai riset, pemeriksaan fakta, dan review editorial selesai. Gunakan `verified` hanya setelah semua klaim kritis memiliki bukti dan reviewer menyetujui record.

## Checklist review per program

- [ ] Riset web dilakukan sebelum menulis.
- [ ] Sumber resmi dan status peraturan diperiksa pada tanggal riset.
- [ ] Nama program dan bidangnya cocok dengan data jadwal.
- [ ] Pembuka mengikuti pola `Judul Program adalah ...`.
- [ ] Definisi, sasaran, capaian, materi, prasyarat, FAQ, dan glossary sudah spesifik.
- [ ] Durasi, JP, jadwal, biaya, lokasi, kuota, dan dokumen tidak diisi dari asumsi.
- [ ] Perbedaan pelatihan, pembinaan, sertifikasi, lisensi, dan penunjukan dijelaskan.
- [ ] Sumber riset dicatat pada `sourceLinks` atau catatan kerja yang sesuai.
- [ ] ID relasi sudah diverifikasi terhadap record yang ada.
- [ ] `npm test` dan `npm run build` dijalankan setelah batch selesai.
- [ ] Halaman desktop/mobile ditinjau jika renderer atau CSS berubah.

## Peta riset berdasarkan bidang

| Bidang | Fokus riset awal | Arah penyesuaian konten |
| --- | --- | --- |
| Umum | PER-02/MEN/1992 dan pedoman pembinaan yang masih relevan; verifikasi status dan mekanisme penunjukan | Peran Ahli K3, pengawasan lintas bidang, pemeriksaan, laporan, SMK3, dan batas penunjukan |
| Listrik | Permenaker 12/2015 dan perubahan Permenaker 33/2015; periksa ketentuan terbaru | Instalasi, proteksi, pembumian, PHB, pemeriksaan/pengujian, bahaya listrik, dan kewenangan |
| PAA | Permenaker 8/2020 dan Kepmenaker 46/2025; cocokkan peran dan jenjang | Operator, rigger, alat bantu angkat, pemeriksaan, kapasitas, komunikasi, dan logbook |
| Ketinggian | Permenaker 9/2016 (perhatikan pencabutan parsial oleh Permenaker 11/2026), PER.01/MEN/1980, Kepmenaker 46/2022, dan acuan Ditjen Bina Konstruksi | Perencanaan, penilaian risiko, sistem pelindung jatuh, angkur, kompetensi teknisi/pengawas, gambar dan perhitungan, material, fondasi, bracing/ties, platform, inspeksi, kapasitas, pembongkaran, dan penyelamatan |
| Ruang Terbatas | Permenaker 11/2023 dan SKKNI/Kepmenaker terkait | Klasifikasi, izin masuk, atmosfer, isolasi energi, gas test, attendant, rescuer, dan darurat |
| PUBT/PTP | Permenaker 37/2016 dan 38/2016 sesuai peralatan; verifikasi aturan pesawat uap/tekanan | Boiler, pesawat tenaga/produksi, operator, proteksi, pemeriksaan, pengujian, dan operasi aman |
| Kebakaran | Kepmenaker KEP.186/MEN/1999 dan SE Menaker 13/2015; cek ketentuan teknis terkait | Peran petugas/regu, deteksi, pemadaman, evakuasi, inspeksi, latihan, dan rencana darurat |

## Daftar 28 program

Keterangan status:

- `REFERENSI-LENGKAP`: dipakai sebagai baseline struktur dan kedalaman, tetapi tetap wajib review fakta sebelum dinyatakan `verified`.
- `TERBIT-REVIEW-LANJUT`: halaman sudah terbit dan materi sudah diperkaya, tetapi masih menunggu review fakta/editorial sebelum dianggap selesai.
- `ANTRIAN-RISET`: belum boleh diperlakukan sebagai konten final; lakukan riset bidang terlebih dahulu.

| No | ID | File | Program | Bidang | Status saat ini | Status tracking | Fokus konten yang harus ada |
| ---: | ---: | --- | --- | --- | --- | --- | --- |
| 1 | 24 | `calon-ahli-k3-listrik.md` | Pelatihan Ahli K3 Listrik Sertifikasi Kemnaker RI | Listrik | needs-review | REFERENSI-LENGKAP | Regulasi K3 listrik, instalasi, proteksi, pembumian, pemeriksaan/pengujian, risiko, batas kewenangan |
| 2 | 25 | `calon-ahli-k3-umum.md` | Pelatihan Calon Ahli K3 Umum | Umum | editorial | REFERENSI-LENGKAP | Peran Ahli K3, pengawasan lintas bidang, pemeriksaan, laporan, SMK3, penunjukan, evaluasi |
| 3 | 48 | `juru-ikat-rigger.md` | Pelatihan Juru Ikat (Rigger) | PAA | needs-review | TERBIT-REVIEW-LANJUT | Pemilihan sling/alat bantu, WLL, inspeksi, aba-aba, lifting plan, logbook, Permenaker 8/2020, SKKNI 2024, KKNI 2025 |
| 4 | 47 | `operator-alat-berat.md` | Pelatihan Operator Alat Berat | PAA | needs-review | TERBIT-REVIEW-LANJUT | Klasifikasi alat, inspeksi, kapasitas, stabilitas, blind spot, operasi, pemeliharaan, dump truck, standar sektor |
| 5 | 26 | `operator-boiler-kelas-i.md` | Pelatihan Operator Boiler Kelas I | PUBT | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 4/2025, kelas operator, kapasitas uap, persyaratan dan lisensi, alokasi 60 JP atau penyesuaian kebutuhan, materi pembinaan, transisi Pasal 11, jumlah operator, bahaya operasi boiler, tugas dan logbook |
| 6 | 27 | `operator-boiler-kelas-ii.md` | Pelatihan Operator Boiler Kelas II | PUBT | editorial | TERBIT-REVIEW-LANJUT | Permenaker 4/2025, kurikulum 40 JP (dapat disesuaikan), batas 10 ton/jam, jumlah operator Lampiran I, syarat operator, lisensi dan transisi Pasal 11, operasi aman, air umpan, appendages, logbook, evaluasi teori/praktik |
| 7 | 51 | `operator-crane-kelas-i.md` | Pelatihan Operator Crane Kelas I | PAA | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 8/2020 Pasal 147–149 dan 165, Lampiran I kualifikasi jenis crane, Lampiran II pembinaan 50 JP, KKNI Kepmenaker 46/2025, SKKNI konstruksi Kepmenaker 277/2026, load chart, stabilitas, lifting plan, cuaca, komunikasi, pemeriksaan dan lisensi |
| 8 | 50 | `operator-crane-kelas-ii.md` | Pelatihan Operator Crane Kelas II | PAA | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 8/2020 Pasal 147–149 dan 165, persyaratan calon dan peningkatan kelas, kewenangan kapasitas/tinggi tower crane, matriks 40 JP untuk tower dan overhead crane, KKNI Kepmenaker 46/2025, SKKNI Kepmenaker 319/2024, load chart, inspeksi, kestabilan, rigger, komunikasi, cuaca dan pembimbingan Kelas III |
| 9 | 49 | `operator-crane-kelas-iii.md` | Pelatihan Operator Crane Kelas III | PAA | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 8/2020 Pasal 147–149 dan 165, Lampiran I kualifikasi jenis crane, Lampiran II materi dan 30 JP untuk kelompok crane terkait, persyaratan Kelas III, jalur peningkatan kelas, KKNI Kepmenaker 46/2025, SKKNI Kepmenaker 319/2024, pemeriksaan, kapasitas, komunikasi rigger, bahaya, dan Lisensi K3 |
| 10 | 46 | `operator-forklift-kelas-ii.md` | Pelatihan Operator Forklift Kelas II | PAA | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 8/2020 Pasal 152–154 dan 165, batas kapasitas sampai 15 ton, persyaratan dan peningkatan kelas, Lampiran II 30 JP, matriks materi Kelas II (stabilitas tidak ditandai sebagai modul tersendiri), pengenalan jenis unit, kapasitas/load center, attachment, inspeksi harian, operasi aman, pejalan kaki, pengisian energi, dan Lisensi K3 |
| 11 | 28 | `operator-penggerak-mula-i.md` | Pelatihan Operator Penggerak Mula Kelas I | PTP | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 38/2016 Pasal 29–37, 110–115, 120–128 dan 127; batas Kelas I di atas 214,47 HP; pengecualian kincir angin; persyaratan usia/pendidikan/pengalaman/lisensi; peningkatan kelas; pengawasan Kelas II; Tabel E jumlah operator; pemeriksaan, sistem pengaman, kondisi abnormal, batas operator-teknisi, dan Lisensi K3 |
| 12 | 29 | `operator-penggerak-mula-ii.md` | Pelatihan Operator Penggerak Mula Kelas II | PTP | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 38/2016 Pasal 29–37, 110–115, 120–124 dan 127; batas Kelas II sampai dengan 214,47 HP; persyaratan SLTP dan/atau pengalaman 3 tahun, sehat, usia 21 tahun, Lisensi K3; pengecualian kincir angin; Tabel E jumlah operator; pemeriksaan praoperasi, sistem pengaman, kondisi abnormal, batas operator-teknisi, kewajiban dan pelaporan |
| 13 | 30 | `operator-ptp-i.md` | Pelatihan Operator PTP I | PTP | needs-review | TERBIT-REVIEW-LANJUT | Tiga kategori operator menurut Pasal 111; beda kewenangan kelas I (penggerak mula >214,47 HP, mesin CNC, tanur ≥50 ton); Tabel E jumlah operator untuk tiga kategori dan nonkelas; pengecualian reheating furnace/kiln/oven; persyaratan per kategori; peningkatan kelas II; lisensi dan masa berlaku; kewajiban operator Pasal 127; ruang lingkup teknisi vs operator; pencabutan sebagian Permenaker 38/2016 oleh Permenaker 11/2026; konfirmasi kategori program aktual Adyuta |
| 14 | 31 | `operator-ptp-ii.md` | Pelatihan Operator PTP II | PTP | needs-review | TERBIT-REVIEW-LANJUT | Pasal 113–119 dan 124–127; kewenangan kelas II per kategori; pengecualian kincir angin serta reheating furnace/kiln/oven; persyaratan kelas II; Tabel E dan beda antara kewenangan dengan jumlah operator; perbedaan ambang tanur tepat 50 ton antara Pasal 126 dan Tabel E; lisensi, kewajiban, dan konfirmasi ruang lingkup aktual Adyuta |
| 15 | 32 | `petugas-damkar-kelas-a.md` | Pelatihan Petugas Damkar Kelas A | Kebakaran | needs-review | TERBIT-REVIEW-LANJUT | Paket A/Ahli Madya; Pasal 5–14 KEP.186/MEN/1999; perbedaan empat unsur unit dan jenjang D–A; persyaratan D3 teknik, masa kerja, kesehatan, kursus berjenjang, surat penunjukan; kurikulum 60 JP; tugas/kewenangan Ahli K3 Spesialis; PER-02/MEN/1992 dan SE 13/MEN/XI/2015; validasi penyelenggara serta dokumen angkatan Adyuta |
| 16 | 33 | `petugas-damkar-kelas-b.md` | Pelatihan Petugas Damkar Kelas B | Kebakaran | needs-review | TERBIT-REVIEW-LANJUT | Paket B/Ahli K3 Pratama untuk Koordinator Unit; Pasal 9 persyaratan dan tugas; 60 JP Lampiran II; pengawasan K3, perencanaan proteksi, inspeksi, pelaporan, asuransi, perilaku manusia, manual darurat, pemeriksaan sistem proteksi, praktik; beda kewenangan Koordinator dan Ahli K3 Spesialis; sertifikat kursus vs surat penunjukan; SE 13/MEN/XI/2015; validasi penyelenggara dan dokumen angkatan Adyuta |
| 17 | 34 | `petugas-damkar-kelas-c.md` | Pelatihan Petugas Damkar Kelas C | Kebakaran | needs-review | TERBIT-REVIEW-LANJUT | Paket C/Dasar II untuk anggota Regu Penanggulangan Kebakaran; Pasal 6 dan 8 tentang pembentukan regu, tugas dan persyaratan usia 25–45 tahun, SLTA, sehat, Paket D+C; kurikulum 60 JP Lampiran II dengan praktik APAR/hidran/penyelamatan 16 JP; sistem proteksi, evakuasi, pemeliharaan, FERP, P3K, batas keselamatan dan eskalasi; sertifikat kursus vs penunjukan; SE 13/MEN/XI/2015; konfirmasi fasilitas dan angkatan Adyuta |
| 18 | 35 | `petugas-damkar-kelas-d.md` | Pelatihan Petugas Damkar Kelas D | Kebakaran | needs-review | TERBIT-REVIEW-LANJUT | Paket D/Tingkat Dasar I untuk Petugas Peran Kebakaran; Pasal 6–7 KEP.186/MEN/1999; syarat sehat dan pendidikan minimal SLTP; lima tugas petugas; rasio minimal 2 orang per 25 pekerja; kurikulum 25 JP (4 norma K3, 2 manajemen, 4 teori api, 4 proteksi, 2 prosedur darurat, 6 praktik APAR/hidran, 3 evaluasi); beda Paket D dan C; sertifikat kursus vs penunjukan; Pasal 13–14; SE 13/MEN/XI/2015; konfirmasi status penyelenggara dan dokumen angkatan Adyuta |
| 19 | 36 | `petugas-k3-penyelamat-ruang-terbatas--rescuer-.md` | Pelatihan Petugas K3 Penyelamat Ruang Terbatas (Rescuer) | Ruang Terbatas | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 11/2023 status berlaku; definisi dan klasifikasi ruang; JSA, uji atmosfer, isolasi energi, ventilasi, komunikasi; rencana tanggap darurat Pasal 17; peralatan Pasal 18; tiga personel Pasal 19; kompetensi, SKKNI dan surat pembinaan Pasal 20–21; lisensi Pasal 22–25; tugas/wewenang rescuer Pasal 28; KEP.326/MEN/XII/2011 status berlaku dengan unit fasilitas penyelamatan KKK.RT02.014.01 dan tanggap darurat; beda standar subbidang umum vs kualifikasi jabatan rescuer; simulasi, non-entry rescue, batas entry rescue, koordinasi dan konfirmasi dokumen Kemnaker/PJK3 |
| 20 | 37 | `supervisi-perancah.md` | Pelatihan Supervisi Perancah | Ketinggian | needs-review | TERBIT-REVIEW-LANJUT | Program PBK Kemnaker Pengawas Scaffolding KKNI Jenjang 5: 40 JP, 9 unit kompetensi; SKKNI Kepmenaker 46/2022 status berlaku; Permenaker 9/2016 dan PER.01/MEN/1980 status berlaku; gambar kerja, jadwal, inspeksi komponen, fondasi, base plate, bracing, ties, platform, kapasitas dan distribusi beban, pengawasan operasi, perlindungan jatuh, batas kewenangan pengawas; perbedaan metadata Proglat (usia 20–50) dan PDF PBK Maret 2026 (minimal 21 tahun serta sehat jasmani-rohani) wajib dikonfirmasi per angkatan; verifikasi skema asesmen dan dokumen akhir Adyuta |
| 21 | 38 | `teknisi-k3-deteksi-gas-ruang-terbatas.md` | Pelatihan Teknisi K3 Deteksi Gas Ruang Terbatas | Ruang Terbatas | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 11/2023 Pasal 1, 19–22, 27 dan Lampiran; definisi/ambang atmosfer berbahaya; tugas dan kewenangan pengukuran serta rekomendasi; Formulir Bebas Gas Berbahaya maksimum 8 jam; perbedaan bump test dan kalibrasi; pemeriksaan fungsi dan tindakan alat gagal; sampling berlapis, waktu respons, urutan O2-LEL-toksik sebagai praktik teknis rujukan; keterbatasan sensor dan cross-sensitivity; SKKNI KEP.326/MEN/XII/2011 masih tercatat berlaku dengan unit pengujian gas tetapi bukan otomatis standar khusus jabatan baru; tenggat Pasal 21 ayat (3) telah lewat, jalur lisensi perlu konfirmasi tertulis; beda peran Teknisi K3, Teknisi Deteksi Gas, dan Rescuer |
| 22 | 39 | `teknisi-k3-listrik.md` | Pelatihan Teknisi K3 Listrik | Listrik | editorial | TERBIT-REVIEW-LANJUT | Perbedaan Teknisi K3 Listrik, Ahli K3 bidang Listrik, dan tenaga teknik ketenagalistrikan; Permenaker 12/2015 dan perubahan 33/2015; pencabutan parsial Pasal 53 Permenaker 11/2026; KEP.48/PPK&K3/VIII/2015; SKKNI Kepmenaker 131/2018; Permen ESDM 6/2021 dan 10/2021; instalasi pembangkitan hingga pemanfaatan, proteksi, pembumian, LOTO, alat ukur, batas lisensi dan pemeriksaan/pengujian formal |
| 23 | 40 | `teknisi-k3-ruang-terbatas--cse-.md` | Pelatihan Teknisi K3 Ruang Terbatas (CSE) | Ruang Terbatas | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 11/2023: klasifikasi ruang dengan/tanpa izin masuk, pembatasan akses, JSA, pemeriksaan syarat K3 oleh Ahli K3 dan penerbitan izin oleh Penanggung Jawab Area; pemantauan atmosfer sebelum/selama kerja, isolasi energi, ventilasi, komunikasi, perubahan kondisi, penghentian/pencabutan izin; batas kewenangan Teknisi K3 (Pasal 26) vs Teknisi Deteksi Gas (Pasal 27) dan Rescuer (Pasal 28); kompetensi Pasal 20, SKKNI KEP.326/MEN/XII/2011 dan JKNI Kepmenaker 233/2023; lisensi Pasal 22–25; konfirmasi skema sertifikasi, unit asesmen, dan dokumen akhir Adyuta |
| 24 | 41 | `teknisi-perancah.md` | Pelatihan Teknisi Perancah | Ketinggian | needs-review | TERBIT-REVIEW-LANJUT | Kepmenaker 46/2022 (18 unit; SKKNI pipa-klem dan pemetaan Teknisi Scaffolding jenjang 4 pada daftar Ditjen Bina Konstruksi); bedakan teknisi dan pengawas; Permenaker 9/2016 dengan pencabutan parsial Pasal 1 angka 14 dan Pasal 29 ayat (3) oleh Permenaker 11/2026; PER.01/MEN/1980 Pasal 7, 12–13; simple vs complex scaffold; gambar kerja, material dan kompatibilitas, daya dukung fondasi, base plate/sole board, bracing/ties, platform, akses, guardrail, kapasitas/distribusi beban, inspeksi, tagging sesuai prosedur lokasi, pembongkaran dan larangan menjatuhkan material; konfirmasi unit skema dan asesmen Adyuta |
| 25 | 42 | `tkbt-i.md` | Pelatihan Tenaga Kerja Bangunan Tinggi Tingkat 1 (TKBT I) | Ketinggian | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 9/2016 Pasal 31–36 dan Lampiran (kurikulum 10 JP, syarat TKBT I, batas kewenangan); pencabutan parsial Pasal 1 angka 14 dan Pasal 29 ayat (3) oleh Permenaker 11/2026; Kepmenaker 393/2020 sebagai SKKNI dan pencabutan KEP.325/MEN/XII/2011; lantai kerja tetap/sementara; perlindungan kolektif vs work restraint vs fall arrest; faktor jatuh dan jarak bebas; tangga, permukaan rapuh, benda jatuh; bedakan TKBT I dari TKBT II/TKPK I dan jangan klaim kewenangan rescue atau desain sistem kompleks; konfirmasi skema asesmen serta dokumen akhir Adyuta |
| 26 | 43 | `tkbt-ii.md` | Pelatihan Tenaga Kerja Bangunan Tinggi Tingkat 2 (TKBT II) | Ketinggian | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 9/2016 Pasal 31–37 dan Lampiran (kurikulum 20 JP; persyaratan TKBT II minimal SD/sederajat, sehat, lulus evaluasi); pencabutan parsial Pasal 1 angka 14 dan Pasal 29 ayat (3) oleh Permenaker 11/2026; Kepmenaker 393/2020 sebagai SKKNI; kewenangan TKBT II pada lantai kerja, pergerakan horizontal/vertikal, posisi miring, sistem katrol, dan upaya pertolongan darurat; perlindungan kolektif vs work restraint vs fall arrest; penilaian risiko, zona kerja, benda jatuh, rencana tanggap darurat; batas TKBT II vs TKPK II, rigger/operator PAA, serta batas desain/inspeksi angkur; konfirmasi skema asesmen dan dokumen akhir Adyuta |
| 27 | 44 | `tkpk-i.md` | Pelatihan Tenaga Kerja Pada Ketinggian Tingkat 1 (TKPK I) | Ketinggian | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 9/2016 Pasal 20 (sistem dua tali dan titik tambat terpisah), Pasal 31–33 (kompetensi, Lisensi K3), Pasal 38 huruf a (angkur di bawah pengawasan TKPK II/III dan pertolongan diri); pencabutan parsial Pasal 1 angka 14 dan Pasal 29 ayat (3) oleh Permenaker 11/2026 tidak mengubah ketentuan TKPK I; kurikulum Lampiran 30 JP dan syarat SD/sederajat, sehat, lulus evaluasi; SKKNI 393/2020 unit simpul/jalur angkur dasar dan manuver; identifikasi bahaya akses tali, suspension intolerance, pemeriksaan alat, tali kerja vs tali keselamatan, simpul/angkur, manuver dan pemanjatan, latihan penurunan korban dibedakan dari kewenangan rescue tim; batas TKPK I vs TKPK II/III; sertifikat pembinaan, sertifikat kompetensi, dan Lisensi K3 dibedakan |
| 28 | 45 | `tkpk-ii.md` | Pelatihan Tenaga Kerja Pada Ketinggian Tingkat 2 (TKPK II) | Ketinggian | needs-review | TERBIT-REVIEW-LANJUT | Permenaker 9/2016 Pasal 20, 31–33 dan 38 huruf b serta Lampiran B/F; pendidikan minimal SLTP, sehat, sertifikat pelatihan dan Lisensi K3 TKPK I aktif, pengalaman 500 jam TKPK I dibuktikan buku kerja, lulus evaluasi; kurikulum 35 JP (3 dasar K3, 12 rescue korban pada tali, 10 anchor line tingkat lanjut, 2 pemanjatan struktur tingkat lanjut, 1 exclusion zone/perlindungan pihak ketiga, 2 evaluasi teori, 5 evaluasi praktik); kewenangan membuat angkur mandiri, mengawasi TKPK I dalam pembuatan angkur dan pekerjaan, serta pertolongan darurat untuk tim kerja; bedakan dari kewenangan TKPK III dalam perencanaan sistem dan pemeriksaan angkur internal; Kepmenaker 393/2020 sebagai SKKNI; verifikasi bukti logbook, skema asesmen, serta dokumen akhir penyelenggara |

## Sumber riset awal

Sumber berikut adalah titik awal riset, bukan pengganti pemeriksaan naskah terkini untuk setiap record:

- JDIH Kemnaker, Permenaker 12 Tahun 2015 tentang K3 Listrik di Tempat Kerja: https://jdih.kemnaker.go.id/peraturan/detail/610/peraturan-menteri-nomor-12-tahun-2015
- JDIH Kemnaker, Permenaker 33 Tahun 2015 tentang perubahan Permenaker 12 Tahun 2015: https://jdih.kemnaker.go.id/peraturan/detail/1156/peraturan-menteri-nomor-33-tahun-2015
- JDIH Kemnaker, PER-02/MEN/1992 tentang tata cara penunjukan, kewajiban, dan wewenang Ahli K3: https://jdih.kemnaker.go.id/peraturan/detail/242/peraturan-menteri-tenaga-kerja-nomor-per-02-men-1992
- JDIH Kemnaker, Permenaker 8 Tahun 2020 tentang K3 Pesawat Angkat dan Angkut: https://jdih.kemnaker.go.id/peraturan/detail/1668/peraturan-menteri-ketenagakerjaan-nomor-8-tahun-2020
- JDIH Kemnaker, Kepmenaker 46 Tahun 2025 tentang KKNI K3 Pesawat Angkat dan Angkut: https://jdih.kemnaker.go.id/peraturan/detail/2645
- JDIH Kemnaker, Permenaker 9 Tahun 2016 tentang K3 dalam pekerjaan ketinggian: https://jdih.kemnaker.go.id/peraturan/detail/1210/peraturan-menteri-nomor-9-tahun-2016
- JDIH Kemnaker, Kepmenaker 393 Tahun 2020 bidang K3 pekerjaan ketinggian: https://jdih.kemnaker.go.id/peraturan/detail/1993/keputusan-menaker-nomor-393-tahun-2020
- JDIH Kemnaker, Kepmenaker 325 Tahun 2011 bidang bekerja di ketinggian: https://jdih.kemnaker.go.id/peraturan/detail/871/keputusan-menakertrans-nomor-325-tahun-2011
- JDIH Kemnaker, Permenaker 11 Tahun 2023 tentang K3 di ruang terbatas: https://jdih.kemnaker.go.id/peraturan/detail/2412/peraturan-menteri-nomor-11-tahun-2023
- JDIH Kemnaker, Kepmenaker 326 Tahun 2011 bidang bekerja di ruang terbatas: https://jdih.kemnaker.go.id/peraturan/detail/872/keputusan-menakertrans-nomor-kep-326-men-xii-2011
- JDIH Kemnaker, Permenaker 37 Tahun 2016 tentang K3 bejana tekanan dan tangki timbun: https://jdih.kemnaker.go.id/peraturan/detail/1429/peraturan-menteri-ketenagakerjaan-nomor-37-tahun-2016
- JDIH Kemnaker, Permenaker 38 Tahun 2016 tentang K3 pesawat tenaga dan produksi: https://jdih.kemnaker.go.id/peraturan/detail/1430/peraturan-menteri-nomor-38-tahun-2016
- JDIH Kemnaker, Kepmenaker 186/MEN/1999 tentang Unit Penanggulangan Kebakaran di Tempat Kerja: https://jdih.kemnaker.go.id/peraturan/detail/3122/keputusan-menteri-ketenagakerjaan-nomor-186-tahun-1999
- JDIH Kemnaker, SE Menaker 13/MEN/XI/2015 tentang peningkatan pembinaan dan pengawasan K3 kebakaran: https://jdih.kemnaker.go.id/peraturan/detail/1184/surat-edaran-menteri-nomor-13-tahun-2015

## Urutan pengerjaan yang disarankan

1. Selesaikan seluruh program berdasarkan kelompok regulasi agar riset dapat dipakai ulang dengan kontrol versi yang jelas.
2. Mulai dari PAA, Ketinggian, Ruang Terbatas, Listrik, PUBT/PTP, lalu Kebakaran; urutan dapat berubah jika kebutuhan bisnis memprioritaskan program tertentu.
3. Untuk setiap record, lakukan riset, tulis konten, cek klaim, tambahkan source links, lalu review struktur dan relasi.
4. Kerjakan dalam batch kecil dan jalankan validator setelah setiap batch.
5. Setelah semua record selesai, lakukan audit silang: tidak ada klaim sertifikasi/lisensi otomatis, tidak ada jadwal/biaya rekaan, dan seluruh hubungan numeric valid.
