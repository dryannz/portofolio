import { useEffect, useRef, useState } from "react";
import { SheetLabel, SectionHead, ExternalLink } from "./Ui.jsx";
import { useData } from "../data/DataPortofolio.jsx";

// Daftar sertifikat. Yang punya gambar bisa dibuka sebagai "lembar lampiran":
// gambar utuh di dalam bingkai, ditemani kotak judul berisi data yang bisa dicek ke penerbitnya.
export function Sertifikat() {
  const { sertifikat } = useData();
  const [dibuka, setDibuka] = useState(null);
  const pemicu = useRef(null);

  if (sertifikat.length === 0) return null;
  const lampiran = sertifikat.filter((s) => s.gambar);

  const buka = (s, e) => {
    pemicu.current = e.currentTarget;
    setDibuka(lampiran.indexOf(s));
  };
  const tutup = () => {
    setDibuka(null);
    pemicu.current?.focus();
  };

  return (
    <section className="sheet" id="sertifikat" aria-labelledby="sertifikat-title">
      <SheetLabel no={6} judul="Sertifikasi" />
      <SectionHead id="sertifikat-title">Sertifikat dan pelatihan</SectionHead>
      <ul className="certs">
        {sertifikat.map((s) => (
          <li key={`${s.tahun}-${s.nama}`}>
            {s.gambar ? (
              <button type="button" className="cert-row cert-open" aria-haspopup="dialog" onClick={(e) => buka(s, e)}>
                <IsiBaris s={s} />
                <span className="cert-more">
                  <IkonLembar />
                  Lihat lampiran
                </span>
              </button>
            ) : (
              <div className="cert-row">
                <IsiBaris s={s} />
                {s.verifikasi && (
                  <ExternalLink className="cert-more" href={s.verifikasi}>
                    Cek keaslian<span className="sr-only"> {s.nama} (tab baru)</span>
                  </ExternalLink>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {dibuka !== null && (
        <LembarLampiran daftar={lampiran} indeks={dibuka} pindah={setDibuka} tutup={tutup} />
      )}
    </section>
  );
}

function IsiBaris({ s }) {
  return (
    <>
      <span className="year">{s.tahun}</span>
      <span className="cert-name">{s.nama}</span>
      <span className="issuer">
        {s.penerbit}
        {s.berlakuSampai && <span className="cert-valid">Berlaku sampai {s.berlakuSampai}</span>}
      </span>
    </>
  );
}

// Lembar kertas kecil dengan sudut terlipat: tanda bahwa baris ini punya lampiran.
function IkonLembar() {
  return (
    <svg className="cert-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M3.5 1.5h6l3 3v10h-9z M9.5 1.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M5.5 8.5h5M5.5 11h3.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function namaDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function LembarLampiran({ daftar, indeks, pindah, tutup }) {
  const dialog = useRef(null);
  const s = daftar[indeks];
  // Status gambar dan "nomor disalin" dicatat bersama alamat/nomornya, jadi otomatis kembali
  // ke keadaan awal saat pindah lampiran (tanpa efek yang bisa kalah cepat dari event load).
  const [muat, setMuat] = useState({ src: null, hasil: null });
  const [salinan, setSalinan] = useState(null);
  const teksNomor = useRef(null);
  const status = muat.src === s.gambar.src ? muat.hasil : "memuat";

  // Tidak ditutup saat dibongkar: elemen yang dilepas dari halaman otomatis keluar dari lapisan atas.
  // (Menutupnya di sini memicu event close, yang di mode pengembangan langsung menutup lampiran lagi.)
  useEffect(() => {
    const d = dialog.current;
    if (!d.open) d.showModal();
  }, []);

  const sebelum = indeks > 0 ? () => pindah(indeks - 1) : null;
  const sesudah = indeks < daftar.length - 1 ? () => pindah(indeks + 1) : null;

  const tombol = (e) => {
    if (e.key === "ArrowLeft" && sebelum) sebelum();
    if (e.key === "ArrowRight" && sesudah) sesudah();
  };

  // Klik di luar lembar (di area gelap) menutup lampiran.
  const klik = (e) => {
    if (e.target === dialog.current) dialog.current.close();
  };

  // Kalau browser menolak akses clipboard (sebagian browser di dalam aplikasi begitu),
  // nomornya ditandai saja supaya pengunjung tinggal menyalinnya sendiri.
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(s.nomor);
      setSalinan({ nomor: s.nomor, hasil: "disalin" });
    } catch {
      const pilihan = window.getSelection();
      const rentang = document.createRange();
      rentang.selectNodeContents(teksNomor.current);
      pilihan.removeAllRanges();
      pilihan.addRange(rentang);
      setSalinan({ nomor: s.nomor, hasil: "ditandai" });
    }
  };
  const hasilSalin = salinan?.nomor === s.nomor ? salinan.hasil : null;

  const domain = s.verifikasi && namaDomain(s.verifikasi);

  return (
    <dialog
      ref={dialog}
      className="lampiran"
      aria-labelledby="lampiran-judul"
      onClose={tutup}
      onKeyDown={tombol}
      onClick={klik}
    >
      <div className="lampiran-lembar">
        <header className="lampiran-atas">
          <span className="sheet-label lampiran-no">
            <span className="sheet-no">Lampiran {indeks + 1} dari {daftar.length}</span>
          </span>
          <button type="button" className="btn btn-line btn-small" onClick={() => dialog.current.close()}>
            Tutup
          </button>
        </header>

        <div className="lampiran-isi">
          <figure
            className={`lampiran-gambar ${status === "gagal" ? "is-gagal" : ""}`}
            style={{ "--rasio": `${s.gambar.lebar} / ${s.gambar.tinggi}` }}
          >
            {status === "gagal" ? (
              <figcaption className="shot-hint">
                Gambar lampiran gagal dimuat. Coba buka langsung lewat tombol "Buka gambar ukuran penuh".
              </figcaption>
            ) : (
              <img
                key={s.gambar.src}
                src={s.gambar.src}
                width={s.gambar.lebar}
                height={s.gambar.tinggi}
                alt={s.gambar.alt}
                decoding="async"
                onLoad={() => setMuat({ src: s.gambar.src, hasil: "siap" })}
                onError={() => setMuat({ src: s.gambar.src, hasil: "gagal" })}
                className={status === "siap" ? "is-siap" : ""}
              />
            )}
            {status === "memuat" && <span className="lampiran-memuat" role="status">Memuat gambar</span>}
          </figure>

          <div className="lampiran-samping">
            <h2 id="lampiran-judul" className="lampiran-judul">{s.nama}</h2>
            <dl className="lampiran-kotak">
              <div>
                <dt>Penerbit</dt>
                <dd>{s.penerbit}</dd>
              </div>
              <div>
                <dt>Terbit</dt>
                <dd>{s.tahun}</dd>
              </div>
              {s.berlakuSampai && (
                <div>
                  <dt>Berlaku sampai</dt>
                  <dd>{s.berlakuSampai}</dd>
                </div>
              )}
              {s.nomor && (
                <div className="lampiran-nomor">
                  <dt>Nomor sertifikat</dt>
                  <dd>
                    <span ref={teksNomor}>{s.nomor}</span>
                    <button type="button" className="link-btn" onClick={salin}>
                      {hasilSalin === "disalin" ? "Nomor disalin" : hasilSalin === "ditandai" ? "Nomor ditandai, tinggal disalin" : "Salin nomor"}
                    </button>
                    <span className="sr-only" role="status">
                      {hasilSalin === "disalin" ? "Nomor sertifikat disalin." : hasilSalin === "ditandai" ? "Nomor sertifikat ditandai, tinggal disalin." : ""}
                    </span>
                  </dd>
                </div>
              )}
            </dl>
            <div className="lampiran-aksi">
              {s.verifikasi && (
                <ExternalLink className="btn btn-primary" href={s.verifikasi}>
                  Cek keaslian{domain ? ` di ${domain}` : ""}
                  <span className="sr-only"> (tab baru)</span>
                </ExternalLink>
              )}
              <ExternalLink className="btn btn-line" href={s.gambar.src}>
                Buka gambar ukuran penuh<span className="sr-only"> (tab baru)</span>
              </ExternalLink>
            </div>
            {s.verifikasi && s.nomor && (
              <p className="lampiran-catatan">Di halaman penerbit, masukkan nomor sertifikat di atas.</p>
            )}
          </div>
        </div>

        {daftar.length > 1 && (
          <nav className="lampiran-bawah" aria-label="Lampiran lain">
            <button type="button" className="btn btn-line btn-small" onClick={sebelum ?? undefined} disabled={!sebelum}>
              Sebelumnya
            </button>
            <button type="button" className="btn btn-line btn-small" onClick={sesudah ?? undefined} disabled={!sesudah}>
              Berikutnya
            </button>
          </nav>
        )}
      </div>
    </dialog>
  );
}
