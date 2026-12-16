import type { Metadata, Viewport } from "next";
import { Antonio, Azeret_Mono } from "next/font/google";
import { SALA } from "@data/sala";
import "./globals.css";

const antonio = Antonio({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--f-titoli", display: "swap" });
const azeret = Azeret_Mono({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--f-mono", display: "swap" });

const indicizza = process.env.NEXT_PUBLIC_INDICIZZA === "1";

export const metadata: Metadata = {
  metadataBase: new URL(SALA.sito),
  title: "Cinema Moderno · Sala d'essai ad Alessandria",
  description:
    "Una sala sola, 180 poltrone di velluto, film in lingua originale e cineforum il mercoledì. Via Trotti 27, Alessandria. Scegli il posto e compra il biglietto in un minuto.",
  openGraph: {
    title: "Cinema Moderno · Alessandria",
    description: "Sala d'essai dal 1938. Siediti, si spengono le luci.",
    locale: "it_IT",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "La sala del Cinema Moderno vista dall'ultima fila, luci spente" }],
  },
  twitter: { card: "summary_large_image" },
  robots: indicizza ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0B0A09", width: "device-width", initialScale: 1, viewportFit: "cover" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MovieTheater",
  name: SALA.nome,
  description: "Sala d'essai indipendente: rassegne, film in lingua originale, cineforum il mercoledì, matinée per le scuole. Attività dimostrativa.",
  address: { "@type": "PostalAddress", streetAddress: SALA.indirizzo, postalCode: SALA.cap, addressLocality: SALA.citta, addressCountry: "IT" },
  screenCount: 1,
  seatingCapacity: SALA.posti,
  url: SALA.sito,
  image: `${SALA.sito}/og.jpg`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${antonio.variable} ${azeret.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
