import { LOCALE } from "@data/locale";
import { BadgeApex } from "@/components/BadgeApex";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Dove } from "@/components/Dove";
import { Listino } from "@/components/Listino";
import { CassettoPigro, MovimentoPigro } from "@/components/Pigri";
import { Prenota } from "@/components/Prenota";
import { Serate } from "@/components/Serate";
import { Spazio } from "@/components/Spazio";
import { StatoProvider } from "@/components/Stato";
import { prossimeSerate } from "@/lib/serate";
import { aggiungiGiorni, minuti, romaToUtc } from "@/lib/tempo";

// Le serate dipendono dalla data: la pagina si rigenera ogni ora.
export const revalidate = 3600;

function datiStrutturati(serate: ReturnType<typeof prossimeSerate>) {
  const indirizzo = {
    "@type": "PostalAddress",
    streetAddress: LOCALE.via,
    postalCode: LOCALE.cap,
    addressLocality: LOCALE.citta,
    addressCountry: "IT",
  };
  const bar = {
    "@type": "BarOrPub",
    "@id": "#vetro",
    name: `${LOCALE.nome} ${LOCALE.sottotitolo}`,
    address: indirizzo,
    telephone: LOCALE.telefono,
    servesCuisine: ["Caffetteria", "Aperitivo", "Cocktail"],
    priceRange: "€€",
    geo: { "@type": "GeoCoordinates", latitude: LOCALE.coordinate.lat, longitude: LOCALE.coordinate.lng },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "07:00", closes: "21:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Friday", "Saturday"], opens: "07:00", closes: "03:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "08:00", closes: "20:00" },
    ],
  };
  const eventi = serate.map((s) => {
    const fineData = minuti(s.fine) < minuti(s.inizio) ? aggiungiGiorni(s.data, 1) : s.data;
    return {
      "@type": "Event",
      name: `${s.nome} · ${s.dj}`,
      description: `${s.genere}. ${s.frase}`,
      startDate: romaToUtc(s.data, s.inizio).toISOString(),
      endDate: romaToUtc(fineData, s.fine).toISOString(),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@id": "#vetro" },
      performer: { "@type": "Person", name: s.dj },
      typicalAgeRange: "18-",
      offers: { "@type": "Offer", price: s.prezzo, priceCurrency: "EUR", availability: "https://schema.org/LimitedAvailability" },
    };
  });
  return { "@context": "https://schema.org", "@graph": [bar, ...eventi] };
}

export default function Home() {
  const serate = prossimeSerate(6);
  return (
    <StatoProvider>
      <a className="salta" href="#top">Vai al contenuto</a>
      <div id="contenuto">
        <Header />
        <main id="top">
          {/* Giorno: apertura, listino, spazio, prenota, dove. Notte: apertura, serate, cocktail, tavoli, regole, dove. */}
          <Hero serate={serate} />
          <Serate iniziali={serate} />
          <Listino />
          <Spazio />
          <Prenota />
          <Dove />
        </main>
        <Footer />
      </div>
      <BadgeApex />
      <CassettoPigro />
      <MovimentoPigro />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datiStrutturati(serate)) }} />
    </StatoProvider>
  );
}
