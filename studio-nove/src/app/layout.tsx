import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Karla } from "next/font/google";
import { SALONE } from "@data/salone";
import { SERVIZI_PRENOTABILI } from "@/lib/agenda";
import { StatoProvider } from "@/components/Stato";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--f-bodoni", display: "swap" });
const karla = Karla({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-karla", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SALONE.sito),
  title: "Studio N°9 · Parrucchieri, colore e balayage ad Alessandria",
  description:
    "Salone unisex in Via Dante 9 ad Alessandria. Balayage da 120 €, colore da 45 €, taglio donna da 38 €. Prenoti online con i tempi di posa veri e provi il tuo colore prima di venire.",
  openGraph: {
    title: "Studio N°9 · Il colore è una conversazione.",
    description: "Balayage, schiariture e colori fashion ad Alessandria. Prenota online o prova il tuo colore. (Sito dimostrativo di Apex Media.)",
    locale: "it_IT",
    type: "website",
    siteName: "Studio N°9",
  },
  twitter: { card: "summary_large_image" },
  // Attività inventata: niente risultati di ricerca salvo NEXT_PUBLIC_INDICIZZA=1.
  robots: process.env.NEXT_PUBLIC_INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = { themeColor: "#FAF7F2", width: "device-width", initialScale: 1 };

const schema = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: SALONE.nome,
  url: SALONE.sito,
  telephone: SALONE.telefonoLink,
  priceRange: "22 € – 220 €",
  address: { "@type": "PostalAddress", streetAddress: SALONE.via, postalCode: SALONE.cap, addressLocality: SALONE.citta, addressRegion: SALONE.provincia, addressCountry: "IT" },
  geo: { "@type": "GeoCoordinates", latitude: SALONE.lat, longitude: SALONE.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Friday", "Saturday"], opens: "09:00", closes: "19:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Thursday", opens: "09:00", closes: "21:00" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Listino",
    itemListElement: SERVIZI_PRENOTABILI.filter((s) => s.prezzo.corti > 0).map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.nome, description: s.nota },
      priceSpecification: { "@type": "PriceSpecification", minPrice: s.prezzo.corti, maxPrice: s.prezzo.lunghi, priceCurrency: "EUR" },
    })),
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${bodoni.variable} ${karla.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <StatoProvider>{children}</StatoProvider>
      </body>
    </html>
  );
}
