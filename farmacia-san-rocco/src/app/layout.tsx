import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PrenotazioneProvider } from "@/components/prenota/Contesto";
import { BadgeApex } from "@/components/BadgeApex";
import "./globals.css";

// Font ritagliati in casa (src/app/fonts/LEGGIMI.md): Fraunces fissato a peso 400 con l'ottica
// variabile, solo caratteri latini e italiani. Da 330 KB a 120 KB, la pagina compare prima.
const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces.woff2", style: "normal", weight: "400" },
    { path: "./fonts/fraunces-corsivo.woff2", style: "italic", weight: "400" },
  ],
  variable: "--f-titoli",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const instrument = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  variable: "--f-testo",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://farmacia-san-rocco.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: "Farmacia San Rocco · Alessandria | Pressione, analisi rapide, ECG",
  description:
    "Farmacia di quartiere in Via San Rocco 18 ad Alessandria. Pressione, glicemia e colesterolo in 5 minuti, ECG refertato entro 24 ore, holter e consulenze pelle. Prenoti online in un minuto.",
  openGraph: {
    title: "Farmacia San Rocco · Alessandria",
    description: "Pressione, analisi rapide e consigli veri. Sotto casa. Prenoti online, paghi al banco.",
    locale: "it_IT",
    type: "website",
    siteName: "Farmacia San Rocco",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${fraunces.variable} ${instrument.variable}`}>
      <body>
        <a className="salta" href="#contenuto">
          Vai al contenuto
        </a>
        <PrenotazioneProvider>
          {children}
          <BadgeApex />
        </PrenotazioneProvider>
      </body>
    </html>
  );
}
