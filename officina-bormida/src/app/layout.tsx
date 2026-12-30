import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { OFFICINA } from "@/data/officina";
import BadgeApex from "@/components/BadgeApex";
import "./globals.css";

// Due famiglie, ospitate nel sito (file presi da @fontsource, licenza OFL): Barlow Condensed corsivo per
// titoli, prezzi e bottoni, Barlow per i testi. Niente chiamate a Google Fonts.
const titolo = localFont({
  src: [
    { path: "./fonts/barlow-condensed-latin-700-italic.woff2", weight: "700", style: "italic" },
    { path: "./fonts/barlow-condensed-latin-800-italic.woff2", weight: "800", style: "italic" },
  ],
  variable: "--f-titolo",
  display: "swap",
});
const testo = localFont({
  src: [
    { path: "./fonts/barlow-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/barlow-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/barlow-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/barlow-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--f-testo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(OFFICINA.sito),
  title: {
    default: "Officina Morandini · Meccanico e gommista ad Alessandria",
    template: "%s · Officina Morandini",
  },
  description:
    "Officina meccanica e gommista ad Alessandria dal 1962. Preventivo indicativo in un minuto, tagliando prenotabile online e stato della riparazione in tempo reale. Lun–ven 8–12 / 14–18:30, sabato 8–12.",
  openGraph: {
    title: "Officina Morandini · Meccanica e gomme ad Alessandria",
    description:
      "Meccanica e gomme ad Alessandria dal 1962. Scrivi la targa: prezzo da–a in un minuto, prenotazione e stato della riparazione online. (Sito dimostrativo di Apex Media.)",
    locale: "it_IT",
    type: "website",
    siteName: "Officina Morandini",
  },
  twitter: { card: "summary_large_image" },
  // le pagine pubbliche si indicizzano (è una demo di portfolio dichiarata); /stato no
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#E7E5E0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${titolo.variable} ${testo.variable}`}>
      <body>
        <a href="#contenuto" className="sr-only-focusable btn fixed left-3 top-3 z-[100]">
          Vai al contenuto
        </a>
        {children}
        <BadgeApex />
      </body>
    </html>
  );
}
