import type { Metadata, Viewport } from "next";
import { BadgeApex } from "@/components/guscio/BadgeApex";
import { BannerDemo } from "@/components/guscio/BannerDemo";
import { ScorrimentoMorbido } from "@/components/guscio/ScorrimentoMorbido";
import { SCRIPT_INIZIALE } from "@/lib/preferenze";
import { sans, serif } from "./fonts";
import "./globals.css";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://credito-cittadella.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITO),
  title: {
    default: "Credito Cittadella · Filiale di Alessandria Centro (sito dimostrativo)",
    template: "%s · Credito Cittadella (demo)",
  },
  description:
    "Sito dimostrativo di una banca inventata: prenota un appuntamento con un consulente, prendi il numero per lo sportello dal telefono, calcola la rata del mutuo. Progetto di Apex Media.",
  applicationName: "Credito Cittadella (demo)",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Credito Cittadella (demo)",
    title: "Credito Cittadella · La tua filiale nel centro di Alessandria",
    description: "Prenota e salta la coda. Sito dimostrativo di Apex Media: la banca è inventata.",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: "Cittadella", statusBarStyle: "default" },
  // Banca inventata: niente indicizzazione, così nessuno la trova cercando una banca vera.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#12263F",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_INIZIALE }} />
      </head>
      <body>
        <a href="#contenuto" className="salta-link btn btn-primario">
          Vai al contenuto
        </a>
        <BannerDemo />
        {children}
        <ScorrimentoMorbido />
        <BadgeApex />
      </body>
    </html>
  );
}
