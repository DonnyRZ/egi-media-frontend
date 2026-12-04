# Palet CMS

CMS menggunakan satu palet editorial terang. Preferensi sistem dan nilai lama `cms_theme=dark` tidak mengaktifkan dark mode. Layout menormalkan kelas HTML sebelum paint; kontrol tema lama beserta bootstrap/store-nya dihapus agar kartu dan teks tidak kembali bercampur.

Sumber token: `src/app/cms/styles/palette.css`, diimpor sebelum gaya komponen.

| Peran | Warna |
|---|---|
| Area kerja | `#f3f6fa` |
| Kartu/panel/form | `#ffffff` |
| Teks utama | `#17273f` |
| Teks sekunder | `#52637a` |
| Aksen/aksi utama | `#214db4` |
| Sidebar | `#142244`, dengan gradasi navy |
| Batas input | `#7b8ca4` |
| Sukses | `#17663c` |
| Peringatan | `#8c570b` |
| Error | `#b42318` |

Token neutral/slate Tailwind disesuaikan hanya pada `.cms-root`. Teks metadata pada gaya khusus memakai token sekunder yang sama. Statistik dashboard menggunakan aksen biru; warna semantik tetap dipakai untuk status. Native controls menggunakan color-scheme light, dan border invalid mengikuti error pada Input, Select serta Textarea.

Permukaan kontrol, ikon raster ImageGen dan logo asli tetap dipakai. Warna publikasi dan dokumen halaman publik di iframe memiliki ruang lingkup sendiri. Palet ini tidak mengubah tema halaman publik.

Verifikasi menggunakan build produksi dan pemeriksaan browser pada rute CMS, dialog dan formulir, termasuk preferensi dark lama serta viewport mobile. Artefak audit tersimpan di workspace `output/cms-palette/`. Audit warna ini bukan pengganti pengujian end-to-end seluruh operasi bisnis CMS.
