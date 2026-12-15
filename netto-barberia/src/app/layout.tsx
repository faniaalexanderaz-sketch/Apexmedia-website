import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { LOCALE } from "@data/locale";
import "./globals.css";

const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--f-serif", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap" });

const indicizza = process.env.NEXT_PUBLIC_INDICIZZA === "1";

export const metadata: Metadata = {
  metadataBase: new URL(LOCALE.sito),
  title: "Netto Barberia · Barbiere su appuntamento ad Alessandria",
  description:
    "Due barbieri, sette servizi, solo su appuntamento. Taglio 25 €, taglio e barba 38 €. Corso Roma 88, Alessandria. Prenoti online in trenta secondi.",
  openGraph: {
    title: "Netto Barberia · Alessandria",
    description: "Tagli netti, mani calme. Solo su appuntamento, Corso Roma 88.",
    locale: "it_IT",
    type: "website",
  },
  robots: indicizza ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F4F1EC" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
