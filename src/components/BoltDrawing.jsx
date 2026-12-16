// Gambar baut 2D (SVG). Tampil sebagai pengganti selama model 3D dimuat,
// dan sebagai cadangan kalau perangkat tidak mendukung WebGL.
const ulir = Array.from({ length: 10 }, (_, i) => 250 + i * 12);

export default function BoltDrawing() {
  return (
    <svg className="bolt-static" viewBox="0 0 420 330" aria-hidden="true">
      <line className="center" x1="30" y1="180" x2="405" y2="180" />
      <rect className="part" x="60" y="120" width="70" height="120" />
      <line className="part thin" x1="60" y1="150" x2="130" y2="150" />
      <line className="part thin" x1="60" y1="210" x2="130" y2="210" />
      <rect className="part" x="130" y="135" width="8" height="90" />
      <path className="part" d="M138 150 H368 L378 160 V200 L368 210 H138" />
      <g className="thread">
        {ulir.map((x) => <line key={x} x1={x} y1="150" x2={x + 6} y2="210" />)}
      </g>
      <polygon className="part" points="368,70 349,103 311,103 292,70 311,37 349,37" />
      <circle className="part thin" cx="330" cy="70" r="20" />
    </svg>
  );
}
