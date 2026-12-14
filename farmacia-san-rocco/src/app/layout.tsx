import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PrenotazioneProvider } from "@/components/prenota/Contesto";
import { BadgeApex } from "@/components/BadgeApex";
import { NegozioProvider } from "@/components/negozio/ContestoNegozio";
import "./globals.css";
import "./negozio.css";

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
  title: "Farmacia San Rocco · Alessandria | Negozio online, ritiro in 2 ore",
  description:
    "Integratori, raffreddore e gola, viso, capelli, mamma e bimbo, sanitari. Ordini online e ritiri in farmacia in 2 ore, o arriva a casa: spedizione gratis da 39 €. Via San Rocco 18, Alessandria.",
  openGraph: {
    title: "Farmacia San Rocco · Alessandria",
    description: "La farmacia di quartiere, anche online. Ordini adesso, ritiri in 2 ore o arriva a casa.",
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
          <NegozioProvider>
            {children}
            <BadgeApex />
          </NegozioProvider>
        </PrenotazioneProvider>
      </body>
    </html>
  );
}
