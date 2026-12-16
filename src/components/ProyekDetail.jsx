import { SheetLabel, ExternalLink, Tautan } from "./Ui.jsx";
import { StatusProyek, GambarProyek } from "./Proyek.jsx";
import { kategori } from "../data/proyek.js";
import { useData } from "../data/DataPortofolio.jsx";

export default function ProyekDetail({ id }) {
  const { proyek, keadaan } = useData();
  const i = proyek.findIndex((p) => p.id === id);

  // Proyek baru dari panel admin belum ada di data cadangan: tunggu API dulu sebelum bilang "tidak ditemukan".
  if (i < 0 && keadaan === "memuat") {
    return (
      <section className="sheet page-missing" aria-busy="true" aria-labelledby="judul-halaman">
        <SheetLabel no={3} judul="Lembar proyek" />
        <h1 id="judul-halaman" className="project-title">Memuat proyek</h1>
        <p className="body" role="status">Mengambil data proyek terbaru.</p>
      </section>
    );
  }

  if (i < 0) {
    return (
      <section className="sheet page-missing" aria-labelledby="judul-halaman">
        <SheetLabel no={3} judul="Lembar proyek" />
        <h1 id="judul-halaman" className="project-title">Proyek ini tidak ditemukan</h1>
        <p className="body">Alamatnya mungkin salah ketik, atau proyeknya sudah diganti nama.</p>
        <Tautan className="btn btn-primary" href="/#proyek">Lihat semua proyek</Tautan>
      </section>
    );
  }

  const item = proyek[i];
  const berikut = proyek[(i + 1) % proyek.length];

  return (
    <article className="sheet project-page" aria-labelledby="judul-halaman">
      <SheetLabel no={3} judul={kategori[item.kategori]} />
      <Tautan className="back-link" href="/#proyek">Kembali ke semua proyek</Tautan>

      <h1 id="judul-halaman" className="project-title">{item.judul}</h1>
      <p className="project-meta project-meta-lg">
        <StatusProyek item={item} />
        {item.matkul && <span>Mata kuliah {item.matkul}</span>}
      </p>

      <figure className="project-figure">
        <GambarProyek item={item} utama />
      </figure>

      <div className="project-detail">
        <dl className="rows rows-lg">
          <div><dt>Tujuan</dt><dd>{item.tujuan}</dd></div>
          <div><dt>Peran saya</dt><dd>{item.peran}</dd></div>
          <div><dt>Hasil</dt><dd>{item.hasil}</dd></div>
        </dl>

        <aside className="project-side" aria-label="Teknologi dan tautan">
          <dl className="spec">
            <div><dt>Dibuat dengan</dt><dd>{item.stack.join(", ")}</dd></div>
            <div><dt>Jenis</dt><dd>{kategori[item.kategori]}</dd></div>
          </dl>
          {(item.demo || item.repo) && (
            <div className="links">
              {item.demo && <ExternalLink className="btn btn-small btn-primary" href={item.demo}>Buka situsnya</ExternalLink>}
              {item.repo && (
                <ExternalLink className="btn btn-small btn-line" href={item.repo}>
                  {item.repoTim ? "Lihat kode di GitHub (repo tim)" : "Lihat kode di GitHub"}
                </ExternalLink>
              )}
            </div>
          )}
          {item.repoTim && (
            <p className="repo-note">Repo kelompok di akun anggota tim. Saya kontributor dengan commit terbanyak di repo ini.</p>
          )}
        </aside>
      </div>

      <nav className="next-project" aria-label="Proyek lain">
        <Tautan href={`/proyek/${berikut.id}`}>
          <span className="next-label">Proyek berikutnya</span>
          <span className="next-title">{berikut.judul}</span>
        </Tautan>
      </nav>
    </article>
  );
}
