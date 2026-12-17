import type { Metadata, Viewport } from "next";
import { Cutive_Mono, Petrona, Stardos_Stencil } from "next/font/google";
import { AGENZIA } from "@data/agenzia";
import { VIAGGI } from "@data/viaggi";
import "./globals.css";

const petrona = Petrona({ subsets: ["latin"], style: "normal", variable: "--font-petrona", display: "swap" });
// il corsivo non serve alla prima schermata: si scarica senza precaricamento
const petronaCorsivo = Petrona({ subsets: ["latin"], style: "italic", variable: "--font-petrona-c", display: "swap", preload: false });
const cutive = Cutive_Mono({ subsets: ["latin"], weight: "400", variable: "--font-cutive", display: "swap" });
const stardos = Stardos_Stencil({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-stardos", display: "swap", preload: false });

const descrizione =
  "Agenzia di viaggi ad Alessandria dal 1986, in piazza Garibaldi 31. Viaggi su misura, viaggi di nozze con lista nozze, tour di gruppo accompagnati. Otto itinerari con programma giorno per giorno e prezzo di partenza. Preventivo scritto entro 48 ore lavorative.";

export const metadata: Metadata = {
  metadataBase: new URL(AGENZIA.sito),
  title: { default: "Ghilardi Viaggi · agenzia di viaggi ad Alessandria dal 1986", template: "%s · Ghilardi Viaggi" },
  description: descrizione,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Ghilardi Viaggi · agenzia di viaggi ad Alessandria dal 1986",
    description: `${descrizione} Sito dimostrativo realizzato da Apex Media. Attività, persone e prodotti non reali.`,
    locale: "it_IT",
    type: "website",
    siteName: AGENZIA.nome,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Il passaporto di Ghilardi Viaggi, copertina in tela bordeaux con scritta in oro, su un piano di feltro blu" }],
  },
  twitter: { card: "summary_large_image" },
  robots: process.env.INDICIZZA === "1" ? { index: true, follow: true } : { index: false, follow: true },
};

export const viewport: Viewport = { themeColor: "#0f131a", width: "device-width", initialScale: 1, viewportFit: "cover" };

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TravelAgency",
      "@id": `${AGENZIA.sito}/#agenzia`,
      name: AGENZIA.nome,
      legalName: AGENZIA.ragione,
      description: "Sito dimostrativo realizzato da Apex Media. Attività, persone e prodotti non reali.",
      url: AGENZIA.sito,
      telephone: AGENZIA.telefonoLink,
      email: AGENZIA.email,
      foundingDate: String(AGENZIA.fondazione),
      image: `${AGENZIA.sito}/og.jpg`,
      priceRange: "1.390 € – 4.950 €",
      address: { "@type": "PostalAddress", streetAddress: AGENZIA.via, postalCode: AGENZIA.cap, addressLocality: AGENZIA.citta, addressRegion: AGENZIA.provincia, addressCountry: "IT" },
      geo: { "@type": "GeoCoordinates", latitude: AGENZIA.lat, longitude: AGENZIA.lng },
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "12:30" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "15:00", closes: "19:00" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "12:30" },
      ],
    },
    ...VIAGGI.map((v) => ({
      "@type": "TouristTrip",
      "@id": `${AGENZIA.sito}/#${v.slug}`,
      name: `${v.nome}: ${v.sottotitolo}`,
      description: v.sommario,
      touristType: v.formula,
      provider: { "@id": `${AGENZIA.sito}/#agenzia` },
      offers: { "@type": "Offer", price: v.prezzoDa, priceCurrency: "EUR", availability: "https://schema.org/InStock", url: `${AGENZIA.sito}/#viaggio-${v.gruppo === "a" ? 1 : 2}` },
      itinerary: {
        "@type": "ItemList",
        numberOfItems: v.itinerario.length,
        itemListElement: v.itinerario.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: `Giorno ${g.g}: ${g.titolo}`, description: g.testo })),
      },
    })),
  ],
};

/* Prima del primo disegno: c'è JavaScript, e chi ha già scelto l'audio non rivede la domanda. */
const avvio = `(function(){var h=document.documentElement;h.classList.remove('senza-js');try{var s=JSON.parse(localStorage.getItem('ghilardi-viaggi-demo')||'{}').state;if(s&&typeof s.audio==='boolean')h.classList.add('torna')}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it" className={`senza-js ${petrona.variable} ${petronaCorsivo.variable} ${cutive.variable} ${stardos.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: avvio }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
