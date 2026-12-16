import type { Metadata, Viewport } from "next";
import { Bellefair, Schibsted_Grotesk } from "next/font/google";
import { Guscio } from "@/components/guscio/Guscio";
import { MAISON } from "@data/maison";
import { COLLEZIONE } from "@data/collezione";
import "./globals.css";

const bellefair = Bellefair({ subsets: ["latin"], weight: "400", variable: "--font-bellefair", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-schibsted", display: "swap" });

const descrizione =
  "Boutique in Corso Roma ad Alessandria. Cappotti, sartoriale uomo e donna, cashmere, camicie e pelletteria della nostra linea d'atelier, cuciti da sette laboratori italiani. Shopping privato su appuntamento e sartoria per le modifiche.";

export const metadata: Metadata = {
  metadataBase: new URL(MAISON.sito),
  title: { default: "GRUCCIA · Maison · Alessandria", template: "%s · GRUCCIA" },
  description: descrizione,
  openGraph: {
    title: "GRUCCIA · Autunno–Inverno 2026",
    description: `${descrizione} (Sito dimostrativo di Apex Media, attività non reale.)`,
    locale: "it_IT",
    type: "website",
    siteName: "GRUCCIA",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Un cappotto cammello sotto i portici, nella nebbia del mattino" }],
  },
  twitter: { card: "summary_large_image" },
  robots: process.env.NEXT_PUBLIC_INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = { themeColor: "#F4F1EA", width: "device-width", initialScale: 1, viewportFit: "cover" };

const schema = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: "GRUCCIA – Maison",
  description: "Sito dimostrativo realizzato da Apex Media: attività non reale.",
  url: MAISON.sito,
  image: `${MAISON.sito}/og.jpg`,
  priceRange: "290 € – 2.800 €",
  address: { "@type": "PostalAddress", streetAddress: MAISON.via, postalCode: MAISON.cap, addressLocality: MAISON.citta, addressRegion: MAISON.provincia, addressCountry: "IT" },
  geo: { "@type": "GeoCoordinates", latitude: MAISON.lat, longitude: MAISON.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "10:00", closes: "13:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "15:30", closes: "19:30" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Autunno–Inverno 2026",
    itemListElement: COLLEZIONE.map((c) => ({
      "@type": "Offer",
      price: c.prezzo,
      priceCurrency: "EUR",
      itemOffered: { "@type": "Product", name: c.nome, url: `${MAISON.sito}/capi/${c.slug}` },
    })),
  },
};

// Il sipario d'apertura solo alla prima visita: la classe va messa prima del primo disegno.
const primaVisita = `try{if(!localStorage.getItem('gruccia:visto')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&location.pathname==='/')document.documentElement.classList.add('primo')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${bellefair.variable} ${schibsted.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: primaVisita }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body>
        <Guscio>{children}</Guscio>
      </body>
    </html>
  );
}
