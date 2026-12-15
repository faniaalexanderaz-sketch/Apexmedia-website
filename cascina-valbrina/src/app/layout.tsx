import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Gate } from "@/components/Gate";
import { Provider } from "@/components/Provider";
import { BadgeApex } from "@/components/BadgeApex";
import { Carrello } from "@/components/shop/Carrello";
import { DatiCantina } from "@/components/DatiStrutturati";
import { CANTINA } from "@data/cantina";
import "./globals.css";

const erode = localFont({
  src: [
    { path: "./fonts/Erode-Variable.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/Erode-VariableItalic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-erode",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const switzer = localFont({
  src: [
    { path: "./fonts/Switzer-Variable.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/Switzer-VariableItalic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-switzer",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(CANTINA.url),
  title: {
    default: "Cascina Valbrina · Vini del Monferrato, shop e visite in cantina",
    template: "%s · Cascina Valbrina",
  },
  description:
    "Barbera, Grignolino, Dolcetto, Cortese e un metodo classico da otto vigne a Vignale Monferrato. Esplora le parcelle, componi la tua cassa da 6 con il 10% di sconto e prenota una degustazione in cantina.",
  applicationName: "Cascina Valbrina",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Cascina Valbrina",
    title: "Cascina Valbrina · Otto vigne, sei vini, una cantina nel Monferrato",
    description: "Esplora le parcelle sulla mappa, ordina i vini con spedizione gratis da 90 € e prenota una degustazione.",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Cantina inventata: non si fa indicizzare. Per un cliente vero: INDICIZZA=1 su Vercel.
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F2EBDD",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Prima del primo disegno: età già confermata? movimento ridotto scelto nel piè di pagina?
const SCRIPT_TESTA = `try{var d=document.documentElement;if(localStorage.getItem("cv-eta")==="ok")d.dataset.eta="ok";d.dataset.movimento=localStorage.getItem("cv-movimento")==="ridotto"?"ridotto":"pieno";if(d.dataset.movimento!=="ridotto"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("anima")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${erode.variable} ${switzer.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TESTA }} />
      </head>
      <body>
        <Provider />
        <div id="sito">
          <Header />
          <main id="contenuto">{children}</main>
          <Footer />
          <Carrello />
          <BadgeApex />
        </div>
        <Gate />
        <DatiCantina />
      </body>
    </html>
  );
}
