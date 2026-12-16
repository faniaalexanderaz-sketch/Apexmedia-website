import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PALAZZO } from "@data/palazzo";
import { Cursore } from "@/components/Cursore";
import { Porte } from "@/components/Porte";
import { DatiStrutturati } from "@/components/DatiStrutturati";
import "./globals.css";

const caslon = localFont({
  src: [
    { path: "./fonts/LibreCaslonDisplay.woff2", weight: "400", style: "normal" },
    // Libre Caslon Display non ha il corsivo: per i nomi delle camere usiamo il corsivo
    // del Libre Caslon Text, stesso disegno e stesso autore.
    { path: "./fonts/LibreCaslonText-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-caslon",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const jost = localFont({
  src: [
    { path: "./fonts/Jost.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/Jost-Italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-jost",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const descrizione =
  "Boutique hotel in un palazzo del 1871 nel centro di Alessandria: 12 camere tutte diverse, soffitti affrescati, colazione in cortile e una biblioteca in mansarda. Prenotazione diretta al miglior prezzo.";

export const metadata: Metadata = {
  metadataBase: new URL(PALAZZO.url),
  title: {
    default: "Palazzo Gaia · 12 camere in centro ad Alessandria",
    template: "%s · Palazzo Gaia",
  },
  description: descrizione,
  applicationName: "Palazzo Gaia",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Palazzo Gaia",
    title: "Palazzo Gaia · Si sale con l'ascensore del 1912",
    description: "12 camere in un palazzo dell'Ottocento ad Alessandria. Prenota direttamente: cancellazione gratuita fino a 48 ore prima.",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Attività inventata: niente indicizzazione. Per un cliente vero: INDICIZZA=1 su Vercel.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#EFE7DA",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Prima del primo disegno: si anima solo se il sistema non chiede movimento ridotto
// (e se non c'è ?statico). Così la versione statica non lampeggia.
const SCRIPT_TESTA = `try{var d=document.documentElement;var s=location.search.indexOf("statico")>-1;if(!s&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("anima");if(!localStorage.getItem("pg-visto"))d.classList.add("prima-visita")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${caslon.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TESTA }} />
        <DatiStrutturati />
      </head>
      <body>
        <a className="salta" href="/prenota#prenota">
          Vai alla prenotazione
        </a>
        {children}
        <Porte />
        <Cursore />
      </body>
    </html>
  );
}
