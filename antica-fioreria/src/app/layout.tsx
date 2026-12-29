import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BOTTEGA, indicizzabile } from "@/lib/bottega";
import { NEGOZIO, listino } from "@/lib/catalogo";
import { stagioneAttiva } from "@/lib/stagioni";
import { Negozio } from "@/componenti/Negozio";
import { Testata } from "@/componenti/Testata";
import { Piede } from "@/componenti/Piede";
import { PRIMA_DEL_DISEGNO } from "@/lib/cookie";
import { AvvisoCookie } from "@/componenti/Cookie";

/* Le pagine sono statiche e si rigenerano ogni ora: così la stagione cambia da sola alla data giusta. */
export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL(BOTTEGA.dominio),
  title: { default: "Composizioni di fiori artificiali fatte a mano | Antica Fioreria del Centro", template: "%s | Antica Fioreria del Centro" },
  description: "Bottega di Alessandria: composizioni di fiori artificiali fatte a mano, una alla volta. Spedizione assicurata in tutta Italia in 48/72 ore, gratuita sopra 99 €.",
  robots: indicizzabile() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { siteName: BOTTEGA.nome, locale: "it_IT", type: "website" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#0F1C33", width: "device-width", initialScale: 1 };

export default function Pagina({ children }: { children: React.ReactNode }) {
  const stagione = stagioneAttiva();
  return (
    <html lang="it" data-stagione={stagione.id} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRIMA_DEL_DISEGNO }} />
        <link rel="preload" href="/caratteri/boska-medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/caratteri/switzer-regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="salta" href="#contenuto">Vai al contenuto</a>
        <Negozio listino={listino()} regole={{ soglia: NEGOZIO.sogliaSpedizioneGratis, extra: NEGOZIO.extra }}>
          <Testata stagione={stagione} />
          <main id="contenuto">{children}</main>
          <Piede />
        </Negozio>
        <AvvisoCookie />
      </body>
    </html>
  );
}
