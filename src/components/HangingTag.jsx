import { useCallback, useEffect, useRef, useState } from "react";
import { Dot } from "./Ui.jsx";
import { bolehBergerak } from "../hooks/useMotion.js";
import { profil } from "../data/profil.js";
import { useData } from "../data/DataPortofolio.jsx";

// Tag nama yang tergantung di kawat. Bisa ditarik, dilempar, dan berayun.
// Fisikanya sederhana (verlet): satu titik gantung, gravitasi, redaman, dan panjang kawat maksimum.
// Loop animasi berhenti sendiri saat tag sudah diam.

const PANJANG_KAWAT = 150;
const GRAVITASI = 0.55;
const REDAMAN = 0.985;
const LUBANG_Y = 18; // jarak lubang tag dari tepi atas tag (px)
const KECEPATAN_MAKS = 18; // px per langkah saat tag dilepas
const LANGKAH = 1000 / 60; // ms per langkah fisika

export default function HangingTag() {
  const { status } = useData();
  const stageRef = useRef(null);
  const tagRef = useRef(null);
  const wireRef = useRef(null);
  const calloutRef = useRef(null);
  // Label petunjuk hilang setelah pengunjung pertama kali menyeret tag.
  const [sudahDiseret, setSudahDiseret] = useState(false);
  const sim = useRef(null);
  const frame = useRef(0);

  const render = useCallback(() => {
    const s = sim.current;
    const tag = tagRef.current;
    if (!s || !tag) return;
    const dx = s.p.x - s.a.x;
    const dy = s.p.y - s.a.y;
    const vx = s.p.x - s.prev.x;
    const sudutKawat = Math.atan2(dx, dy) * (180 / Math.PI);
    const putar = Math.max(-70, Math.min(70, -sudutKawat * 0.85 - vx * 1.6));
    tag.style.transform = `translate(${s.p.x - tag.offsetWidth / 2}px, ${s.p.y - LUBANG_Y}px) rotate(${putar}deg)`;
    wireRef.current?.setAttribute("x2", s.p.x);
    wireRef.current?.setAttribute("y2", s.p.y);
    wireRef.current?.setAttribute("x1", s.a.x);
  }, []);

  // Satu langkah fisika = 1/60 detik. Langkahnya dihitung dari waktu nyata,
  // jadi ayunan sama cepatnya di layar 60Hz maupun 120Hz.
  // Kawat tidak bisa melar: titik gantung tag selalu dalam jarak PANJANG_KAWAT dari paku.
  const tahanKawat = (s) => {
    const dx = s.p.x - s.a.x, dy = s.p.y - s.a.y, d = Math.hypot(dx, dy);
    if (d > PANJANG_KAWAT) s.p = { x: s.a.x + (dx / d) * PANJANG_KAWAT, y: s.a.y + (dy / d) * PANJANG_KAWAT };
  };

  // Satu langkah fisika = 1/60 detik.
  const fisika = useCallback(() => {
    const s = sim.current;
    const vx = (s.p.x - s.prev.x) * REDAMAN;
    const vy = (s.p.y - s.prev.y) * REDAMAN;
    s.prev = { ...s.p };
    s.p = { x: s.p.x + vx, y: s.p.y + vy + GRAVITASI };
    tahanKawat(s);
  }, []);

  const step = useCallback((now) => {
    const s = sim.current;
    if (!s) return;

    if (s.drag) {
      // Saat ditarik, tag mengikuti kursor (sekali per frame, supaya kecepatan lemparnya terbaca).
      s.prev = { ...s.p };
      s.p = { x: s.pointer.x - s.grab.x, y: s.pointer.y - s.grab.y };
      tahanKawat(s);
      s.waktu = now;
      s.sisa = 0;
    } else {
      // Jumlah langkah fisika dihitung dari waktu nyata, jadi ayunan sama cepatnya di layar 60Hz maupun 120Hz.
      const dt = s.waktu ? Math.min(now - s.waktu, 100) : LANGKAH;
      s.waktu = now;
      s.sisa = (s.sisa || 0) + dt;
      while (s.sisa >= LANGKAH) {
        fisika();
        s.sisa -= LANGKAH;
      }
    }

    render();

    const gerak = Math.hypot(s.p.x - s.prev.x, s.p.y - s.prev.y);
    const diBawahTitik = Math.abs(s.p.x - s.a.x) < 0.5 && s.p.y >= s.a.y + PANJANG_KAWAT - 0.5;
    if (s.drag || gerak > 0.02 || !diBawahTitik) {
      frame.current = requestAnimationFrame(step);
    } else {
      frame.current = 0;
      s.waktu = 0;
    }
  }, [render, fisika]);

  const jalankan = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(step);
  }, [step]);

  // Siapkan posisi awal dan ukur ulang saat lebar layar berubah.
  useEffect(() => {
    const stage = stageRef.current;
    const ukur = () => {
      const lebar = stage.clientWidth;
      const a = { x: lebar / 2, y: 0 };
      if (!sim.current) {
        const p = bolehBergerak()
          ? { x: a.x + 90, y: a.y + PANJANG_KAWAT * 0.35 } // jatuh dan berayun saat halaman dibuka
          : { x: a.x, y: a.y + PANJANG_KAWAT };
        sim.current = { a, p, prev: { ...p }, drag: false, pointer: { x: 0, y: 0 }, grab: { x: 0, y: 0 } };
      } else {
        const geser = a.x - sim.current.a.x;
        sim.current.a = a;
        sim.current.p.x += geser;
        sim.current.prev.x += geser;
      }
      // Label petunjuk diletakkan tepat di bawah tag saat tag diam.
      if (calloutRef.current) calloutRef.current.style.top = `${PANJANG_KAWAT - LUBANG_Y + tagRef.current.offsetHeight + 10}px`;
      render();
      jalankan();
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(stage);
    ro.observe(tagRef.current); // tinggi tag berubah kalau status dikosongkan dari panel admin
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [render, jalankan]);

  const posisiPointer = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onPointerDown = (e) => {
    const s = sim.current;
    const p = posisiPointer(e);
    s.drag = true;
    s.pointer = p;
    s.grab = { x: p.x - s.p.x, y: p.y - s.p.y };
    try { tagRef.current.setPointerCapture(e.pointerId); } catch { /* pointer sudah tidak aktif */ }
    tagRef.current.classList.add("is-grabbed");
    setSudahDiseret(true);
    jalankan();
  };

  const onPointerMove = (e) => {
    const s = sim.current;
    if (!s?.drag) return;
    s.pointer = posisiPointer(e);
  };

  const lepas = () => {
    const s = sim.current;
    if (!s?.drag) return;
    s.drag = false;
    // Kecepatan terakhir (p - prev) ikut terbawa supaya tag bisa "dilempar",
    // tapi dibatasi agar sentakan cepat tidak membuatnya terbang keluar layar.
    const vx = s.p.x - s.prev.x, vy = s.p.y - s.prev.y, v = Math.hypot(vx, vy);
    if (v > KECEPATAN_MAKS) {
      s.prev = { x: s.p.x - (vx / v) * KECEPATAN_MAKS, y: s.p.y - (vy / v) * KECEPATAN_MAKS };
    }
    tagRef.current.classList.remove("is-grabbed");
    jalankan();
  };

  // Untuk keyboard dan pengguna yang tidak bisa menyeret: beri dorongan ke samping.
  const ayunkan = () => {
    const s = sim.current;
    s.prev.x = s.p.x - 14;
    jalankan();
  };

  return (
    <div className="tag-area">
      <div className="tag-stage" ref={stageRef}>
        <svg className="tag-wire" aria-hidden="true">
          <circle className="tag-pin" cx="50%" cy="0" r="6" />
          <line ref={wireRef} x1="0" y1="0" x2="0" y2="0" />
        </svg>

        {/* Label penunjuk ala gambar teknik. Hanya untuk yang bisa menyeret, jadi disembunyikan
            dari pembaca layar; pengguna keyboard memakai tombol "Goyangkan tag" di bawah. */}
        <p ref={calloutRef} className={`tag-callout${sudahDiseret ? " is-hidden" : ""}`} aria-hidden="true">
          <svg width="12" height="34" viewBox="0 0 12 34"><path d="M6 33V3M1.5 8.5 6 2l4.5 6.5" /></svg>
          Seret tag ini
        </p>

        <div
          ref={tagRef}
          className="tag"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={lepas}
          onPointerCancel={lepas}
          role="img"
          aria-label={`Tag nama: ${profil.nama}, ${profil.prodi}, ${profil.instansi}.${status ? ` Status: ${status}.` : ""}`}
        >
          <span className="tag-hole" aria-hidden="true" />
          <div className="tag-head" aria-hidden="true">
            <span>Kartu identitas</span>
            <span>{profil.revisi}</span>
          </div>
          <div className="tag-body" aria-hidden="true">
            {profil.foto ? (
              <img className="tag-photo" src={profil.foto} width="88" height="110" alt="" draggable="false" />
            ) : (
              <div className="tag-photo tag-photo-empty"><span>Foto</span></div>
            )}
            <div className="tag-id">
              <p className="tag-name">{profil.nama}</p>
              <p className="tag-line">{profil.prodiSingkat}</p>
              <p className="tag-line">{profil.instansi}</p>
            </div>
          </div>
          {status && <p className="tag-status" aria-hidden="true"><Dot />{status}</p>}
        </div>
      </div>

      {/* Tidak terlihat sampai difokus dengan tombol Tab. */}
      <button type="button" className="tag-goyang" onClick={ayunkan}>Goyangkan tag</button>
    </div>
  );
}
