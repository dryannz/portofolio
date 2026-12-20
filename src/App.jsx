import { useLayoutEffect } from "react";
import { Topbar, Hero, Profil, Pengalaman, Kontak, Footer } from "./components/Sections.jsx";
import { Sertifikat } from "./components/Sertifikat.jsx";
import Proyek from "./components/Proyek.jsx";
import ProyekDetail from "./components/ProyekDetail.jsx";
import Keahlian from "./components/Keahlian.jsx";
import { CursorCoords, Tautan } from "./components/Ui.jsx";
import { useLokasi } from "./hooks/useLokasi.js";
import { profil } from "./data/profil.js";
import { useData } from "./data/DataPortofolio.jsx";

function Beranda() {
  return (
    <>
      <Hero />
      <Profil />
      <Proyek />
      <Keahlian />
      <Pengalaman />
      <Sertifikat />
      <Kontak />
    </>
  );
}

function TidakAda() {
  return (
    <section className="sheet page-missing" aria-labelledby="judul-halaman">
      <h1 id="judul-halaman" className="project-title">Halaman ini tidak ada</h1>
      <p className="body">Alamatnya mungkin salah ketik. Semua isi portofolio ada di beranda.</p>
      <Tautan className="btn btn-primary" href="/">Ke beranda</Tautan>
    </section>
  );
}

export default function App() {
  const { path, hash, jenis } = useLokasi();
  const { proyek, keadaan } = useData();
  const cocok = path.match(/^\/proyek\/([^/]+)\/?$/);
  const beranda = path === "/" || path === "/index.html";
  const idProyek = cocok ? decodeURIComponent(cocok[1]) : null;

  // Judul tab. Ikut diperbarui saat data API datang (misal judul proyek diubah di admin).
  useLayoutEffect(() => {
    const p = idProyek && proyek.find((x) => x.id === idProyek);
    const memuat = idProyek && !p && keadaan === "memuat";
    document.title = beranda ? `${profil.nama} | Portofolio` : p ? `${p.judul} | ${profil.nama}` : memuat ? `Memuat proyek | ${profil.nama}` : `Tidak ditemukan | ${profil.nama}`;
  }, [beranda, idProyek, proyek, keadaan]);

  // Posisi scroll hanya diatur saat halaman berganti, bukan saat data API datang.
  useLayoutEffect(() => {
    const simpanan = window.history.state?.scroll;
    if (jenis === "kembali" && typeof simpanan === "number") {
      window.scrollTo({ top: simpanan, behavior: "instant" });
    } else if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    } else if (jenis !== "awal") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [path, hash, jenis]);

  return (
    <>
      <a className="skip" href={beranda ? "#proyek" : "#isi"}>{beranda ? "Langsung ke proyek" : "Langsung ke isi"}</a>
      <Topbar beranda={beranda} />
      <main id={beranda ? "top" : "isi"}>
        {beranda ? <Beranda /> : idProyek ? <ProyekDetail key={idProyek} id={idProyek} /> : <TidakAda />}
      </main>
      <Footer />
      <CursorCoords />
    </>
  );
}
