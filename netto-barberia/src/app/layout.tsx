import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { LOCALE } from "@data/locale";
import "./globals.css";

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-sans", display: "swap" });

const indicizza = process.env.NEXT_PUBLIC_INDICIZZA === "1";

export const metadata: Metadata = {
  metadataBase: new URL(LOCALE.sito),
  title: "Netto Barberia · Barbiere su appuntamento ad Alessandria",
  description:
    "Due barbieri, sette servizi, solo su appuntamento. Taglio 25 €, taglio e barba 38 €. Corso Roma 88, Alessandria. Scegli l'ora online.",
  openGraph: {
    title: "Netto Barberia · Alessandria",
    description: "Barbiere su appuntamento in Corso Roma 88. Taglio 25 €, taglio e barba 38 €.",
    locale: "it_IT",
    type: "website",
  },
  robots: indicizza ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#E9EBEA" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={sans.variable}>
      <body>
        <noscript>
          <style>{".voce-pannello{grid-template-rows:1fr}.voce-pannello-dentro{visibility:visible}"}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
