import { createContext, useContext, useEffect, useState } from "react";
import { CADANGAN, ambilDariApi, bacaCache } from "./sumber.js";

const Konteks = createContext(null);

// keadaan: "memuat" (menunggu API), "terbaru" (data API), "cadangan" (API gagal, pakai data bawaan).
export function DataPortofolio({ children }) {
  const [nilai, setNilai] = useState(() => ({ ...(bacaCache() ?? CADANGAN), keadaan: "memuat" }));

  useEffect(() => {
    let aktif = true;
    ambilDariApi()
      .then((data) => aktif && setNilai({ ...data, keadaan: "terbaru" }))
      .catch(() => aktif && setNilai((lama) => ({ ...lama, keadaan: "cadangan" })));
    return () => { aktif = false; };
  }, []);

  return <Konteks.Provider value={nilai}>{children}</Konteks.Provider>;
}

export const useData = () => useContext(Konteks);
