# Panduan unggah ke cPanel

Ada dua bagian yang diunggah:

| Bagian | Alamat | Folder di laptop | Isi |
|---|---|---|---|
| Situs portofolio (React) | adriyan.my.id | `D:\Adriyan\portofolio` | Halaman yang dilihat HRD |
| Panel admin (Laravel) | admin.adriyan.my.id | `D:\Adriyan\portofolio-admin` | Form untuk mengubah proyek, pengalaman, sertifikat, status |

Situs membaca isinya dari `https://admin.adriyan.my.id/api/portofolio`. Kalau panel admin sedang mati, situs tetap tampil memakai data bawaan (data saat situs terakhir di-build), jadi tidak pernah kosong.

Semua langkah di bawah memakai File Manager cPanel, tanpa Terminal.

---

## A. Siapkan paket di laptop

Jalankan di PowerShell, satu per satu:

```powershell
cd D:\Adriyan\portofolio
```

```powershell
npm run build
```

```powershell
cd D:\Adriyan\portofolio-admin
```

```powershell
php alat\buat-paket.php
```

Hasilnya ada di `D:\Adriyan\portofolio-admin\paket\`:

- `portofolio-admin-<tanggal>.zip`: panel admin lengkap dengan `vendor/` (sekitar 8 MB). Tidak berisi `.env`, jadi aman diekstrak ulang saat update.
- `situs-<tanggal>.zip`: isi folder `dist` situs React.

Pertama kali dijalankan, skrip juga membuat `D:\Adriyan\portofolio-admin\.env.produksi`. File ini berisi kunci rahasia (`APP_KEY` dan `SETUP_TOKEN`). Jangan dibagikan ke siapa pun dan jangan diunggah ke GitHub.

---

## B. Pasang panel admin (sekali saja)

### 1. Buat database MySQL

cPanel > **MySQL Database Wizard**:

1. Buat database, misalnya `porto`. cPanel menambahkan awalan nama akun, jadi nama lengkapnya seperti `namaakun_porto`.
2. Buat user database dan password-nya.
3. Beri user itu **ALL PRIVILEGES** ke database tadi.

Catat nama database lengkap, nama user lengkap, dan password-nya. Ketiganya dipakai di langkah 5.

### 2. Buat subdomain

cPanel > **Domains** (atau **Subdomains** di cPanel lama) > buat `admin.adriyan.my.id`.

- Document root: `portofolio-admin/public`
- Kalau ada pilihan "Share document root", jangan dicentang.

Folder `portofolio-admin` sengaja berada di luar `public_html`. Hanya folder `public` di dalamnya yang bisa dibuka dari internet. Kode, `.env`, dan database tidak bisa diakses dari luar.

### 3. Pastikan PHP 8.4 dan HTTPS aktif

- cPanel > **MultiPHP Manager**: pilih `admin.adriyan.my.id`, set ke PHP 8.4.
- cPanel > **Select PHP Version** > Extensions (kalau menu ini ada): pastikan `pdo_mysql`, `gd`, `fileinfo`, `mbstring`, dan `openssl` tercentang.
- cPanel > **SSL/TLS Status**: pastikan `admin.adriyan.my.id` punya sertifikat. Kalau belum, klik **Run AutoSSL** lalu tunggu beberapa menit.

HTTPS wajib: panel admin hanya mengirim cookie login lewat HTTPS. Tanpa sertifikat, login akan selalu kembali ke halaman Masuk.

### 4. Unggah dan ekstrak

cPanel > **File Manager**:

1. Buka folder home (folder paling atas, yang berisi `public_html`). Jangan masuk ke `public_html`.
2. Buat folder `portofolio-admin`, lalu masuk ke folder itu.
3. **Upload** `portofolio-admin-<tanggal>.zip`.
4. Klik kanan zip > **Extract** ke folder `portofolio-admin` itu sendiri.
5. Periksa: di dalam `portofolio-admin` harus langsung ada folder `app`, `public`, `vendor`, dan lain-lain, bukan folder bertingkat lagi.
6. Zip-nya boleh dihapus setelah diekstrak.

### 5. Buat file `.env`

1. Di File Manager, klik **Settings** (kanan atas), centang **Show Hidden Files**.
2. Di folder `portofolio-admin`, klik **+ File**, beri nama `.env`.
3. Klik kanan `.env` > **Edit**. Buka `D:\Adriyan\portofolio-admin\.env.produksi` di laptop dengan Notepad, salin semua isinya, lalu tempel.
4. Ganti tiga baris ini dengan data dari langkah 1:
   ```
   DB_DATABASE=namaakun_porto
   DB_USERNAME=namaakun_user
   DB_PASSWORD=passwordnya
   ```
   Kalau password mengandung tanda `#` atau spasi, apit dengan tanda kutip: `DB_PASSWORD="pass#word"`.
5. **Save Changes**.

### 6. Jalankan pemasangan pertama

Buka di browser (ganti bagian akhirnya dengan nilai `SETUP_TOKEN` dari `.env.produksi`):

```
https://admin.adriyan.my.id/setup?token=ISI_SETUP_TOKEN
```

Halaman ini membuat tabel database, mengisi data portofolio awal (4 proyek, 4 pengalaman, 6 sertifikat, status), lalu menampilkan form **Buat akun admin**. Isi nama, email, dan password (minimal 10 karakter). Setelah akun dibuat, Anda langsung masuk ke panel dan halaman `/setup` terkunci permanen.

### 7. Cek

- `https://admin.adriyan.my.id/api/portofolio` menampilkan data JSON.
- `https://admin.adriyan.my.id` membuka halaman Masuk.

---

## C. Pasang situs portofolio

cPanel > **File Manager** > `public_html`:

1. Kalau sudah ada file `.htaccess` di `public_html`, unduh dulu sebagai cadangan, lalu buka isinya. Kalau ada baris buatan cPanel (misalnya diawali `# php -- BEGIN cPanel-generated handler`), simpan baris-baris itu: setelah ekstrak, tempelkan lagi di bagian paling bawah `.htaccess` yang baru.
2. **Upload** `situs-<tanggal>.zip` ke `public_html`, klik kanan > **Extract**.
3. Periksa: `index.html`, `assets/`, `gambar/`, `CV_Adriyan.pdf`, dan `.htaccess` berada langsung di `public_html`.
4. Hapus zip-nya.
5. Jangan menghapus folder lain di `public_html` (misalnya folder situs cvjayagasindo kalau ada di sana).

Cek `https://adriyan.my.id`, lalu buka salah satu proyek dan tekan F5 di halaman proyek itu. Halaman harus tetap tampil (itu tugas `.htaccess`).

---

## D. Sehari-hari

- **Mengubah isi** (proyek, gambar, pengalaman, sertifikat, status): cukup lewat `https://admin.adriyan.my.id`. Situs langsung ikut berubah saat dibuka ulang. Tidak perlu build atau unggah apa pun.
- **Menyembunyikan** lebih aman daripada menghapus: data tetap tersimpan dan bisa ditampilkan lagi.
- **Gambar proyek**: unggah JPG, PNG, atau WebP sampai 5 MB. Panel mengubahnya ke WebP dan mengecilkannya ke lebar 1600 piksel. Gambar tampil utuh di situs, tidak dipotong.

## E. Update kode

- **Panel admin berubah** (fitur baru): jalankan langkah A, unggah zip admin yang baru ke `portofolio-admin`, ekstrak, pilih timpa. `.env` dan gambar yang sudah diunggah tidak ikut tertimpa. Kalau update itu mengubah struktur database, buka menu **Status** di panel admin dan tekan **Perbarui database**.
- **Tampilan situs berubah**: jalankan langkah A, lalu ulangi bagian C (cadangkan baris cPanel di `.htaccess` lagi kalau ada).

## F. Kalau ada masalah

| Gejala | Cek |
|---|---|
| Halaman admin "500 Server Error" | Buka `portofolio-admin/storage/logs/laravel.log` di File Manager, lihat baris error terakhir. Biasanya data database di `.env` salah. |
| `/setup` menampilkan 404 | Token di alamat tidak sama dengan `SETUP_TOKEN` di `.env`, atau `.env` belum dibuat. |
| Login selalu kembali ke halaman Masuk | HTTPS belum aktif untuk `admin.adriyan.my.id` (langkah B3). |
| Gambar gagal diunggah | Ekstensi `gd` belum aktif, atau folder `portofolio-admin/public/uploads/proyek` tidak bisa ditulis (izin folder harus 755). |
| Situs tidak ikut berubah | Buka `https://admin.adriyan.my.id/api/portofolio`. Kalau itu error, situs sedang memakai data bawaan. |
| Halaman proyek 404 saat di-refresh | `.htaccess` situs tidak ada di `public_html` (bagian C). |

Untuk melihat detail error sementara, ubah `APP_DEBUG=false` menjadi `APP_DEBUG=true` di `.env`, buka halamannya, lalu **kembalikan ke false**. Mode debug memperlihatkan isi `.env` ke siapa pun yang membuka halaman error.

---

## Menjalankan di laptop

Panel admin di laptop memakai database SQLite dan port 8010 (port 8000 di laptop ini sudah dipakai program PHP lain):

```powershell
cd D:\Adriyan\portofolio-admin
```

```powershell
php artisan serve --port=8010
```

Situs React di terminal lain:

```powershell
cd D:\Adriyan\portofolio
```

```powershell
npm run dev
```

Situs di laptop otomatis membaca `http://127.0.0.1:8010` (diatur di `.env.development`). Akun uji lokal tercatat di `D:\Adriyan\portofolio-admin\.akun-lokal` dan hanya berlaku di laptop.
