import { BadgeApex, CassettoPigro } from "@/components/Apex";
import { Carte } from "@/components/Carte";
import { GiftCard } from "@/components/GiftCard";
import { Palo } from "@/components/Grafica";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Faq } from "@/components/Faq";
import { Info, PieDiPagina } from "@/components/Info";
import { Lavori } from "@/components/Lavori";
import { Listino } from "@/components/Listino";
import { Movimento } from "@/components/Movimento";
import { Rituale } from "@/components/Rituale";
import { StatoProvider } from "@/components/Stato";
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
      <a className="salta" href="#servizi">
        Vai al listino
      </a>
      <div id="contenuto">
        <Header />
        <main>
          <Hero />
          <Palo />
          <Listino />
          <Carte />
          <Lavori />
          <Rituale />
          <GiftCard />
          <Palo />
          <Info />
          <Faq />
        </main>
        <PieDiPagina />
        <BadgeApex />
      </div>
      <CassettoPigro />
      <Movimento />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </StatoProvider>
  );
}
