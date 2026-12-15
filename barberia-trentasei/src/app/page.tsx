import { Apertura, Nastro } from "@/components/Apertura";
import { BadgeApex, PrenotaPigra } from "@/components/Apex";
import { Barbieri } from "@/components/Barbieri";
import { Domande, Dove, Fascia, Piede } from "@/components/Dove";
import { Lavori } from "@/components/Lavori";
import { Listino } from "@/components/Listino";
import { Movimento } from "@/components/Movimento";
import { StatoProvider } from "@/components/Stato";
import { Tempo } from "@/components/Tempo";
import { Testata } from "@/components/Testata";
import { LOCALE } from "@data/locale";
import { SERVIZI } from "@data/servizi";

// Dati strutturati per Google: HairSalon con orari e listino (attività inventata, è una demo).
const schema = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: LOCALE.nome,
  url: LOCALE.sito,
  telephone: LOCALE.telefonoLink,
  priceRange: "€",
  image: `${LOCALE.sito}/opengraph-image`,
  address: { "@type": "PostalAddress", streetAddress: LOCALE.via, postalCode: LOCALE.cap, addressLocality: LOCALE.citta, addressRegion: LOCALE.provincia, addressCountry: "IT" },
  geo: { "@type": "GeoCoordinates", latitude: LOCALE.coordinate.lat, longitude: LOCALE.coordinate.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Friday", "Saturday"], opens: "09:00", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Thursday", opens: "09:00", closes: "21:00" },
  ],
  paymentAccepted: "Contanti, carta di credito, bancomat",
  currenciesAccepted: "EUR",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Listino",
    itemListElement: SERVIZI.map((s) => ({
      "@type": "Offer",
      price: s.prezzo,
      priceCurrency: "EUR",
      itemOffered: { "@type": "Service", name: s.nome, description: `${s.dettaglio} Durata ${s.durata} minuti.` },
    })),
  },
};

export default function Pagina() {
  return (
    <StatoProvider>
      <a className="salta" href="#listino">
        Vai al listino
      </a>
      <div id="contenuto">
        <Testata />
        <main>
          <Apertura />
          <Nastro />
          <Listino />
          <Barbieri />
          <Tempo />
          <Lavori />
          <Fascia />
          <Dove />
          <Domande />
        </main>
        <Piede />
        <BadgeApex />
      </div>
      <PrenotaPigra />
      <Movimento />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </StatoProvider>
  );
}
