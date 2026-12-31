import { Kanit, Syne } from "next/font/google";
import localFont from "next/font/local";

// Area clienti e gestionale: Syne per i titoli, General Sans (Fontshare, in locale) per tutto il resto.
// "General Sans Num" è un ritaglio di General Sans con le sole cifre rese tabellari
// (il file originale non ha la funzione tnum): serve a KPI, prezzi e tabelle che non "ballano".

export const syne = Syne({ subsets: ["latin"], weight: ["700", "800"], variable: "--f-syne", display: "swap" });

export const general = localFont({
  src: [
    { path: "./fonts/GeneralSans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GeneralSans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/GeneralSans-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/GeneralSans-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--f-general",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const generalNum = localFont({
  src: [
    { path: "./fonts/GeneralSansNum-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/GeneralSansNum-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/GeneralSansNum-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--f-num",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

// Solo per la home pubblica (src/app/sito.css): Kanit in corsivo pesante, da campagna sportiva.
export const kanit = Kanit({ subsets: ["latin"], weight: ["700", "900"], style: "italic", variable: "--f-kanit", display: "swap" });
