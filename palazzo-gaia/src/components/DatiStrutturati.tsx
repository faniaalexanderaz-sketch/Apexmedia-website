import { PALAZZO } from "@data/palazzo";
import { CAMERE } from "@data/camere";
import { prezzoDa } from "@/lib/prezzi";

/** schema.org Hotel con le 12 camere. */
export function DatiStrutturati() {
  const dati = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: PALAZZO.nome,
    description: "Boutique hotel con 12 camere in un palazzo del 1871 nel centro di Alessandria. Attività dimostrativa (demo Apex Media).",
    url: PALAZZO.url,
    telephone: PALAZZO.telefono,
    image: `${PALAZZO.url}/img/ritagli/facciata.webp`,
    address: {
      "@type": "PostalAddress",
      streetAddress: PALAZZO.indirizzo,
      postalCode: PALAZZO.cap,
      addressLocality: PALAZZO.citta,
      addressRegion: PALAZZO.provincia,
      addressCountry: "IT",
    },
    geo: { "@type": "GeoCoordinates", latitude: PALAZZO.coordinate.lat, longitude: PALAZZO.coordinate.lng },
    checkinTime: "15:00",
    checkoutTime: "11:00",
    numberOfRooms: CAMERE.length,
    priceRange: `${Math.min(...CAMERE.map(prezzoDa))}–${Math.max(...CAMERE.map((c) => Math.round(c.base * 1.3 * 1.15)))} €`,
    amenityFeature: ["Colazione in cortile", "Biblioteca", "Terrazza", "Wi-Fi", "Parcheggio convenzionato"].map((n) => ({
      "@type": "LocationFeatureSpecification",
      name: n,
      value: true,
    })),
    containsPlace: CAMERE.map((c) => ({
      "@type": "HotelRoom",
      name: `Camera ${c.id} · ${c.nome}`,
      url: `${PALAZZO.url}/camere/${c.slug}`,
      floorSize: { "@type": "QuantitativeValue", value: c.mq, unitCode: "MTK" },
      occupancy: { "@type": "QuantitativeValue", maxValue: c.capienza },
      bed: c.letto,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dati).replace(/</g, "\\u003c") }} />;
}
