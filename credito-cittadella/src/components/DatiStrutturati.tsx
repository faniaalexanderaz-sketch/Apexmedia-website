import { BANCA } from "@data/filiale";

/** schema.org BankOrCreditUnion con gli orari. Il nome è quello inventato. */
export function DatiStrutturati() {
  const url = process.env.NEXT_PUBLIC_SITE_URL ?? "https://credito-cittadella.vercel.app";
  const giorni = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((g) => `https://schema.org/${g}`);
  const dati = {
    "@context": "https://schema.org",
    "@type": "BankOrCreditUnion",
    name: `${BANCA.nome} – ${BANCA.filiale}`,
    description: "Banca inventata: sito dimostrativo realizzato da Apex Media. Non è una banca reale.",
    url,
    telephone: "+390131000451",
    address: {
      "@type": "PostalAddress",
      streetAddress: BANCA.indirizzo,
      postalCode: BANCA.cap,
      addressLocality: BANCA.citta,
      addressRegion: BANCA.provincia,
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: BANCA.geo.lat, longitude: BANCA.geo.lng },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: giorni, opens: "08:30", closes: "13:30" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: giorni, opens: "14:45", closes: "16:00" },
    ],
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Ingresso senza gradini", value: true },
      { "@type": "LocationFeatureSpecification", name: "Bagno accessibile", value: true },
    ],
    currenciesAccepted: "EUR",
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dati).replace(/</g, "\\u003c") }} />;
}
