import { useEffect, useRef } from "react";
import HangingTag from "./HangingTag.jsx";
import { SheetLabel, SectionHead, Drawn, Dot, ExternalLink, Tautan } from "./Ui.jsx";
import { useActiveSection } from "../hooks/useActiveSection.js";
import { bolehBergerak } from "../hooks/useMotion.js";
import { profil } from "../data/profil.js";
import { useData } from "../data/DataPortofolio.jsx";

const MENU = [
  { id: "profil", label: "Profil" },
  { id: "proyek", label: "Proyek" },
  { id: "keahlian", label: "Keahlian" },
  { id: "pengalaman", label: "Pengalaman" },
  { id: "sertifikat", label: "Sertifikat" },
];
// "beranda" dan "kontak" ikut diamati supaya menu tidak salah menyala di awal dan di akhir halaman.
const MENU_IDS = ["beranda", ...MENU.map((m) => m.id), "kontak"];

// Di beranda, menu cukup lompat ke section (#profil). Di halaman lain, menu kembali dulu ke beranda (/#profil).
export function Topbar({ beranda }) {
  const aktif = useActiveSection(MENU_IDS, beranda);
  const data = useData();
  // Bagian yang isinya kosong (semua disembunyikan di admin) tidak tampil, jadi menunya juga disembunyikan.
  const menu = MENU.filter((m) => !(m.id in data) || data[m.id].length > 0);
  const Link = beranda ? "a" : Tautan;
  const ke = (id) => (beranda ? `#${id}` : `/#${id}`);
  return (
    <header className="topbar">
      <Link className="brand" href={beranda ? "#top" : "/"}>{profil.nama}</Link>
      <nav className="nav" aria-label="Navigasi utama">
        {menu.map((m) => (
          <Link key={m.id} href={ke(m.id)} aria-current={aktif === m.id ? "true" : undefined}>
            {m.label}
          </Link>
        ))}
      </nav>
      <Link className="btn btn-small btn-primary" href={ke("kontak")}>Hubungi saya</Link>
    </header>
  );
}

// Garis bantu konstruksi (lingkaran jangka dan garis sumbu) di belakang hero.
// Lapisan ini bergerak paling lambat saat di-scroll, sehingga hero terasa berlapis.
function Konstruksi() {
  return (
    <svg className="construct" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="900" cy="300" r="250" />
      <circle cx="900" cy="300" r="170" />
      <circle cx="900" cy="300" r="4" className="fill" />
      <line x1="560" y1="300" x2="1200" y2="300" className="axis" />
      <line x1="900" y1="0" x2="900" y2="760" className="axis" />
      <path d="M120 640 A 520 520 0 0 1 640 120" />
      <line x1="0" y1="640" x2="1200" y2="640" />
      <line x1="120" y1="0" x2="120" y2="760" />
    </svg>
  );
}

export function Hero() {
  const ref = useRef(null);
  const { status, proyek } = useData();

  // Parallax: tiap lapisan hero bergeser dengan kecepatan berbeda saat di-scroll.
  useEffect(() => {
    if (!bolehBergerak()) return;
    const el = ref.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(window.scrollY, el.offsetHeight * 1.2);
      el.style.setProperty("--py", y.toFixed(1));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className="sheet hero" id="beranda" aria-labelledby="hero-title">
      <Konstruksi />
      <SheetLabel no={1} judul="Profil umum" />
      <div className="hero-grid">
        <div className="hero-copy layer-mid">
          <div className="name-dim" aria-hidden="true">
            <span className="dimline" />
            <span>{profil.prodi}</span>
            <span className="dimline" />
          </div>
          <h1 id="hero-title" className="hero-name">{profil.nama}</h1>
          <p className="hero-lead">{profil.ringkas}</p>
          <div className="hero-actions">
            {proyek.length > 0 && <a className="btn btn-primary" href="#proyek">Lihat proyek saya</a>}
            <a className="btn btn-line" href={profil.cv} download>Unduh CV (PDF)</a>
          </div>
        </div>
        <div className="layer-near">
          <HangingTag />
        </div>
      </div>

      <Drawn as="dl" className="titleblock" aria-label="Ringkasan identitas">
        <div><dt>Digambar oleh</dt><dd>{profil.nama}</dd></div>
        <div><dt>Instansi</dt><dd>{profil.instansi}</dd></div>
        <div><dt>Prodi</dt><dd>{profil.prodiSingkat}</dd></div>
        <div><dt>Revisi</dt><dd>{profil.revisi}</dd></div>
        {status && <div><dt>Status</dt><dd><Dot />{status}</dd></div>}
      </Drawn>
    </section>
  );
}

export function Profil() {
  return (
    <section className="sheet" id="profil" aria-labelledby="profil-title">
      <SheetLabel no={2} judul="Spesifikasi" />
      <SectionHead id="profil-title">Sedikit tentang saya</SectionHead>
      <div className="split">
        <div>
          {profil.tentang.map((p, i) => <p key={i} className="body">{p}</p>)}
        </div>
        <dl className="spec">
          {profil.spesifikasi.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Pengalaman() {
  const { pengalaman } = useData();
  if (pengalaman.length === 0) return null;
  return (
    <section className="sheet" id="pengalaman" aria-labelledby="pengalaman-title">
      <SheetLabel no={5} judul="Riwayat" />
      <SectionHead id="pengalaman-title">Pengalaman</SectionHead>
      <Drawn as="ol" className="timeline">
        {pengalaman.map((p) => (
          <li key={p.judul}>
            <span className="when">{p.waktu}</span>
            <div>
              <h3 className="h3">{p.judul}</h3>
              <p className="where">{p.tempat}</p>
              <p className="body">{p.isi}</p>
            </div>
          </li>
        ))}
      </Drawn>
    </section>
  );
}

export function Sertifikat() {
  const { sertifikat } = useData();
  if (sertifikat.length === 0) return null;
  return (
    <section className="sheet" id="sertifikat" aria-labelledby="sertifikat-title">
      <SheetLabel no={6} judul="Sertifikasi" />
      <SectionHead id="sertifikat-title">Sertifikat dan pelatihan</SectionHead>
      <ul className="certs">
        {sertifikat.map((s) => (
          <li key={s.nama}>
            <span className="year">{s.tahun}</span>
            <span className="cert-name">{s.nama}</span>
            <span className="issuer">{s.penerbit}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Kontak() {
  return (
    <section className="sheet contact" id="kontak" aria-labelledby="kontak-title">
      <SheetLabel no={7} judul="Kontak" />
      <h2 id="kontak-title" className="contact-title">Punya tempat prakerin untuk saya?</h2>
      <p className="body">Kirim email atau pesan lewat LinkedIn, saya akan membalas secepatnya.</p>
      <ul className="contact-list">
        {profil.kontak.map((k) => {
          const isi = (
            <>
              <span className="contact-key">{k.label}</span>
              <span className="contact-val">{k.nilai}</span>
            </>
          );
          return (
            <li key={k.label}>
              {k.href.startsWith("mailto:") ? (
                <a href={k.href}>{isi}</a>
              ) : (
                <ExternalLink href={k.href}>{isi}</ExternalLink>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} {profil.nama}</span>
      <span>adriyan.my.id</span>
      <span>Lembar 07 dari 07</span>
    </footer>
  );
}
