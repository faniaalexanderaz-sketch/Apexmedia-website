import { STUDIO } from "@data/studio";
import { AVVOCATI } from "@data/avvocati";
import { MATERIE } from "@data/materie";

/** schema.org LegalService con avvocati, materie e orari. */
export function DatiStrutturati() {
  const dati = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "@id": `${STUDIO.url}/#studio`,
    name: STUDIO.ragione,
    url: STUDIO.url,
    image: `${STUDIO.url}/img/sala-riunioni.jpg`,
    description: "Studio legale ad Alessandria. Demo realizzata da Apex Media: studio non reale.",
    foundingDate: String(STUDIO.fondazione),
    priceRange: "Prima consulenza 60 €",
    address: {
      "@type": "PostalAddress",
      streetAddress: STUDIO.via,
      postalCode: STUDIO.cap,
      addressLocality: STUDIO.citta,
      addressRegion: STUDIO.provincia,
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: STUDIO.geo.lat, longitude: STUDIO.geo.lng },
    openingHoursSpecification: STUDIO.orariSchema.map((o) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: o.giorni,
      opens: o.apre,
      closes: o.chiude,
    })),
    areaServed: { "@type": "City", name: "Alessandria" },
    knowsAbout: MATERIE.map((m) => m.titolo),
    employee: AVVOCATI.map((a) => ({
      "@type": "Person",
      name: `${a.titolo} ${a.nome}`,
      jobTitle: "Avvocato",
      knowsAbout: a.materie,
      image: `${STUDIO.url}/img/${a.foto}-640.webp`,
    })),
    makesOffer: {
      "@type": "Offer",
      name: "Prima consulenza (45 minuti)",
      price: "60",
      priceCurrency: "EUR",
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dati) }} />;
}
