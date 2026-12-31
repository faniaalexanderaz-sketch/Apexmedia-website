import type { Metadata, Viewport } from "next";
import { general, generalNum, syne } from "./fonts";
import "./globals.css";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinetica-demo.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: {
    default: "Kinetica · Functional training in piccoli gruppi ad Alessandria",
    template: "%s · Kinetica",
  },
  description:
    "Corsi a numero chiuso, al massimo 12 persone, e personal training in via Dante ad Alessandria. Functional, kettlebell, mobility, boxe fit, pilates. Prima lezione gratuita.",
  applicationName: "Kinetica",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Kinetica",
    title: "Kinetica · Allenamento in piccoli gruppi ad Alessandria",
    description: "Massimo 12 persone per corso, tre trainer, prima lezione gratuita. Orari, prezzi e prenotazione online.",
  },
  // Attività inventata: fuori dai motori di ricerca, come le altre demo.
  robots: process.env.INDICIZZA === "1" ? undefined : { index: false, follow: false },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Kinetica", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#2340D9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${syne.variable} ${general.variable} ${generalNum.variable}`}>
      <body>{children}</body>
    </html>
  );
}
