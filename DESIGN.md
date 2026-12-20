# Arah desain portofolio Adriyan

Baca ini sebelum mengubah tampilan, supaya perubahan baru tetap satu bahasa.

**Design Read:** portofolio pribadi untuk HRD dan pembimbing prakerin di perusahaan industri dan IT, dengan bahasa visual gambar kerja (cyanotype) yang bisa dipegang dan digerakkan. Dial ENERGY 3 / RHYTHM 2 / MOTION 3.

- ENERGY 3: dua benda yang bisa dimainkan (tag nama di hero, baut 3D di Keahlian). Sisanya tetap tenang.
- RHYTHM 2: tiap bagian punya bentuk sendiri (map proyek, penampil baut + daftar material, timeline, daftar sertifikat, daftar kontak) tanpa jadi kacau.
- MOTION 3: parallax di hero, garis yang tergambar saat masuk layar, tag yang berayun, baut yang bisa dibongkar. Semua gerakan otomatis mati kalau pengunjung memilih "kurangi gerakan".

## Warna

| Token | Hex | Peran |
|---|---|---|
| Kertas biru | `#0b2238` | Latar. Kertas cetak biru (cyanotype) memang biru tua, jadi tema gelap ini punya alasan, bukan sekadar "biar kelihatan tech". |
| Kertas terangkat | `#0f2b46` | Latar kartu proyek, tag nama, dan penampil baut. |
| Tinta kapur | `#eaf2fb` | Teks utama dan garis benda di gambar. |
| Tinta pudar | `#b4cce6` / `#8fabc9` | Teks pendukung dan keterangan. Kontras keduanya terhadap latar di atas 4,5:1. |
| Amber | `#f5a524` | Satu-satunya aksen: tombol utama, garis sumbu, penanda bagian baut, paku tag, nomor lembar, filter aktif, cincin fokus. Diambil dari warna garis sumbu di gambar teknik. |

Hijau `#4ade80` hanya dipakai sebagai lampu status (proyek online, sedang mencari prakerin).

## Huruf

- **Barlow Condensed** untuk nama, judul bagian, label lembar, dan angka di gambar. Huruf ini terinspirasi dari pelat nomor dan rambu jalan raya California, jadi cocok dengan jurusan otomotif dan proyek deteksi jalan.
- **IBM Plex Sans** untuk teks isi. Dibuat oleh IBM, bernuansa teknik, tapi tetap enak dibaca dalam paragraf panjang.
- Font di-host sendiri lewat paket `@fontsource`, tidak memanggil Google Fonts, jadi tidak ada request ke pihak ketiga saat halaman dibuka.

## Interaksi

| Bagian | Apa yang terjadi | Kenapa |
|---|---|---|
| Hero | Tag nama tergantung pada paku dan kawat. Bisa ditarik dan dilempar, lalu berayun kembali. Label penunjuk "Seret tag ini" (panah amber) di bawah tag, hilang setelah tag pertama kali diseret. Tombol "Goyangkan tag" untuk keyboard, baru terlihat saat difokus dengan Tab. | Tag identitas seperti kartu magang di pabrik. Momen pertama yang bisa dipegang. |
| Hero | Parallax tiga lapis: garis konstruksi paling lambat, teks, lalu tag. Dimatikan untuk teks dan tag di layar satu kolom supaya tidak menimpa kotak judul. | Memberi kedalaman tanpa menambah hiasan baru. |
| Proyek | Tiap proyek berupa map gambar dengan tab jenis proyek. Saat disorot (mouse atau keyboard), lembar tangkapan layar di dalamnya terangkat. Klik membuka halaman proyek sendiri (`/proyek/<id>`). | Beranda tetap ringkas, detail proyek punya ruang untuk gambar utuh. Map arsip adalah benda yang akrab di ruang gambar. |
| Keahlian | Baut 3D (Three.js) yang bisa diputar, disorot per bagian (kursor atau ketukan), dibongkar, dan diatur ulang. Tombol panah memutar baut saat penampil difokuskan. | Empat bagian baut = empat bidang keahlian. Nomor penanda di model sama dengan nomor di daftar. Keahlian lain ada di tabel material selebar halaman di bawahnya, nomornya melanjutkan (5 dan seterusnya), supaya kolom kanan setinggi model baut. |
| Sertifikat | Baris yang punya gambar bertuliskan "Lihat lampiran" dan bisa diklik seluruhnya. Lampiran terbuka sebagai lembar di atas halaman (`<dialog>` bawaan browser): gambar utuh di bingkai dengan tanda sudut, kotak judul berisi penerbit, tahun terbit, masa berlaku, dan nomor, tombol "Cek keaslian di <domain penerbit>", "Salin nomor", dan "Buka gambar ukuran penuh". Pindah lampiran dengan tombol Sebelumnya/Berikutnya atau panah kiri/kanan; tutup dengan Tutup, Esc, atau klik di area gelap. Fokus kembali ke baris yang dibuka. Selama gambar dimuat atau kalau gagal, tempatnya berupa kotak bergaris silang. Kalau browser menolak akses clipboard, nomornya ditandai supaya bisa disalin manual. Baris tanpa gambar tapi punya tautan cek menampilkan link "Cek keaslian" saja. | Sertifikat yang bisa dilihat dan dicek ke penerbitnya lebih dipercaya daripada sekadar daftar nama. Kotak judul dan tanda sudut memakai motif yang sudah ada, gerakannya hanya fade singkat karena ini alat baca. |
| Semua bagian | Garis ukur di judul, bingkai kartu proyek, garis waktu, dan kotak judul tergambar sekali saat masuk layar. | Seperti gambar kerja yang sedang dibuat. Hanya garis yang bergerak, isinya tidak meluncur atau memantul. |
| Seluruh halaman | Koordinat kursor X/Y di pojok kanan bawah (hanya di perangkat dengan mouse). | Ciri meja gambar CAD. |

Three.js baru dimuat saat bagian Keahlian hampir terlihat. Kalau WebGL gagal, yang tampil adalah gambar baut statis (SVG) dengan pesan singkat.

## Halaman

- **Beranda** (`/`): semua bagian, proyek ditampilkan sebagai map.
- **Halaman proyek** (`/proyek/<id>`): judul, status, tangkapan layar utuh sesuai rasio aslinya (tidak dipotong), tujuan, peran, hasil, teknologi, link, dan proyek berikutnya.
- Alamat yang tidak dikenal menampilkan pesan "tidak ditemukan" dengan link kembali.
- Pindah halaman memakai router kecil buatan sendiri (`src/hooks/useLokasi.js`), tanpa library. Tombol Back browser kembali ke posisi scroll sebelumnya.
- Karena alamatnya bertingkat, `base` di `vite.config.js` adalah `/` dan `public/.htaccess` mengarahkan alamat seperti `/proyek/yoko` ke `index.html`. Situs harus diunggah ke akar `public_html`.

## Motif

- **Garis ukur** (garis tipis dengan dua kaki di ujungnya) dipakai di atas nama dan di samping setiap judul bagian. Ini motif yang diulang di seluruh halaman.
- **Label lembar** ("Lembar 01 Profil umum" sampai "Lembar 07 Kontak"). Ditulis huruf kapital dengan jarak huruf lebar. *Pengecualian atas pilihan pemilik:* aturan antislop R-06 biasanya menolak label kapital, tetapi pemilik memilih mempertahankannya (dan koordinat kursor) sebagai ciri gambar kerja. Nomor di menu dan kode proyek P-01 tetap tidak dipakai.
- **Kotak judul** di pojok kanan bawah hero, rapat di bawah konten (bukan melayang jauh), meniru kotak judul gambar kerja, berisi identitas dan status.
- **Kotak bergaris silang** dipakai sebagai tanda gambar belum ada (foto di tag, tangkapan layar proyek yang belum ada), sama seperti konvensi gambar teknik.
- **Grid latar** meniru kertas gambar. Ini satu-satunya tekstur, dan alasannya adalah identitas gambar kerja di atas.
- **Bayangan** hanya ada di tag nama, karena tag itu memang melayang di atas kertas.
- **Logo** (dipilih pemilik, varian C): huruf A amber di kotak biru tua, garis tengahnya diganti mur segi enam berlubang, dengan jalur sirkuit terukir di kedua kaki. Mur mewakili industri otomotif, jalur mewakili sistem informasi. Dipakai sebagai ikon tab situs dan panel admin. File sumber ada di folder `logo/` (SVG dan PNG 512 px), versi besar memakai bingkai dan tanda sudut gambar kerja.

## Yang sengaja tidak dipakai

- Badge berbentuk pil di atas nama, nomor 01 sampai 07 di menu, kode proyek.
- Deretan angka besar dengan efek hitung naik.
- Animasi muncul-meluncur di tiap elemen dan titik yang berkedip terus.
- Logo atau foto yang belum pernah diminta. Foto di tag adalah foto yang diberikan pemilik (`public/gambar/foto-adriyan.webp`).

## Aturan isi

- Semua angka dan klaim diambil dari CV. Jangan menambah angka yang tidak bisa dibuktikan.
- Gambar proyek harus tangkapan layar asli, disimpan di `public/gambar/` sebagai WebP. Kalau belum ada, biarkan kotak bergaris silang.
- Repo yang bukan milik akun sendiri ditandai "repo tim" (`repoTim: true` di data proyek).
- Tanpa em dash (tanda pisah panjang) di teks.

## Data dan panel admin

- Isi proyek, pengalaman, sertifikat, dan status diatur dari panel admin Laravel di `admin.adriyan.my.id` (folder `D:\Adriyan\portofolio-admin`). Situs membacanya dari `/api/portofolio` lewat `src/data/DataPortofolio.jsx`.
- Urutan sumber data: salinan terakhir dari API yang tersimpan di browser pengunjung, lalu data API terbaru. Kalau API gagal, situs memakai data bawaan di `src/data/` (cadangan), jadi situs tidak pernah kosong.
- Bagian yang semua isinya disembunyikan di admin tidak tampil, dan menunya ikut hilang. Status yang dikosongkan menghilang dari tag nama dan kotak judul.
- Halaman proyek yang belum ada di data cadangan menampilkan "Memuat proyek" sampai API menjawab, baru kemudian "tidak ditemukan".
- Gambar sertifikat disimpan di `public/uploads/sertifikat` di server admin. Form admin menerima PDF: halaman pertamanya diubah jadi JPEG di browser dengan pdf.js (`public/js/pdfjs`, dimuat hanya saat PDF dipilih), jadi server tetap hanya menerima gambar.
- Cara unggah ada di `PANDUAN-UNGGAH.md`.

### Tampilan panel admin

Reading this as: alat kerja pribadi untuk satu orang (pemilik situs), bahasa visual sama dengan situs tetapi tenang, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

- Warna: biru kertas gambar dan amber yang sama dengan situs, supaya admin terasa satu keluarga dengan situsnya. Amber hanya untuk tombol utama dan fokus keyboard.
- Huruf: Barlow Condensed untuk judul halaman dan IBM Plex Sans untuk isi, sama dengan situs, disimpan sendiri di `public/fonts`.
- Tata letak: satu kolom, daftar bernomor (urutannya memang urutan tampil di situs, jadi nomor di sini bermakna), tombol aksi di kanan tiap baris.
- Motif: garis ukur di samping judul halaman, diambil dari situs. Tanpa grid latar, tanpa label lembar, tanpa animasi: ini alat kerja, bukan halaman pamer.
- Hapus selalu lewat konfirmasi yang menyarankan Sembunyikan sebagai pilihan yang bisa dibatalkan.
