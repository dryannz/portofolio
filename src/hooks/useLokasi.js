import { useEffect, useState } from "react";

// Router kecil tanpa library: cukup untuk dua jenis halaman (beranda dan halaman proyek).
// Pindah halaman memakai History API, jadi alamatnya rapi (adriyan.my.id/proyek/yoko).

const baca = (jenis) => ({ path: window.location.pathname, hash: window.location.hash, jenis });
const EVENT = "lokasi-berubah";

export function useLokasi() {
  const [lokasi, setLokasi] = useState(() => baca("awal"));

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    const tombolKembali = () => setLokasi(baca("kembali"));
    const pindahBiasa = () => setLokasi(baca("maju"));
    window.addEventListener("popstate", tombolKembali);
    window.addEventListener(EVENT, pindahBiasa);
    return () => {
      window.removeEventListener("popstate", tombolKembali);
      window.removeEventListener(EVENT, pindahBiasa);
    };
  }, []);

  return lokasi;
}

export function pindah(href) {
  const url = new URL(href, window.location.origin);
  // Simpan posisi scroll halaman ini, supaya tombol Back browser kembali ke tempat yang sama.
  window.history.replaceState({ ...window.history.state, scroll: window.scrollY }, "");
  window.history.pushState({}, "", url.pathname + url.hash);
  window.dispatchEvent(new Event(EVENT));
}
