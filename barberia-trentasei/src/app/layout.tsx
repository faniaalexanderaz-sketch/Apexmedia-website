import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Instrument_Sans, Rye } from "next/font/google";
import { LOCALE } from "@data/locale";
import "./globals.css";

const insegna = Rye({ subsets: ["latin"], weight: "400", variable: "--f-rye", display: "swap" });
const titoli = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-dmserif", display: "swap" });
const testo = Instrument_Sans({ subsets: ["latin"], variable: "--f-instrument", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(LOCALE.sito),
  title: "Barberia Trentasei · Barbiere su appuntamento ad Alessandria",
  description:
    "Taglio 20 €, taglio e barba 30 €, barba con panno caldo 15 €. Due barbieri, Davide e Samir, in Via San Lorenzo 36 ad Alessandria. Prenoti online in 30 secondi.",
  openGraph: {
    title: "Barberia Trentasei · Entra spettinato. Esci come si deve.",
    description: "Barberia su appuntamento ad Alessandria: scegli il barbiere, il servizio e l'orario. (Sito dimostrativo di Apex Media.)",
    locale: "it_IT",
    type: "website",
    siteName: "Barberia Trentasei",
  },
  twitter: { card: "summary_large_image" },
  // L'attività non esiste: la demo non va nei risultati di ricerca (vedi README).
  robots: process.env.NEXT_PUBLIC_INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1E4D3A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${insegna.variable} ${titoli.variable} ${testo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
