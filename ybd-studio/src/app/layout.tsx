import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITO } from "@/lib/sito";
import Consenso from "@/components/Consenso";

const titoli = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "700"],
});

const testi = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITO.url),
  title: {
    default: "YBD Studio · Il reparto video della tua azienda, in abbonamento",
    template: "%s · YBD Studio",
  },
  description:
    "Studio di produzione video in abbonamento per aziende: video animati per social, pubblicità e YouTube. Team dedicato, consegna in 48 ore, da 190 € al mese. Prova il primo video a 49 €.",
  applicationName: "YBD Studio",
  openGraph: { type: "website", locale: "it_IT", siteName: "YBD Studio" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#16121F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={`${titoli.variable} ${testi.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Segna che c'è JavaScript: solo allora gli elementi partono nascosti per entrare a scatto */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#contenuto"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-lime focus:px-5 focus:py-3 focus:text-ink focus:font-semibold"
        >
          Vai al contenuto
        </a>
        {children}
        <Consenso />
      </body>
    </html>
  );
}
