import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Schibsted_Grotesk } from "next/font/google";
import { Guscio } from "@/components/guscio/Guscio";
import { MAISON } from "@data/maison";
import { COLLEZIONE } from "@data/collezione";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"], variable: "--font-bodoni", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-schibsted", display: "swap" });

const descrizione =
  "Boutique in Corso Roma ad Alessandria. Cappotti, sartoriale uomo e donna, cashmere, camicie e pelletteria della nostra linea d'atelier, cuciti da sette laboratori italiani. Shopping privato su appuntamento e sartoria per le modifiche.";

export const metadata: Metadata = {
  metadataBase: new URL(MAISON.sito),
  title: { default: "GRUCCIA · Maison · Alessandria", template: "%s · GRUCCIA" },
  description: descrizione,
  openGraph: {
    title: "GRUCCIA · Inverno 2026-27",
    description: `${descrizione} (Sito dimostrativo di Apex Media, attività non reale.)`,
    locale: "it_IT",
    type: "website",
    siteName: "GRUCCIA",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Una modella e un modello con i cappotti della collezione davanti alla scritta GRUCCIA" }],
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
  priceRange: "690 € – 9.800 €",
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${bodoni.variable} ${schibsted.variable}`} suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body>
        <noscript>
          <style>{".barra{position:absolute!important}"}</style>
        </noscript>
        <Guscio>{children}</Guscio>
      </body>
    </html>
  );
}
