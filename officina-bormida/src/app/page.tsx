import Header from "@/components/Header";
import Apertura from "@/components/home/Apertura";
import Listino from "@/components/home/Listino";
import Segui from "@/components/home/Segui";
import Metodo from "@/components/home/Metodo";
import Storia from "@/components/home/Storia";
import Sostitutiva from "@/components/home/Sostitutiva";
import Dove from "@/components/home/Dove";
import Domande from "@/components/home/Domande";
import Piede from "@/components/Piede";
import BarraAzioni from "@/components/BarraAzioni";
import { FAQ, OFFICINA } from "@/data/officina";
import { SERVIZI } from "@/data/listino";

const schema = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  name: OFFICINA.nome,
  description: "Officina meccanica e gommista a conduzione familiare dal 1962. Sito dimostrativo: attività non reale.",
  url: OFFICINA.sito,
  telephone: "+39 0131 000462",
  foundingDate: String(OFFICINA.dal),
  priceRange: "€€",
  address: {
    "@type": "PostalAddress",
    streetAddress: OFFICINA.indirizzo,
    postalCode: OFFICINA.cap,
    addressLocality: OFFICINA.citta,
    addressRegion: OFFICINA.provincia,
    addressCountry: "IT",
  },
  geo: { "@type": "GeoCoordinates", latitude: OFFICINA.geo.lat, longitude: OFFICINA.geo.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "12:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "14:00", closes: "18:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:00", closes: "12:00" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Listino indicativo",
    itemListElement: SERVIZI.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.nome, description: s.descrizione },
      priceSpecification: { "@type": "PriceSpecification", minPrice: s.da, priceCurrency: "EUR" },
    })),
  },
};

const schemaFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.d, acceptedAnswer: { "@type": "Answer", text: f.r } })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([schema, schemaFaq]) }} />
      <Header sigla />
      <main id="contenuto">
        <Apertura />
        <Listino />
        <Segui />
        <Metodo />
        <Storia />
        <Sostitutiva />
        <Dove />
        <Domande />
      </main>
      <Piede />
      <BarraAzioni />
    </>
  );
}
