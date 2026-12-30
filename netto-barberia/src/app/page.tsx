import { StatoProvider } from "@/components/Stato";
import { Header } from "@/components/Header";
import { Apertura } from "@/components/Apertura";
import { Listino } from "@/components/Listino";
import { Prenota } from "@/components/Prenota";
import { Barbieri } from "@/components/Barbieri";
import { Posto } from "@/components/Posto";
import { Piede } from "@/components/Piede";
import { Fissi } from "@/components/Fissi";
import { Movimento } from "@/components/Movimento";
import { SERVIZI } from "@data/servizi";
import { LOCALE } from "@data/locale";

const schema = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: LOCALE.nome,
  url: LOCALE.sito,
  telephone: LOCALE.telefonoLink,
  image: `${LOCALE.sito}/opengraph-image`,
  priceRange: "10–38 €",
  address: {
    "@type": "PostalAddress",
    streetAddress: LOCALE.via,
    postalCode: LOCALE.cap,
    addressLocality: LOCALE.citta,
    addressCountry: "IT",
  },
  geo: { "@type": "GeoCoordinates", latitude: LOCALE.coordinate.lat, longitude: LOCALE.coordinate.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:30", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "09:00", closes: "18:00" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Servizi",
    itemListElement: SERVIZI.map((s) => ({
      "@type": "Offer",
      price: s.prezzo,
      priceCurrency: "EUR",
      itemOffered: { "@type": "Service", name: s.nome, description: s.testo },
    })),
  },
};

export default function Pagina() {
  return (
    <StatoProvider>
      <a href="#prenota" className="salta">
        Vai alla prenotazione
      </a>
      <Header />
      <main>
        <Apertura />
        <Listino />
        <Prenota />
        <Barbieri />
        <Posto />
      </main>
      <Piede />
      <Fissi />
      <Movimento />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </StatoProvider>
  );
}
