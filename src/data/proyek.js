// Tambah proyek baru cukup dengan menambah satu objek ke daftar ini.
//
// id: dipakai sebagai alamat halaman, misal id "yoko" -> adriyan.my.id/proyek/yoko
// gambar: taruh file di folder public/gambar/, lalu isi src, lebar, dan tinggi aslinya (piksel).
//         Kalau belum ada gambar, isi null dan tulis petunjukGambar.
// kategori: "web", "mobile", atau "ai" (ditulis di tab map proyek).
// status: "live" untuk proyek yang bisa dibuka online, selain itu tulis apa adanya.
// repoTim: true kalau repo ada di akun orang lain (proyek kelompok).

export const kategori = {
  web: "Aplikasi web",
  mobile: "Aplikasi mobile",
  ai: "AI dan data",
};

export const proyek = [
  {
    id: "jayagasindo",
    judul: "Sistem operasional CV. Mandiri Jaya Gasindo Engineering",
    kategori: "web",
    status: "live",
    matkul: null,
    tujuan:
      "Satu sistem untuk katalog, permintaan penawaran (RFQ), dan dokumen kerja supplier gas industri.",
    peran:
      "Merancang basis data dan membangun web company profile, katalog dengan keranjang RFQ, serta panel admin.",
    hasil:
      "Alur quotation, PO, work order, surat jalan, dan invoice dalam satu sistem, ditambah stok dan akses khusus teknisi.",
    stack: ["Laravel", "MySQL", "Blade"],
    gambar: { src: "/gambar/jayagasindo.webp", lebar: 1200, tinggi: 815, alt: "Halaman beranda situs CV. Mandiri Jaya Gasindo Engineering" },
    demo: "https://cvjayagasindo.adriyan.my.id",
    repo: "https://github.com/dryannz/ProjectCVJayaGasindo",
  },
  {
    id: "deteksi-jalan",
    judul: "Deteksi kerusakan jalan tol",
    kategori: "ai",
    status: "Prototipe",
    matkul: "Sistem Cerdas",
    tujuan: "Mendeteksi lubang (pothole) dan retak (crack) dari foto jalan tol.",
    peran: "Mengolah dataset, melatih model deteksi OBB, lalu menguji akurasinya.",
    hasil: "Prototipe dengan akurasi sekitar 60%, laporan pengujian, dan antarmuka web untuk unggah foto.",
    stack: ["Python", "YOLO OBB", "Flask"],
    gambar: { src: "/gambar/deteksi-jalan.webp", lebar: 1200, tinggi: 675, alt: "Foto jalan tol dari dalam mobil dengan kotak deteksi pothole 87,8%" },
    repo: "https://github.com/dryannz/project-deteksi-jalan",
  },
  {
    id: "yoko",
    judul: "Digitalisasi IKM PT Yoko Fasteners Indonesia",
    kategori: "web",
    status: "Tugas besar",
    matkul: "Manajemen Basis Data",
    tujuan: "Menyatukan PO, invoice, dan surat jalan pabrik baut dalam satu basis data.",
    peran: "Survei lapangan, mengolah dan memvisualisasikan data, merancang skema basis data.",
    hasil: "Aplikasi web yang mengintegrasikan ketiga dokumen tersebut.",
    stack: ["PHP", "MySQL"],
    gambar: null,
    petunjukGambar: "Belum ada gambar. Tambahkan screenshot halaman PO atau cetak surat jalan.",
    repo: "https://github.com/dryannz/tubes-mbd",
  },
  {
    id: "booking-servis",
    judul: "Aplikasi booking servis kendaraan",
    kategori: "mobile",
    status: "Prototipe",
    matkul: "Praktikum Pemrograman Aplikasi Bergerak",
    tujuan: "Booking servis dan memantau status servis kendaraan dari HP.",
    peran: "Merancang antarmuka dan membangun fitur booking serta monitoring status servis.",
    hasil: "Prototipe aplikasi mobile untuk bengkel otomotif.",
    stack: ["Kotlin", "Android"],
    gambar: null,
    petunjukGambar: "Belum ada gambar. Tambahkan 2 sampai 3 tangkapan layar aplikasi.",
    // Repo kelompok di akun ndymzrh. Kalau kepemilikan repo sudah dipindah ke akun dryannz,
    // ganti link ini dan hapus baris repoTim.
    repo: "https://github.com/ndymzrh/Project-PAB-UTS",
    repoTim: true,
  },
];
