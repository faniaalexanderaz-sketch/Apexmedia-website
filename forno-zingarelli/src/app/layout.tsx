import type { Metadata, Viewport } from "next";
import { Anton, Courier_Prime, Familjen_Grotesk, Young_Serif } from "next/font/google";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--f-anton", display: "swap" });
const serif = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--f-young", display: "swap", preload: false });
const corpo = Familjen_Grotesk({ subsets: ["latin"], variable: "--f-familjen", display: "swap" });
const mono = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-courier", display: "swap", preload: false });

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://forno-zingarelli.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: "Forno Zingarelli · Pizzeria napoletana ad Alessandria",
  description:
    "Impasto a 48 ore, forno a legna a 450 gradi, 90 secondi di cottura. Prenota un tavolo o ordina da asporto in via Milano 41, Alessandria. Chiusi il lunedì.",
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
  themeColor: "#D7261E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${display.variable} ${serif.variable} ${corpo.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
