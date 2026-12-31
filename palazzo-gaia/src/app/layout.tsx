import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cormorant_Garamond } from "next/font/google";
import { PALAZZO } from "@data/palazzo";
import { DatiStrutturati } from "@/components/DatiStrutturati";
import "./globals.css";
import "./home.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["normal"], variable: "--font-cormorant", display: "swap" });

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
    title: "Palazzo Gaia · Dodici camere in un palazzo del 1871",
    description: "12 camere in un palazzo dell'Ottocento ad Alessandria. Prenota direttamente: cancellazione gratuita fino a 48 ore prima.",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Attività inventata: niente indicizzazione. Per un cliente vero: INDICIZZA=1 su Vercel.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#2C4636",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Prima del primo disegno: si anima solo se il sistema non chiede movimento ridotto
// (e se non c'è ?statico). Così la versione statica non lampeggia.
const SCRIPT_TESTA = `try{var d=document.documentElement;var s=location.search.indexOf("statico")>-1;if(!s&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("anima");}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${cormorant.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TESTA }} />
        <DatiStrutturati />
      </head>
      <body>
        <a className="salta" href="/prenota#prenota">
          Vai alla prenotazione
        </a>
        {children}
      </body>
    </html>
  );
}
