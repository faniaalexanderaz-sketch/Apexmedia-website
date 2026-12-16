import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { STUDIO } from "@data/studio";
import { Movimento } from "@/components/Movimento";
import { Testata } from "@/components/Testata";
import { Loader } from "@/components/Loader";
import { DatiStrutturati } from "@/components/DatiStrutturati";
import "./globals.css";

const spectral = localFont({
  src: [
    { path: "./fonts/spectral-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/spectral-latin-300-italic.woff2", weight: "300", style: "italic" },
    { path: "./fonts/spectral-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/spectral-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/spectral-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-spectral",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

// Il maiuscoletto di Spectral (stesso disegno, famiglia "Spectral SC").
const spectralSc = localFont({
  src: [
    { path: "./fonts/spectral-sc-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/spectral-sc-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-spectral-sc",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const albert = localFont({
  src: [
    { path: "./fonts/albert-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/albert-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/albert-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-albert",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const descrizione =
  "Studio legale ad Alessandria: famiglia e separazioni, lavoro, condominio e locazioni, eredità, recupero crediti per piccole imprese. Prima consulenza di 45 minuti a 60 €, preventivo scritto gratuito.";

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO.url),
  title: {
    default: "Studio Legale Ferraris & Bianchi · Avvocati ad Alessandria",
    template: "%s · Studio Legale Ferraris & Bianchi",
  },
  description: descrizione,
  applicationName: "Studio Legale Ferraris & Bianchi",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Studio Legale Ferraris & Bianchi",
    title: "Studio Legale Ferraris & Bianchi · Alessandria",
    description: "Quattro avvocati, cinque materie, una prima consulenza chiara: 45 minuti, 60 €, scalati se ci affidi l'incarico.",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Studio inventato: niente indicizzazione, salvo INDICIZZA=1.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F5F2EA",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Prima del primo disegno: si anima solo se il sistema non chiede movimento ridotto,
// il loader parte solo alla prima visita.
const SCRIPT_TESTA = `try{var d=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("anima");if(!localStorage.getItem("fb-visto"))d.classList.add("prima-visita")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${spectral.variable} ${spectralSc.variable} ${albert.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TESTA }} />
        <DatiStrutturati />
      </head>
      <body>
        <a className="salta" href="#contenuto">
          Vai al contenuto
        </a>
        <Loader />
        <Testata />
        <div id="contenuto">{children}</div>
        <Movimento />
      </body>
    </html>
  );
}
