import localFont from "next/font/local";

// Solo due famiglie, ospitate in locale (OFL): Source Serif 4 con l'asse dell'optical size
// per i titoli, Public Sans (con cifre tabellari) per testo, interfaccia e importi.
export const serif = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin-opsz-normal.woff2", weight: "200 900", style: "normal" },
    { path: "./fonts/source-serif-4-latin-opsz-italic.woff2", weight: "200 900", style: "italic" },
  ],
  variable: "--f-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const sans = localFont({
  src: [{ path: "./fonts/public-sans-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--f-sans",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});
