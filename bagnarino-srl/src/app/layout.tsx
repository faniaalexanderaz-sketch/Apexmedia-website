import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SITO } from "@/config/site";
import { Testata } from "@/components/layout/Testata";
import { FasciaNegozio } from "@/components/layout/FasciaNegozio";
import { PiedePagina } from "@/components/layout/PiedePagina";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { Rivela } from "@/components/layout/Rivela";
import { Animazioni } from "@/components/layout/Animazioni";
import { JsonLd } from "@/components/JsonLd";
import { localBusiness } from "@/lib/datiStrutturati";

/* Tre font, tre ruoli (file ritagliati in src/app/fonts, vedi LEGGIMI.md) */
const archivo = localFont({
  variable: "--font-archivo",
  src: [{ path: "./fonts/archivo-display.woff2", weight: "600 800", style: "normal" }],
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  display: "swap",
  fallback: ["Arial Black", "Arial", "sans-serif"],
});

const instrument = localFont({
  variable: "--font-instrument",
  src: [{ path: "./fonts/instrument-sans.woff2", weight: "400 600", style: "normal" }],
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

/* Sul telefono: San Francisco dell'iPhone (carattere di sistema, non si scarica) e,
   sugli altri telefoni, Inter, il carattere libero più vicino. Non si precarica:
   lo scarica solo chi ne ha bisogno. */
const inter = localFont({
  variable: "--font-inter",
  src: [{ path: "./fonts/inter-variabile.woff2", weight: "100 900", style: "normal" }],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const plex = localFont({
  variable: "--font-plex",
  src: [
    { path: "./fonts/plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/plex-mono-500.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITO.url),
  title: {
    default: "Assistenza registratori di cassa Olivetti ad Alessandria | Bagnarino",
    template: "%s | Bagnarino",
  },
  applicationName: SITO.nome,
  authors: [{ name: SITO.nome }],
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: "website", locale: "it_IT", siteName: SITO.nome },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#F1EBE0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={`${archivo.variable} ${instrument.variable} ${inter.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        {/* Con JavaScript i titoli possono entrare animati; senza, restano semplicemente visibili */}
        <script dangerouslySetInnerHTML={{ __html:
              "(function(){var c=document.documentElement.classList;c.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('gsap');setTimeout(function(){if(!c.contains('gsap-pronto'))c.remove('gsap')},3500)}})()" }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#contenuto"
          className="sr-only z-[100] rounded-[4px] bg-notte px-5 py-3 font-medium text-carta focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Vai al contenuto
        </a>
        <FasciaNegozio />
        <Testata />
        <main id="contenuto" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <PiedePagina />
        <MobileActionBar />
        <Rivela />
        <Animazioni />
        <JsonLd dati={localBusiness()} />
        {/*
          Statistiche senza cookie: Vercel Analytics e Speed Insights non richiedono il banner.
          SE IN FUTURO si aggiungono Pixel Meta o Google Ads, qui serve il banner dei cookie
          e i loro script vanno caricati SOLO dopo il consenso.
        */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
