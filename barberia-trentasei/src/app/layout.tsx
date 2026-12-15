import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Hanken_Grotesk, Space_Mono } from "next/font/google";
import { LOCALE } from "@data/locale";
import "./globals.css";

// Big Shoulders con l'asse "opsz": a 72 è la versione Display, quella da manifesto.
const titoli = Big_Shoulders({ subsets: ["latin"], axes: ["opsz"], variable: "--f-titoli", display: "swap", adjustFontFallback: false });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-mono", display: "swap" });
const testo = Hanken_Grotesk({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-testo", display: "swap" });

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
  themeColor: "#0C0C0C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${titoli.variable} ${mono.variable} ${testo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
