import type { Metadata, Viewport } from "next";
import { Kalam, Lexend, Rubik } from "next/font/google";
import { CLINICA } from "@data/clinica";
import { MOTIVI } from "@data/prestazioni";
import { VETERINARI } from "@data/veterinari";
import "./globals.css";

const titoli = Rubik({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--f-titoli", display: "swap" });
const testi = Lexend({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--f-testi", display: "swap" });
const mano = Kalam({ subsets: ["latin"], weight: ["400"], variable: "--f-mano", display: "swap", preload: false });

const INDICIZZA = process.env.NEXT_PUBLIC_INDICIZZA === "1";
const DESCRIZIONE =
  "Clinica veterinaria ad Alessandria dal 1994. Tre veterinari, visite su appuntamento, vaccinazioni, ecografie, analisi in sede e pronto soccorso. Prenotazione online in sei passi.";

export const metadata: Metadata = {
  metadataBase: new URL(CLINICA.sito),
  title: { default: "Clinica Veterinaria Rossetti · Alessandria, dal 1994", template: "%s · Clinica Veterinaria Rossetti" },
  description: DESCRIZIONE,
  applicationName: CLINICA.nome,
  alternates: { canonical: "/" },
  robots: INDICIZZA ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "it_IT",
    url: "/",
    siteName: CLINICA.nome,
    title: "Clinica Veterinaria Rossetti · Alessandria, dal 1994",
    description: DESCRIZIONE,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Medaglietta in acciaio della Clinica Veterinaria Rossetti" }],
  },
  twitter: { card: "summary_large_image", title: "Clinica Veterinaria Rossetti", description: DESCRIZIONE, images: ["/og.jpg"] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#F3EEE4", width: "device-width", initialScale: 1 };

/** schema.org: clinica veterinaria con orari e prestazioni. I dati sono dimostrativi. */
const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "VeterinaryCare",
  name: CLINICA.nome,
  description: `${DESCRIZIONE} Sito dimostrativo: attività non reale.`,
  url: CLINICA.sito,
  image: `${CLINICA.sito}/og.jpg`,
  telephone: CLINICA.telefonoLink,
  foundingDate: String(CLINICA.anno),
  priceRange: "€€",
  address: {
    "@type": "PostalAddress",
    streetAddress: CLINICA.via,
    postalCode: CLINICA.cap,
    addressLocality: CLINICA.citta,
    addressRegion: CLINICA.provincia,
    addressCountry: "IT",
  },
  geo: { "@type": "GeoCoordinates", latitude: CLINICA.lat, longitude: CLINICA.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "12:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "15:00", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:30", closes: "12:30" },
  ],
  employee: VETERINARI.map((v) => ({ "@type": "Person", name: v.nome, jobTitle: v.ruolo })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Prestazioni",
    itemListElement: MOTIVI.map((m) => {
      const cifre = (m.prezzo.match(/\d+/g) ?? []).map(Number);
      return {
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: m.nome, description: m.nota },
        ...(cifre.length
          ? { priceSpecification: { "@type": "PriceSpecification", priceCurrency: "EUR", minPrice: cifre[0], maxPrice: cifre[cifre.length - 1] } }
          : {}),
      };
    }),
  },
};

/** Chi ha già scelto l'audio non rivede la schermata d'ingresso, nemmeno per un fotogramma. */
const PRIMA = `try{var s=JSON.parse(localStorage.getItem("clinica-rossetti-demo")||"{}");if(s.audio===true||s.audio===false)document.documentElement.dataset.ingresso="fatto"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`${titoli.variable} ${testi.variable} ${mano.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: PRIMA }} />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      </body>
    </html>
  );
}
