import { proyek } from "./proyek.js";
import { pengalaman, sertifikat } from "./riwayat.js";
import { profil } from "./profil.js";

// Data cadangan: isi situs saat terakhir di-build. Dipakai kalau panel admin (API) belum
// bisa dihubungi, supaya situs tidak pernah kosong.
export const CADANGAN = {
  status: profil.status,
  proyek,
  pengalaman,
  sertifikat,
};

const API = import.meta.env.VITE_API_URL;
const KUNCI_CACHE = "portofolio-data-v1";
const BATAS_WAKTU = 6000; // ms

// Data terakhir dari API yang tersimpan di browser pengunjung: halaman langsung tampil
// dengan isi terbaru yang pernah dilihat, lalu diperbarui di belakang layar.
export function bacaCache() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI_CACHE));
    return valid(data) ? data : null;
  } catch {
    return null;
  }
}

function valid(d) {
  return d && Array.isArray(d.proyek) && Array.isArray(d.pengalaman) && Array.isArray(d.sertifikat);
}

export async function ambilDariApi() {
  if (!API) throw new Error("VITE_API_URL belum diisi");
  const batal = new AbortController();
  const timer = setTimeout(() => batal.abort(), BATAS_WAKTU);
  try {
    const res = await fetch(`${API.replace(/\/$/, "")}/api/portofolio`, { signal: batal.signal, cache: "no-cache", headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`API menjawab ${res.status}`);
    const data = await res.json();
    if (!valid(data)) throw new Error("Bentuk data API tidak dikenal");
    try { localStorage.setItem(KUNCI_CACHE, JSON.stringify(data)); } catch { /* penyimpanan penuh atau diblokir */ }
    return data;
  } finally {
    clearTimeout(timer);
  }
}
