import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "/" karena situs punya halaman di alamat bertingkat (misal /proyek/yoko):
// path aset harus mulai dari akar domain, bukan relatif terhadap halaman.
// Akibatnya isi folder dist diunggah ke akar public_html (adriyan.my.id), bukan ke subfolder.
export default defineConfig({
  plugins: [react()],
  base: "/",
});
