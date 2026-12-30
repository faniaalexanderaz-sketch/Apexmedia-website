import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PrenotazioneProvider } from "@/components/prenota/Contesto";
import { BadgeApex } from "@/components/BadgeApex";
import { NegozioProvider } from "@/components/negozio/ContestoNegozio";
import "./globals.css";
import "./negozio.css";
import "./cassetti.css";

// Font ospitati nel sito (src/app/fonts/LEGGIMI.md): Gabarito per i titoli, Albert Sans per i testi,
// file variabili con i soli caratteri latini presi da @fontsource-variable.
const gabarito = localFont({
  src: "./fonts/gabarito.woff2",
  weight: "400 900",
  variable: "--f-titoli",
  display: "swap",
  fallback: ["Trebuchet MS", "Arial", "sans-serif"],
});

const albert = localFont({
  src: [
    { path: "./fonts/albert-sans.woff2", style: "normal", weight: "100 900" },
    { path: "./fonts/albert-sans-corsivo.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--f-testo",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://farmacia-bovone.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: "Farmacia Bovone · Alessandria | Negozio online, ritiro in 2 ore",
  description:
    "Integratori, raffreddore e gola, viso, capelli, mamma e bimbo, sanitari. Ordini online e ritiri in farmacia in 2 ore, o arriva a casa: spedizione gratis da 39 €. Via San Rocco 18, Alessandria.",
  openGraph: {
    title: "Farmacia Bovone · Alessandria",
    description: "La farmacia di quartiere, anche online. Ordini adesso, ritiri in 2 ore o arriva a casa.",
    locale: "it_IT",
    type: "website",
    siteName: "Farmacia Bovone",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0A8F4E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${gabarito.variable} ${albert.variable}`}>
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
