import type { Metadata, Viewport } from "next";
import { Bevan, Libre_Franklin } from "next/font/google";
import "./globals.css";

const titoli = Bevan({ subsets: ["latin"], weight: "400", variable: "--f-bevan", display: "swap" });
const testi = Libre_Franklin({ subsets: ["latin"], variable: "--f-franklin", display: "swap" });

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://forno-zingarelli.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: "Forno Zingarelli · Pizzeria napoletana ad Alessandria",
  description:
    "Pizza napoletana a legna in via Milano 41, Alessandria. Impasto a 48 ore, 90 secondi di forno a 450 gradi. Prenota un tavolo o ordina da asporto. Chiusi il lunedì.",
  openGraph: {
    title: "Forno Zingarelli · 48 ore di impasto, 90 secondi di forno",
    description: "Pizzeria napoletana ad Alessandria. Prenota un tavolo o ordina da asporto. (Sito dimostrativo di Apex Media.)",
    locale: "it_IT",
    type: "website",
    siteName: "Forno Zingarelli",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FBF6EC",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${titoli.variable} ${testi.variable}`}>
      <body>{children}</body>
    </html>
  );
}
