import type { Metadata, Viewport } from "next";
import { Archivo, Manrope } from "next/font/google";
import "./globals.css";
import { SITO } from "@/lib/sito";
import { ANTICIPO, GIORNI_CONSEGNA, PACCHETTI, RATE } from "@/lib/offerta";
import { ConsensoPigro } from "@/components/Pigri";

// Archivo variabile con l'asse della larghezza (wdth): normale per i titoli, 125 per logo e numeri
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: "variable",
  style: "normal",
  axes: ["wdth"],
  display: "swap",
});

// Il corsivo serve a poche parole: si carica a parte, senza precaricarlo (la pagina parte prima)
const archivoCorsivo = Archivo({
  variable: "--font-archivo-corsivo",
  subsets: ["latin"],
  weight: "variable",
  style: "italic",
  axes: ["wdth"],
  display: "swap",
  preload: false,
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
