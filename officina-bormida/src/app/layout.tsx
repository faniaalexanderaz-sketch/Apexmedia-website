import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { OFFICINA } from "@/data/officina";
import BadgeApex from "@/components/BadgeApex";
import "./globals.css";

// Solo tre famiglie: Archivo (asse della larghezza), IBM Plex Sans, IBM Plex Mono.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo", display: "swap" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-plex", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--f-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(OFFICINA.sito),
  title: {
    default: "Officina Bormida · Meccanico e gommista ad Alessandria",
    template: "%s · Officina Bormida",
  },
  description:
    "Officina meccanica e gommista ad Alessandria dal 1962. Preventivo indicativo in un minuto, tagliando prenotabile online e stato della riparazione in tempo reale. Lun–ven 8–12 / 14–18:30, sabato 8–12.",
  openGraph: {
    title: "Officina Bormida · Prezzi chiari dal primo giorno",
    description:
      "Meccanica e gomme ad Alessandria, tre generazioni. Preventivo in un minuto e stato della riparazione online. (Sito dimostrativo di Apex Media.)",
    locale: "it_IT",
    type: "website",
    siteName: "Officina Bormida",
  },
  twitter: { card: "summary_large_image" },
  // le pagine pubbliche si indicizzano (è una demo di portfolio dichiarata); /stato no
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#FFC400",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${archivo.variable} ${plex.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#contenuto" className="sr-only-focusable btn btn-giallo fixed left-3 top-3 z-[100]">
          Vai al contenuto
        </a>
        {children}
        <BadgeApex />
      </body>
    </html>
  );
}
