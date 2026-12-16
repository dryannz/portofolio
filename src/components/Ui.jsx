import { useEffect, useRef } from "react";
import { useInView } from "../hooks/useMotion.js";
import { pindah } from "../hooks/useLokasi.js";

// Label lembar di atas tiap bagian, seperti nomor lembar di satu set gambar kerja.
export function SheetLabel({ no, judul }) {
  return (
    <div className="sheet-label">
      <span className="sheet-no">Lembar {String(no).padStart(2, "0")}</span>
      <span>{judul}</span>
    </div>
  );
}

// Judul bagian yang "diukur" garis ukur. Garisnya tergambar saat judul masuk layar.
export function SectionHead({ id, children }) {
  const [ref, terlihat] = useInView();
  return (
    <div ref={ref} className={`sec-head draw ${terlihat ? "is-drawn" : ""}`}>
      <h2 id={id} className="h2">{children}</h2>
      <span className="dimline" aria-hidden="true" />
    </div>
  );
}

// Membungkus elemen apa pun supaya garis bingkainya tergambar saat masuk layar.
export function Drawn({ as: Tag = "div", className = "", children, ...rest }) {
  const [ref, terlihat] = useInView();
  return (
    <Tag ref={ref} className={`draw ${terlihat ? "is-drawn" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function Dot() {
  return <span className="dot" aria-hidden="true" />;
}

export function ExternalLink({ href, className, children }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

// Link ke halaman lain di situs ini. Pindah halaman tanpa memuat ulang,
// tapi tetap <a href> biasa: bisa dibuka di tab baru (Ctrl/Cmd + klik).
export function Tautan({ href, className, children, ...rest }) {
  const klik = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    pindah(href);
  };
  return (
    <a className={className} href={href} onClick={klik} {...rest}>
      {children}
    </a>
  );
}

// Koordinat kursor di pojok kanan bawah, seperti layar software CAD.
// Ditulis langsung ke DOM (tanpa state React) supaya tidak me-render ulang tiap gerakan mouse.
export function CursorCoords() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current;
    el.hidden = false;
    const pad = (n) => String(Math.round(n)).padStart(4, "0");
    const onMove = (e) => {
      el.textContent = `X ${pad(e.pageX)}   Y ${pad(e.pageY)}`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return <div ref={ref} className="coords" aria-hidden="true" hidden>X 0000   Y 0000</div>;
}
