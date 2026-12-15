import { Familjen_Grotesk, Newsreader } from "next/font/google";

// Solo due famiglie. Familjen Grotesk per tutta l'interfaccia (ha le cifre tabellari, tnum:
// prezzi e m² restano incolonnati). Newsreader per titoli e indirizzi; il corsivo per i quartieri.
export const familjen = Familjen_Grotesk({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--f-ui", display: "swap" });
export const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--f-serif",
  display: "swap",
});
