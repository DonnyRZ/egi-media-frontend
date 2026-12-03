# CMS EGI Media — koreksi acuan main

Basis frontend: `3552a001fb725e816c7f8067a970b6a5275f87fa` (main). Basis backend: `27e56be6d10f9d94c906e9c465a966dff7d543d5` (main). Dua screenshot pemilik pada 3 Desember 2026 menjadi rujukan tampilan pembuka. Data pada snapshot lokal lebih lama daripada artikel pada screenshot pemilik; kesamaan isi berita produksi tidak diklaim.

## Struktur publik yang dipertahankan

- Beranda: banner atas header; Hero kiri, Trending tengah (3), Video Pilihan kanan dengan iklan landscape di bawahnya; bagian berita terbaru, highlights, video terbaru, kategori, topik dan personalisasi mengikuti komponen main.
- Halaman media: banner dan navigasi publikasi; berita utama kiri, Sorotan kanan (maksimal 3) dengan iklan landscape di bawahnya; perkembangan terbaru, Viral, carousel topik dan video mengikuti komponen main.
- Kurasi mengganti atau menukar isi posisi yang tersedia. Tidak ada penyunting struktur atau penambahan section. Pratinjau memakai halaman publik asli dalam iframe satu origin.
- Penempatan berita utama/Sorotan/Viral diterbitkan melalui domain `media_network` dan pemeriksaan versinya. Identitas, navigasi topik dan metadata media main dipertahankan.
- Draf, versi, publikasi dan audit kurasi disimpan terpisah. Publik hanya membaca pilihan yang sudah diterbitkan dan masih memenuhi syarat publikasi.
- News Feed tetap radar rekomendasi terpisah, termasuk algoritme, ranking, filter dan status sumber main. Tidak ada aksi mengubah rekomendasi menjadi draf.

## Iklan

Sumber ukuran adalah `src/shared/contracts/ad-profiles.json`, disinkronkan dari backend. LEADERBOARD 1983×264; HERO_BELOW 1920×1080; IN_FEED 1080×1440; LATEST_VIDEOS 1080×1620; MEDIA_VIRAL 1920×1080. Empat posisi beranda dan tiga posisi yang benar-benar dirender di media tetap dipisahkan per scope. Upload mempertahankan validasi binary dan receipt backend main.

## Aset dan akses

Logo memakai file EGI Media yang sama dengan header publik main. Ikon, permukaan kontrol dan switch memakai PNG ImageGen, dengan alpha dan kontrol semantik yang tetap aktif. `docs/CMS-IMAGEGEN-ASSETS.json` mencatat atlas awal; `docs/CMS-IMAGEGEN-MAIN.json` mencatat tambahan koreksi. Tidak ada SVG inline yang ditulis untuk kontrol CMS.

Sidebar awal: Dashboard, Artikel, Video, Iklan, Kurasi, Pengaturan Media, News Feed, Pelanggan Topik; Pengguna, Audit Log dan Pengaturan Akun. Fungsi main tambahan (taksonomi, program/koleksi video, kolom kontributor) tersedia melalui Alat tambahan. Profil perusahaan tetap tersedia melalui menu akun. Akun CMS baru dibuat sebagai Superadmin; akun dan hak yang sudah ada tetap didukung.

## Verifikasi lokal

CMS koreksi menggunakan port 3018 dan backend 5105, dengan database salinan `cms_main_correction`. Database snapshot acuan tidak dimutasi oleh pengujian. Pengujian meliputi API nyata, drag mouse lintas iframe, draf/publikasi, undo, konflik versi, kegagalan pratinjau, artikel dengan terjemahan manual, video vertikal, akun Superadmin dan audit. Layanan crawling lokal belum berjalan; News Feed menampilkan kegagalan sumber secara eksplisit.
