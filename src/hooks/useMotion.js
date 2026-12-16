import { useEffect, useRef, useState } from "react";

// true kalau pengunjung TIDAK meminta "kurangi gerakan" di perangkatnya.
export const bolehBergerak = () =>
  typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mengembalikan [ref, terlihat]. "terlihat" jadi true sekali saat elemen masuk layar.
// Dipakai untuk efek garis tergambar dan untuk memuat baut 3D hanya saat dibutuhkan.
export function useInView({ rootMargin = "0px 0px -10% 0px", threshold = 0.15 } = {}) {
  const ref = useRef(null);
  const [terlihat, setTerlihat] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || terlihat) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTerlihat(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [terlihat, rootMargin, threshold]);

  return [ref, terlihat];
}
