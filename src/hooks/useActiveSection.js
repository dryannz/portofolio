import { useEffect, useState } from "react";

// Mengembalikan id section yang sedang dibaca, untuk menandai menu yang aktif.
// "aktifkan" false berarti halaman ini tidak punya section tersebut (misal halaman proyek).
export function useActiveSection(ids, aktifkan = true) {
  const [aktif, setAktif] = useState(null);

  useEffect(() => {
    setAktif(null);
    if (!aktifkan) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setAktif(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids, aktifkan]);

  return aktif;
}
