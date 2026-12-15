import { StatoProvider } from "@/components/Stato";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Servizi } from "@/components/Servizi";
import { Posto } from "@/components/Posto";
import { Lavori } from "@/components/Lavori";
import { ComeFunziona } from "@/components/ComeFunziona";
import { Prenota } from "@/components/Prenota";
import { Orari } from "@/components/Orari";
import { Faq } from "@/components/Faq";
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
  image: `${LOCALE.sito}/img/sala.webp`,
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
        <Hero />
        <Servizi />
        <Posto />
        <Lavori />
        <ComeFunziona />
        <Prenota />
        <Orari />
        <Faq />
      </main>
      <Piede />
      <Fissi />
      <Movimento />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </StatoProvider>
  );
}
