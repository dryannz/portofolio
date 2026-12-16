import { useState } from "react";
import { SheetLabel, SectionHead, Dot, ExternalLink, Tautan } from "./Ui.jsx";
import { kategori } from "../data/proyek.js";
import { useData } from "../data/DataPortofolio.jsx";

export function StatusProyek({ item }) {
  const live = item.status === "live";
  return (
    <span className={`status ${live ? "status-live" : ""}`}>
      {live && <Dot />}
      {live ? "Sudah online" : item.status}
    </span>
  );
}

// Tangkapan layar ditampilkan utuh sesuai ukuran aslinya. Kalau belum ada atau gagal dimuat,
// tampil kotak bergaris silang (tanda gambar belum ada, seperti di gambar kerja).
export function GambarProyek({ item, utama = false }) {
  const [gagal, setGagal] = useState(false);
  const g = item.gambar;

  if (g && !gagal) {
    return (
      <img
        className="project-img"
        src={g.src}
        width={g.lebar}
        height={g.tinggi}
        alt={g.alt}
        decoding="async"
        loading={utama ? "eager" : "lazy"}
        fetchPriority={utama ? "high" : undefined}
        onError={() => setGagal(true)}
      />
    );
  }

  return (
    <div className="shot">
      <span className="shot-tag">{gagal ? "Gambar gagal dimuat" : "Tangkapan layar menyusul"}</span>
      <span className="shot-hint">{gagal ? "Coba muat ulang halaman ini." : item.petunjukGambar}</span>
    </div>
  );
}

// Satu proyek = satu map gambar. Lembar di dalamnya (tangkapan layar) terangkat saat map disorot.
function MapProyek({ item }) {
  return (
    <Tautan className="folder" href={`/proyek/${item.id}`}>
      <span className="folder-back" aria-hidden="true" />
      <span className="folder-tab">{kategori[item.kategori]}</span>
      <span className="folder-sheet" aria-hidden="true">
        {item.gambar ? (
          <img src={item.gambar.src} width={item.gambar.lebar} height={item.gambar.tinggi} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="folder-sheet-empty" />
        )}
      </span>
      <span className="folder-front">
        <span className="project-meta">
          <StatusProyek item={item} />
          {item.matkul && <span>Mata kuliah {item.matkul}</span>}
        </span>
        <h3 className="folder-title">{item.judul}</h3>
        <span className="folder-sum">{item.tujuan}</span>
        <span className="folder-open">Buka map proyek</span>
      </span>
    </Tautan>
  );
}

export default function Proyek() {
  const { proyek } = useData();
  if (proyek.length === 0) return null;
  return (
    <section className="sheet" id="proyek" aria-labelledby="proyek-title">
      <SheetLabel no={3} judul="Lembar proyek" />
      <SectionHead id="proyek-title">Proyek</SectionHead>
      <p className="body section-intro">Pilih satu map untuk melihat tujuan, peran saya, hasil, dan tangkapan layarnya.</p>

      <ul className="folders">
        {proyek.map((p) => (
          <li key={p.id}><MapProyek item={p} /></li>
        ))}
      </ul>

      <p className="more">
        Repositori lain ada di <ExternalLink href="https://github.com/dryannz">github.com/dryannz</ExternalLink>.
      </p>
    </section>
  );
}
