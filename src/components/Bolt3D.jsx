import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { bolehBergerak } from "../hooks/useMotion.js";

// Model 3D baut + ring + mur dengan gaya gambar garis (hidden line):
// tiap bagian punya isi gelap yang menutupi garis di belakangnya, jadi hanya garis depan yang terlihat.
// Nomor bagian 1 sampai 4 sama dengan nomor di daftar keahlian.

const WARNA_GARIS = 0xeaf2fb;
const WARNA_AKTIF = 0xf5a524;
const WARNA_ISI = 0x0f2b46;

const RAKIT = { 1: -2.0, 2: -1.56, 3: 0.48, 4: 1.75 };
const BONGKAR = { 1: -4.4, 2: -2.9, 3: 0.35, 4: 3.95 };

function hexShape(r, lubang) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(t) * r, y = Math.sin(t) * r;
    i === 0 ? s.moveTo(x, y) : s.lineTo(x, y);
  }
  s.closePath();
  if (lubang) {
    const h = new THREE.Path();
    h.absarc(0, 0, lubang, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return s;
}

function cincinShape(luar, dalam) {
  const s = new THREE.Shape();
  s.absarc(0, 0, luar, 0, Math.PI * 2, false);
  const h = new THREE.Path();
  h.absarc(0, 0, dalam, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}

// Extrude berjalan di sumbu Z; putar supaya sejajar sumbu X lalu ketengahkan.
function extrudeX(shape, tebal, segmen) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: tebal, bevelEnabled: false, curveSegments: segmen });
  g.rotateY(Math.PI / 2);
  g.translate(-tebal / 2, 0, 0);
  return g;
}

export default function Bolt3D({ aktif, onAktif, bongkar, onSiap, onGagal }) {
  const wrapRef = useRef(null);
  const labelRef = useRef(null);
  const api = useRef(null);
  const [titik, setTitik] = useState([]);

  // Bangun scene sekali.
  useEffect(() => {
    const wrap = wrapRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onGagal?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    wrap.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-5, 5, 3, -3, 0.1, 100);
    camera.position.set(0, 0, 20);

    const root = new THREE.Group();
    root.rotation.set(0.42, bolehBergerak() ? -1.7 : -0.62, 0);
    scene.add(root);

    const isi = new THREE.MeshBasicMaterial({ color: WARNA_ISI, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const dibuang = [isi];

    const bagian = {};
    const buatBagian = (no, geo, ambangSudut, tambahan = []) => {
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(geo, isi);
      mesh.userData.no = no;
      const garisMat = new THREE.LineBasicMaterial({ color: WARNA_GARIS });
      const garis = new THREE.LineSegments(new THREE.EdgesGeometry(geo, ambangSudut), garisMat);
      g.add(mesh, garis);
      tambahan.forEach((obj) => { obj.material = garisMat; g.add(obj); });
      g.position.x = RAKIT[no];
      root.add(g);
      bagian[no] = { group: g, mesh, garisMat };
      dibuang.push(geo, garis.geometry, garisMat);
    };

    // 1. Kepala baut segi enam
    const kepala = new THREE.CylinderGeometry(1.0, 1.0, 0.72, 6);
    kepala.rotateZ(Math.PI / 2);
    buatBagian(1, kepala, 20);

    // 2. Ring
    buatBagian(2, extrudeX(cincinShape(1.12, 0.54), 0.12, 28), 20);

    // 3. Batang berulir + ulir heliks
    const batang = new THREE.CylinderGeometry(0.5, 0.5, 4.2, 14);
    batang.rotateZ(Math.PI / 2);
    const ulirTitik = [];
    for (let t = 0; t <= 1; t += 0.0025) {
      const sudut = t * Math.PI * 2 * 11;
      ulirTitik.push(new THREE.Vector3(0.35 + t * 1.75, Math.cos(sudut) * 0.53, Math.sin(sudut) * 0.53));
    }
    const ulirGeo = new THREE.BufferGeometry().setFromPoints(ulirTitik);
    dibuang.push(ulirGeo);
    buatBagian(3, batang, 1, [new THREE.Line(ulirGeo)]);

    // 4. Mur segi enam
    buatBagian(4, extrudeX(hexShape(0.95, 0.52), 0.62, 28), 20);

    // Garis sumbu putus-putus warna amber
    const sumbuGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-5.6, 0, 0), new THREE.Vector3(5.2, 0, 0)]);
    const sumbuMat = new THREE.LineDashedMaterial({ color: WARNA_AKTIF, dashSize: 0.34, gapSize: 0.1, transparent: true, opacity: 0.75 });
    const sumbu = new THREE.Line(sumbuGeo, sumbuMat);
    sumbu.computeLineDistances();
    root.add(sumbu);
    dibuang.push(sumbuGeo, sumbuMat);

    // Titik ujung garis penunjuk tiap bagian (koordinat lokal bagian) dan arah balonnya.
    const penunjuk = {
      1: { lokal: new THREE.Vector3(0, 0.95, 0), arah: -1 },
      2: { lokal: new THREE.Vector3(0, -1.05, 0), arah: 1 },
      3: { lokal: new THREE.Vector3(-0.4, 0.5, 0), arah: -1 },
      4: { lokal: new THREE.Vector3(0, -0.9, 0), arah: 1 },
    };

    const state = {
      ledakan: 0, target: 0,
      intro: bolehBergerak() ? 0 : 1,
      seret: null, sorot: null, perlu: true,
    };

    const ukur = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      const aspek = w / h;
      const tinggi = Math.max(4.6, 10.4 / aspek);
      camera.left = (-tinggi * aspek) / 2;
      camera.right = (tinggi * aspek) / 2;
      camera.top = tinggi / 2;
      camera.bottom = -tinggi / 2;
      camera.updateProjectionMatrix();
      state.perlu = true;
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(wrap);

    const v = new THREE.Vector3();
    const proyeksi = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      const hasil = [];
      for (const no of [1, 2, 3, 4]) {
        const { lokal, arah } = penunjuk[no];
        v.copy(lokal).applyMatrix4(bagian[no].group.matrixWorld).project(camera);
        const x = (v.x * 0.5 + 0.5) * w;
        const y = (-v.y * 0.5 + 0.5) * h;
        hasil.push({ no, x, y, bx: x, by: y + arah * 42 });
      }
      setTitik(hasil);
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const meshes = Object.values(bagian).map((b) => b.mesh);

    const warnai = (no) => {
      for (const k of [1, 2, 3, 4]) bagian[k].garisMat.color.setHex(Number(k) === no ? WARNA_AKTIF : WARNA_GARIS);
      state.perlu = true;
    };

    let frame = 0, terakhir = performance.now(), aktifLoop = true;
    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      if (!aktifLoop) return;
      const dt = Math.min((now - terakhir) / 1000, 0.05);
      terakhir = now;

      if (state.intro < 1) {
        state.intro = Math.min(1, state.intro + dt / 1.3);
        const e = 1 - Math.pow(1 - state.intro, 3);
        root.rotation.y = -1.7 + (1.08 * e);
        state.perlu = true;
      }
      if (Math.abs(state.ledakan - state.target) > 0.001) {
        const laju = bolehBergerak() ? dt * 3.2 : 1;
        state.ledakan += Math.sign(state.target - state.ledakan) * Math.min(laju, Math.abs(state.target - state.ledakan));
        const e = state.ledakan < 0.5 ? 2 * state.ledakan ** 2 : 1 - Math.pow(-2 * state.ledakan + 2, 2) / 2;
        for (const no of [1, 2, 3, 4]) bagian[no].group.position.x = RAKIT[no] + (BONGKAR[no] - RAKIT[no]) * e;
        state.perlu = true;
      }
      if (state.perlu) {
        state.perlu = false;
        renderer.render(scene, camera);
        proyeksi();
      }
    };
    frame = requestAnimationFrame(loop);

    // Hemat baterai: berhenti menggambar saat model tidak terlihat di layar.
    const io = new IntersectionObserver(([en]) => {
      aktifLoop = en.isIntersecting;
      terakhir = performance.now();
      state.perlu = true;
    });
    io.observe(wrap);

    const canvas = renderer.domElement;
    // Cari bagian baut di bawah kursor/jari lalu sorot bagian itu.
    const sorotDi = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const kena = raycaster.intersectObjects(meshes)[0];
      const no = kena ? kena.object.userData.no : null;
      if (no !== state.sorot) {
        state.sorot = no;
        onAktif?.(no);
      }
    };
    const onDown = (e) => {
      state.seret = { x: e.clientX, y: e.clientY };
      state.awal = { x: e.clientX, y: e.clientY };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer sudah tidak aktif */ }
      wrap.classList.add("is-dragging");
      state.intro = 1;
    };
    const onMove = (e) => {
      if (state.seret) {
        root.rotation.y += (e.clientX - state.seret.x) * 0.01;
        root.rotation.x = Math.max(-1.2, Math.min(1.2, root.rotation.x + (e.clientY - state.seret.y) * 0.008));
        state.seret = { x: e.clientX, y: e.clientY };
        state.perlu = true;
        return;
      }
      sorotDi(e);
    };
    const onUp = (e) => {
      // Ketukan tanpa geser (layar sentuh tidak punya hover) juga menyorot bagian.
      if (state.awal && Math.hypot(e.clientX - state.awal.x, e.clientY - state.awal.y) < 6) sorotDi(e);
      state.seret = null;
      state.awal = null;
      wrap.classList.remove("is-dragging");
    };
    const onLeave = () => {
      if (!state.seret && state.sorot !== null) {
        state.sorot = null;
        onAktif?.(null);
      }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    api.current = {
      warnai,
      setBongkar: (b) => { state.target = b ? 1 : 0; },
      putar: (dy, dx) => {
        state.intro = 1;
        root.rotation.y += dy;
        root.rotation.x = Math.max(-1.2, Math.min(1.2, root.rotation.x + dx));
        state.perlu = true;
      },
      reset: () => {
        state.intro = 1;
        root.rotation.set(0.42, -0.62, 0);
        state.perlu = true;
      },
    };
    onSiap?.(api.current);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      dibuang.forEach((d) => d.dispose());
      renderer.dispose();
      canvas.remove();
      api.current = null;
    };
    // Scene dibangun sekali; perubahan prop ditangani efek di bawah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { api.current?.warnai(aktif); }, [aktif]);
  useEffect(() => { api.current?.setBongkar(bongkar); }, [bongkar]);

  return (
    <div className="bolt3d" ref={wrapRef}>
      <svg className="bolt3d-labels" ref={labelRef} aria-hidden="true">
        {titik.map((t) => (
          <g key={t.no} className={aktif === t.no ? "is-active" : ""}>
            <line x1={t.x} y1={t.y} x2={t.bx} y2={t.by + (t.by < t.y ? 13 : -13)} />
            <circle cx={t.bx} cy={t.by} r="13" />
            <text x={t.bx} y={t.by + 5}>{t.no}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
