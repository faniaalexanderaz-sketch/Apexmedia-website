import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Cinzel, Jost, Pinyon_Script } from "next/font/google";
import "./globals.css";
import { SITO, catalogoDemo, OG_IMMAGINE } from "@/lib/site";
import { getProdotti } from "@/lib/catalog";
import { toCard } from "@/lib/catalog/card";
import { locale } from "@/i18n";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Concierge } from "@/components/layout/Concierge";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { PageVeil } from "@/components/motion/PageVeil";
import { Cursore } from "@/components/motion/Cursore";
import { Movimento } from "@/components/motion/Movimento";

// Quattro caratteri, ognuno con un ruolo:
// Bodoni Moda (titoli, contrasto da rivista di moda), Cinzel (maiuscole incise: etichette, menu, bottoni),
// Pinyon Script (firma in oro, pochissimo), Jost (testi, pulito e leggibile).
const display = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  preload: true,
});
const incisa = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], display: "swap", preload: true });
const firma = Pinyon_Script({ variable: "--font-pinyon", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const testo = Jost({ variable: "--font-jost", subsets: ["latin"], display: "swap", preload: true });

export const metadata: Metadata = {
  metadataBase: new URL(SITO.url),
  title: {
    default: "Aurum Noir · Caviale, Ibérico de Bellota ed eccellenze rare",
    template: "%s · Aurum Noir",
  },
  description: SITO.descrizione,
  applicationName: SITO.nome,
  openGraph: { type: "website", locale: "it_IT", siteName: SITO.nomeEsteso, images: OG_IMMAGINE },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Prima del primo frame: segna il JS e se chiedere il consenso ai cookie (l'intro è stata tolta: la home parte subito)
const SCRIPT_TESTA = `(function(){var d=document.documentElement;d.classList.add('js');try{if(!localStorage.getItem('an-consenso-v1'))d.classList.add('consenso-chiedi');}catch(e){}})()`;

const UPSELL = ["cucchiaini-madreperla", "coppa-ghiaccio", "jamonero", "coltello-jamon", "burro-tartufo"];

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const proposte = (await getProdotti(UPSELL)).map((p) => toCard(p));
  return (
    <html lang={locale} className={`${display.variable} ${incisa.variable} ${firma.variable} ${testo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TESTA }} />
      </head>
      <body className="min-h-dvh">
        <div id="atmosfera" aria-hidden="true" />
        <div id="grana" aria-hidden="true" />
        <a href="#contenuto" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-aurum focus:px-5 focus:py-3 focus:text-noir">
          Vai al contenuto
        </a>
        <Header demo={catalogoDemo} />
        <main id="contenuto" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <CartDrawer proposte={proposte} />
        <Concierge />
        <CookieConsent />
        <PageVeil />
        <Cursore />
        <Movimento />
      </body>
    </html>
  );
}
