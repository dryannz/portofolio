import { Component, Suspense, lazy, useRef, useState } from "react";
import BoltDrawing from "./BoltDrawing.jsx";
import { SheetLabel, SectionHead } from "./Ui.jsx";
import { useInView } from "../hooks/useMotion.js";
import { keahlian } from "../data/riwayat.js";

// Three.js cukup besar, jadi baru diunduh saat pengunjung mendekati bagian ini.
const Bolt3D = lazy(() => import("./Bolt3D.jsx"));

// Kalau file model gagal diunduh (misal koneksi putus), tampilkan gambar 2D.
class Cadangan extends Component {
  state = { gagal: false };
  static getDerivedStateFromError() { return { gagal: true }; }
  render() { return this.state.gagal ? this.props.fallback : this.props.children; }
}

function GambarCadangan({ pesan }) {
  return (
    <div className="bolt3d bolt3d-fallback">
      <BoltDrawing />
      <p className="bolt-note">{pesan}</p>
    </div>
  );
}

export default function Keahlian() {
  const [viewRef, dekat] = useInView({ rootMargin: "400px 0px", threshold: 0 });
  const [aktif, setAktif] = useState(null);
  const [bongkar, setBongkar] = useState(false);
  const [webglGagal, setWebglGagal] = useState(false);
  const api = useRef(null);

  const onKey = (e) => {
    const langkah = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (!langkah || !api.current) return;
    e.preventDefault();
    api.current.putar(langkah[0], langkah[1]);
  };

  const bernomor = keahlian.filter((k) => k.bagian);
  const lainnya = keahlian.filter((k) => !k.bagian);
  const cadangan = <GambarCadangan pesan="Model 3D tidak bisa ditampilkan di perangkat ini, jadi yang tampil gambar 2D." />;

  return (
    <section className="sheet" id="keahlian" aria-labelledby="keahlian-title">
      <SheetLabel no={4} judul="Daftar material" />
      <SectionHead id="keahlian-title">Keahlian</SectionHead>

      <div className="skills-grid">
        <figure className="viewer" ref={viewRef}>
          <div
            className="viewer-stage"
            tabIndex={0}
            role="group"
            aria-label="Model 3D baut. Tombol panah untuk memutar."
            onKeyDown={onKey}
          >
            {webglGagal ? cadangan : !dekat ? (
              <GambarCadangan pesan="Memuat model 3D" />
            ) : (
              <Cadangan fallback={cadangan}>
                <Suspense fallback={<GambarCadangan pesan="Memuat model 3D" />}>
                  <Bolt3D
                    aktif={aktif}
                    onAktif={setAktif}
                    bongkar={bongkar}
                    onSiap={(a) => { api.current = a; }}
                    onGagal={() => setWebglGagal(true)}
                  />
                </Suspense>
              </Cadangan>
            )}
          </div>

          <figcaption className="viewer-bar">
            <span className="viewer-hint">Seret untuk memutar. Arahkan kursor atau ketuk satu bagian untuk melihat keahliannya.</span>
            <span className="viewer-actions">
              <button type="button" className="btn btn-small btn-line" onClick={() => api.current?.reset()} disabled={webglGagal}>
                Atur ulang
              </button>
              <button type="button" className="btn btn-small btn-primary" aria-pressed={bongkar} onClick={() => setBongkar((b) => !b)} disabled={webglGagal}>
                {bongkar ? "Rakit baut" : "Bongkar baut"}
              </button>
            </span>
          </figcaption>
        </figure>

        <ol className="parts">
          {bernomor.map((k) => (
            <li
              key={k.bagian}
              className={aktif === k.bagian ? "is-active" : ""}
              onMouseEnter={() => setAktif(k.bagian)}
              onMouseLeave={() => setAktif(null)}
            >
              <span className="balloon" aria-hidden="true">{k.bagian}</span>
              <div>
                <p className="part-name">{k.judul}<span className="part-of">{k.komponen}</span></p>
                <p className="part-items">{k.isi}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Keahlian yang tidak punya bagian di model baut: tabel selebar halaman,
          dengan nomor lanjutan seperti daftar material di gambar kerja. */}
      <div className="skills-more">
        <h3 className="skills-more-title">Keahlian lain</h3>
        <dl className="skills skills-bom">
          {lainnya.map((k, i) => (
            <div key={k.judul}>
              <dt><span className="bom-no" aria-hidden="true">{bernomor.length + i + 1}</span>{k.judul}</dt>
              <dd>{k.isi}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
