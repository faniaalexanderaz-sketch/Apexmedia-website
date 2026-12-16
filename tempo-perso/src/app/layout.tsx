import type { Metadata, Viewport } from "next";
import { Gilda_Display, Sometype_Mono } from "next/font/google";
import { Guscio } from "@/components/guscio/Guscio";
import { BOTTEGA } from "@data/bottega";
import { OROLOGI } from "@data/orologi";
import "./globals.css";

const gilda = Gilda_Display({ subsets: ["latin"], weight: "400", variable: "--font-gilda", display: "swap" });
const mono = Sometype_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

const descrizione =
  "Orologeria di famiglia ad Alessandria dal 1962. Cinque orologi meccanici fatti al nostro banco (da 890 €) e revisione di orologi meccanici con preventivo scritto e stato della riparazione online.";

export const metadata: Metadata = {
  metadataBase: new URL(BOTTEGA.sito),
  title: { default: "Tempo Perso · orologiai dal 1962 · Alessandria", template: "%s · Tempo Perso" },
  description: descrizione,
  openGraph: {
    title: "Tempo Perso · orologiai dal 1962",
    description: `${descrizione} (Sito dimostrativo di Apex Media, attività non reale.)`,
    locale: "it_IT",
    type: "website",
    siteName: BOTTEGA.nome,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Il movimento di un orologio Tempo Perso" }],
  },
  twitter: { card: "summary_large_image" },
  robots: process.env.NEXT_PUBLIC_INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = { themeColor: "#121314", width: "device-width", initialScale: 1, viewportFit: "cover" };

const schema = {
  "@context": "https://schema.org",
  "@type": ["Store", "LocalBusiness"],
  name: `${BOTTEGA.nome} – ${BOTTEGA.sottotitolo}`,
  description: "Sito dimostrativo realizzato da Apex Media: attività non reale.",
  url: BOTTEGA.sito,
  telephone: BOTTEGA.telefonoLink,
  foundingDate: "1962",
  priceRange: "90 € – 2.640 €",
  address: { "@type": "PostalAddress", streetAddress: BOTTEGA.via, postalCode: BOTTEGA.cap, addressLocality: BOTTEGA.citta, addressRegion: BOTTEGA.provincia, addressCountry: "IT" },
  geo: { "@type": "GeoCoordinates", latitude: BOTTEGA.lat, longitude: BOTTEGA.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:30", closes: "12:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "15:30", closes: "19:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:30", closes: "12:30" },
  ],
  makesOffer: OROLOGI.map((o) => ({
    "@type": "Offer",
    price: o.prezzo,
    priceCurrency: "EUR",
    itemOffered: { "@type": "Product", name: `Tempo Perso ${o.nome}`, url: `${BOTTEGA.sito}/orologi/${o.slug}` },
  })),
};

// Il loader si mostra solo alla prima visita: la classe va messa prima del primo disegno.
const primaVisita = `try{if(!localStorage.getItem('tempo-perso:visto')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('primo')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${gilda.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: primaVisita }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body className="grana">
        <Guscio>{children}</Guscio>
      </body>
    </html>
  );
}
