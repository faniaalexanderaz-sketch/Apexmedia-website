import { BadgeApex, BancoPigro } from "@/components/Contorno";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Impasto } from "@/components/Impasto";
import { Menu } from "@/components/Menu";
import { Movimento } from "@/components/Movimento";
import { Info, PieDiPagina, Pizzaiolo } from "@/components/Sezioni";
import { StatoProvider } from "@/components/Stato";
import { LOCALE } from "@/lib/dati";

// Dati strutturati: aiutano Google a capire orari e indirizzo (qui inventati, è una demo).
const schema = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: LOCALE.nome,
  servesCuisine: "Pizza napoletana",
  priceRange: "€",
  telephone: LOCALE.telefono,
  address: { "@type": "PostalAddress", streetAddress: LOCALE.via, postalCode: "15121", addressLocality: "Alessandria", addressCountry: "IT" },
  openingHours: ["Tu-Fr 19:00-23:30", "Sa-Su 12:15-14:30", "Sa-Su 19:00-23:30"],
  acceptsReservations: true,
};

export default function Pagina() {
  return (
    <StatoProvider>
      <a className="salta" href="#menu">
        Vai al menu
      </a>
      <div id="contenuto">
        <Header />
        <main>
          <Hero />
          <Menu />
          <Impasto />
          <Pizzaiolo />
          <Info />
        </main>
        <PieDiPagina />
        <BadgeApex />
      </div>
      <BancoPigro />
      <Movimento />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </StatoProvider>
  );
}
