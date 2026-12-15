import { CANTINA, ORARI } from "@data/cantina";
import { ESPERIENZE } from "@data/esperienze";
import type { Vino } from "@data/vini";

const json = (o: unknown) => ({ __html: JSON.stringify(o).replace(/</g, "\\u003c") });

export function DatiCantina() {
  const dati = {
    "@context": "https://schema.org",
    "@type": "Winery",
    name: CANTINA.nome,
    description: "Cantina dimostrativa (non reale) realizzata da Apex Media: vini del Monferrato, shop online e visite in cantina.",
    url: CANTINA.url,
    email: CANTINA.email,
    foundingDate: String(CANTINA.dal),
    image: `${CANTINA.url}/foto/alba.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: CANTINA.via,
      postalCode: CANTINA.cap,
      addressLocality: CANTINA.comune,
      addressRegion: CANTINA.provincia,
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: CANTINA.lat, longitude: CANTINA.lng },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:30", closes: "18:30" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "10:00", closes: "13:00" },
    ],
    hasMap: `https://www.openstreetmap.org/?mlat=${CANTINA.lat}&mlon=${CANTINA.lng}`,
    keywords: ORARI.length ? "Barbera, Grignolino, Dolcetto, Cortese, metodo classico, Monferrato" : undefined,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={json(dati)} />;
}

export function DatiVino({ vino }: { vino: Vino }) {
  const dati = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${vino.nome} ${vino.denominazione} ${vino.annata}`,
    description: vino.riga,
    image: `${CANTINA.url}/vini/${vino.slug}/opengraph-image`,
    brand: { "@type": "Brand", name: CANTINA.nome },
    category: "Vino",
    additionalProperty: [
      { "@type": "PropertyValue", name: "Vitigno", value: vino.vitigno },
      { "@type": "PropertyValue", name: "Annata", value: String(vino.annata) },
      { "@type": "PropertyValue", name: "Gradazione", value: vino.gradazione },
    ],
    offers: {
      "@type": "Offer",
      price: (vino.prezzo / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: `${CANTINA.url}/vini/${vino.slug}`,
      shippingDetails: { "@type": "OfferShippingDetails", shippingDestination: { "@type": "DefinedRegion", addressCountry: "IT" } },
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={json(dati)} />;
}

export function DatiEsperienze() {
  const luogo = {
    "@type": "Place",
    name: CANTINA.nome,
    address: { "@type": "PostalAddress", streetAddress: CANTINA.via, postalCode: CANTINA.cap, addressLocality: CANTINA.comune, addressCountry: "IT" },
  };
  const dati = ESPERIENZE.map((e) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${e.nome} · ${CANTINA.nome}`,
    description: e.cosa.join(". "),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: luogo,
    organizer: { "@type": "Organization", name: CANTINA.nome, url: CANTINA.url },
    maximumAttendeeCapacity: 12,
    duration: `PT${e.durata}M`,
    eventSchedule: {
      "@type": "Schedule",
      repeatFrequency: "P1W",
      byDay: e.giorni.map((g) => `https://schema.org/${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][g]}`),
      startTime: e.turni[0],
      scheduleTimezone: "Europe/Rome",
    },
    startDate: "2027-03-02",
    offers: { "@type": "Offer", price: (e.prezzo / 100).toFixed(2), priceCurrency: "EUR", url: `${CANTINA.url}/visita?esperienza=${e.slug}`, availability: "https://schema.org/InStock" },
  }));
  return <script type="application/ld+json" dangerouslySetInnerHTML={json(dati)} />;
}
