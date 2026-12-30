import { Apertura } from "@/components/Apertura";
import { BadgeApex, BancoPigro, MovimentoPigro } from "@/components/Contorno";
import { Header } from "@/components/Header";
import { Impasto } from "@/components/Impasto";
import { DiPunta, Listino } from "@/components/Menu";
import { Prenota } from "@/components/Prenota";
import { Casa, Dove, PieDiPagina } from "@/components/Sezioni";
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
          <Apertura />
          <DiPunta />
          <Listino />
          <Prenota />
          <Impasto />
          <Casa />
          <Dove />
        </main>
        <PieDiPagina />
        <BadgeApex />
      </div>
      <BancoPigro />
      <MovimentoPigro />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </StatoProvider>
  );
}
