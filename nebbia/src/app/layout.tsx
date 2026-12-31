import type { Metadata, Viewport } from "next";
import { Italiana, Fragment_Mono, Alegreya_Sans } from "next/font/google";
import { Guscio } from "@/components/Guscio";
import { BOTTEGA } from "@data/bottega";
import "./globals.css";

const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--font-italiana", display: "swap" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--font-fragment", display: "swap" });
// i testi: un senza grazie umanista, leggibile a 16 px; il mono resta solo per prezzi, millilitri e tabelle
const testo = Alegreya_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], style: ["normal", "italic"], variable: "--font-testo", display: "swap" });

const sito = process.env.NEXT_PUBLIC_SITO ?? "https://nebbia-profumi.vercel.app";
const descrizione =
  "Sei profumi fatti ad Alessandria con la nebbia della pianura: Prima Nebbia, Cittadella, Argine, Feltro, Sabato, Brina. 50 ml 95 €, 100 ml 140 €, campioncino 6 €. Spedizione gratuita sopra 80 €.";

export const metadata: Metadata = {
  metadataBase: new URL(sito),
  title: { default: "Nebbia · Profumi d'Alessandria", template: "%s · Nebbia" },
  description: descrizione,
  openGraph: {
    title: "Nebbia · Profumi d'Alessandria",
    description: `${descrizione} (Demo realizzata da Apex Media. Attività non reale.)`,
    locale: "it_IT",
    type: "website",
    siteName: "Nebbia",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "I sei flaconi di Nebbia e l'organo delle materie prime sul banco del profumiere" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  // Attività inventata: fuori dai risultati di ricerca salvo NEXT_PUBLIC_INDICIZZA=1.
  robots: process.env.NEXT_PUBLIC_INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#DDB47A", width: "device-width", initialScale: 1, viewportFit: "cover" };

const schema = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "Nebbia · Profumi d'Alessandria",
  description: "Sito dimostrativo realizzato da Apex Media: attività non reale.",
  url: sito,
  priceRange: "6 € – 140 €",
  address: { "@type": "PostalAddress", streetAddress: BOTTEGA.via, postalCode: "15121", addressLocality: "Alessandria", addressRegion: "AL", addressCountry: "IT" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:30", closes: "19:30" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${italiana.variable} ${mono.variable} ${testo.variable}`} suppressHydrationWarning>
      <head>
        {/* prima del primo disegno: i titoli che emergono partono nascosti solo se c'è JavaScript */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <Guscio>{children}</Guscio>
      </body>
    </html>
  );
}
