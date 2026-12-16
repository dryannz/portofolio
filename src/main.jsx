import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import App from "./App.jsx";
import { DataPortofolio } from "./data/DataPortofolio.jsx";
import { bolehBergerak } from "./hooks/useMotion.js";
import "./styles.css";

// Kelas "motion" menyalakan efek garis tergambar dan parallax di CSS.
// Pengunjung yang memilih "kurangi gerakan" langsung melihat halaman jadi.
if (bolehBergerak()) document.documentElement.classList.add("motion");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DataPortofolio>
      <App />
    </DataPortofolio>
  </StrictMode>
);
