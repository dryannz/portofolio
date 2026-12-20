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

- cPanel otomatis membuat folder `admin.adriyan.my.id` di home. Setelah subdomain jadi, buka **Domains** > **Manage** pada subdomain itu, lalu ubah **Document Root** menjadi `admin.adriyan.my.id/public`.
- Kalau ada pilihan "Share document root", jangan dicentang.

Folder `admin.adriyan.my.id` berada di luar `public_html`. Hanya folder `public` di dalamnya yang bisa dibuka dari internet. Kode, `.env`, dan database tidak bisa diakses dari luar.

### 3. Pastikan PHP 8.4 dan HTTPS aktif

- cPanel > **MultiPHP Manager**: pilih `admin.adriyan.my.id`, set ke PHP 8.4.
- cPanel > **Select PHP Version** > Extensions (kalau menu ini ada): pastikan `pdo_mysql`, `gd`, `fileinfo`, `mbstring`, dan `openssl` tercentang.
- cPanel > **SSL/TLS Status**: pastikan `admin.adriyan.my.id` punya sertifikat. Kalau belum, klik **Run AutoSSL** lalu tunggu beberapa menit.

HTTPS wajib: panel admin hanya mengirim cookie login lewat HTTPS. Tanpa sertifikat, login akan selalu kembali ke halaman Masuk.

### 4. Unggah dan ekstrak

cPanel > **File Manager**:

1. Buka folder home (folder paling atas, yang berisi `public_html`). Jangan masuk ke `public_html`.
2. Masuk ke folder `admin.adriyan.my.id`.
3. **Upload** `portofolio-admin-<tanggal>.zip`.
4. Klik kanan zip > **Extract** ke folder `admin.adriyan.my.id` itu sendiri.
5. Periksa: di dalam `admin.adriyan.my.id` harus langsung ada folder `app`, `public`, `vendor`, dan lain-lain, bukan folder bertingkat lagi.
6. Zip-nya boleh dihapus setelah diekstrak.

### 5. Buat file `.env`

1. Di File Manager, klik **Settings** (kanan atas), centang **Show Hidden Files**.
2. Di folder `admin.adriyan.my.id`, klik **+ File**, beri nama `.env`.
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
- **Gambar sertifikat**: di form sertifikat, unggah file PDF, JPG, PNG, atau WebP. Untuk PDF, halaman pertamanya diubah jadi gambar di browser Anda dulu (ada pratinjaunya), baru dikirim. Periksa pratinjaunya: kalau ada NIK, tanggal lahir, atau alamat, samarkan dulu karena situs ini publik.
- **Nomor, masa berlaku, dan tautan cek keaslian** sertifikat bersifat opsional. Kalau diisi, situs menampilkan tombol "Cek keaslian" dan "Salin nomor" di lampiran sertifikat. Untuk sertifikat BNSP, tautannya `https://bnsp.go.id/check-certification`.

## E. Update kode (otomatis dari GitHub)

Setelah disiapkan sekali, setiap `git push` ke branch `main` langsung memperbarui server. Situs di-build ulang lalu dikirim ke `public_html`. Panel admin dipasangi paket Composer lalu dikirim ke `admin.adriyan.my.id`. Pengiriman memakai lftp lewat FTPS. File kode dan hasil build dikirim ulang setiap deploy, sedangkan folder `vendor` hanya dikirim kalau `composer.lock` berubah (mengeceknya lewat FTP butuh 15 sampai 30 menit). Untuk memaksa, buka **Actions** > **Deploy admin ke cPanel** > **Run workflow**, lalu centang pilihan vendor. File yang dihapus dari repo tidak ikut terhapus di server.

**Yang tidak pernah dikirim atau ditimpa:** `.env`, folder `storage` (log dan sesi login), gambar yang diunggah lewat panel (`public/uploads`), dan `.htaccess` / `.user.ini` / `php.ini` yang diatur cPanel.

### Persiapan (sekali saja)

1. **Buat dua akun FTP** di cPanel, menu **FTP Accounts**:
   - `deploysitus`, dengan Directory **`public_html`**.
   - `deployadmin`, dengan Directory **`admin.adriyan.my.id`**.

   Hapus isian otomatis di kolom Directory dulu, lalu ketik persis seperti di atas. Dengan begitu setiap akun hanya bisa menyentuh foldernya sendiri. Pakai tombol **Password Generator**, lalu simpan password-nya di tempat aman.
2. **Alamat server FTP:** pakai `momoi.kawaiihost.net` (nama server hosting). Sertifikat FTPS terdaftar atas nama itu, jadi koneksinya bisa diperiksa penuh. `ftp.adriyan.my.id` menuju server yang sama, tetapi sertifikatnya tidak cocok dengan nama itu. Nama user lengkapnya berbentuk `deploysitus@adriyan.my.id`.
3. **Isi GitHub Secrets** di setiap repo: buka **Settings**, lalu **Secrets and variables**, lalu **Actions**, lalu **New repository secret**.

   | Secret | Repo `portofolio` | Repo `admin-portoflio` |
   |---|---|---|
   | `FTP_SERVER` | `momoi.kawaiihost.net` | `momoi.kawaiihost.net` |
   | `FTP_USERNAME` | `deploysitus@adriyan.my.id` | `deployadmin@adriyan.my.id` |
   | `FTP_PASSWORD` | password akun deploysitus | password akun deployadmin |

4. **Push folder `.github`** di kedua repo, lalu pantau tab **Actions** di GitHub. Deploy biasanya selesai dalam beberapa menit.

### Sehari-hari

- Ubah kode di laptop, lalu jalankan `git add .`, `git commit -m "..."`, dan `git push`. Tunggu tanda centang hijau di tab **Actions**.
- Kalau ada tanda silang merah, klik run-nya untuk melihat langkah mana yang gagal. Server tetap memakai versi sebelumnya.
- Kalau update admin menambah migrasi database, buka panel admin, menu **Status**, lalu tekan **Perbarui database**.
- Deploy juga bisa dijalankan ulang tanpa push: tab **Actions**, pilih workflow, lalu **Run workflow**.
- **Aturan halaman situs** (`public/.htaccess`) tidak ikut dikirim, karena file di server juga berisi baris PHP dari cPanel. Kalau aturannya diubah, salin perubahannya manual ke `public_html/.htaccess`, dan biarkan baris cPanel tetap ada.

## F. Kalau ada masalah

| Gejala | Cek |
|---|---|
| Halaman admin "500 Server Error" | Buka `admin.adriyan.my.id/storage/logs/laravel.log` di File Manager, lihat baris error terakhir. Biasanya data database di `.env` salah. |
| `/setup` menampilkan 404 | Token di alamat tidak sama dengan `SETUP_TOKEN` di `.env`, atau `.env` belum dibuat. |
| Login selalu kembali ke halaman Masuk | HTTPS belum aktif untuk `admin.adriyan.my.id` (langkah B3). |
| Gambar gagal diunggah | Ekstensi `gd` belum aktif, atau folder `admin.adriyan.my.id/public/uploads/proyek` tidak bisa ditulis (izin folder harus 755). |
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
