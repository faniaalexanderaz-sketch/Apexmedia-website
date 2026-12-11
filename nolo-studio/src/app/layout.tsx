import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SITO } from "@/lib/sito";
import { ANTICIPO, GIORNI_CONSEGNA, PACCHETTI, RATE } from "@/lib/offerta";
import { ConsensoPigro } from "@/components/Pigri";

// Archivo ritagliato (src/app/fonts): solo peso 900, larghezza da 100 a 125 (righe "larghe").
// Fatto con fontTools dal file di Google Fonts: 23 KB invece di 87 (il corsivo 27 invece di 99).
const archivo = localFont({
  variable: "--font-archivo",
  src: [{ path: "./fonts/archivo-900.woff2", weight: "900", style: "normal" }],
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  display: "swap",
  fallback: ["Arial Black", "Arial", "sans-serif"],
});

// Il corsivo serve a poche parole: si carica a parte, senza precaricarlo (la pagina parte prima)
const archivoCorsivo = localFont({
  variable: "--font-archivo-corsivo",
  src: [{ path: "./fonts/archivo-900-corsivo.woff2", weight: "900", style: "italic" }],
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  display: "swap",
  preload: false,
  fallback: ["Arial Black", "Arial", "sans-serif"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const rata = PACCHETTI[0].rata;

export const metadata: Metadata = {
  metadataBase: new URL(SITO.url),
  title: {
    default: `Nolo Studio · Il tuo sito a rate, da ${rata} € al mese`,
    template: "%s · Nolo Studio",
  },
  description: `Sito, landing page o app su misura, online in ${GIORNI_CONSEGNA} giorni. Parti con ${ANTICIPO} €, poi da ${rata} € al mese per ${RATE} mesi. Hosting, dominio, modifiche e assistenza inclusi. Alla fine il sito è tuo.`,
  applicationName: "Nolo Studio",
  openGraph: { type: "website", locale: "it_IT", siteName: "Nolo Studio" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#060405",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={`${archivo.variable} ${archivoCorsivo.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* Segna che c'è JavaScript: solo allora i titoli partono nascosti per entrare */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-rosso focus:px-5 focus:py-3 focus:font-bold"
        >
          Vai al contenuto
        </a>
        {children}
        <ConsensoPigro />
      </body>
    </html>
  );
}
