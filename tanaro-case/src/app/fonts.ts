import localFont from "next/font/local";

// Wix Madefor, dai pacchetti @fontsource-variable (file serviti dal sito, niente Google a runtime).
// Text per tutta l'interfaccia, Display per i titoli. Le cifre incolonnate arrivano da "Tanaro Num":
// le sole cifre 0-9 di Wix Madefor Text portate tutte alla stessa larghezza (scripts/cifre.py).
export const testo = localFont({
  src: "../../node_modules/@fontsource-variable/wix-madefor-text/files/wix-madefor-text-latin-wght-normal.woff2",
  weight: "400 800",
  variable: "--f-ui",
  display: "swap",
});
export const titoli = localFont({
  src: "../../node_modules/@fontsource-variable/wix-madefor-display/files/wix-madefor-display-latin-wght-normal.woff2",
  weight: "400 800",
  variable: "--f-display",
  display: "swap",
});
export const cifre = localFont({
  src: [
    { path: "./fonts/TanaroNum-400.woff2", weight: "400" },
    { path: "./fonts/TanaroNum-500.woff2", weight: "500" },
    { path: "./fonts/TanaroNum-600.woff2", weight: "600" },
    { path: "./fonts/TanaroNum-700.woff2", weight: "700" },
  ],
  variable: "--f-num",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0030-0039" }],
});
