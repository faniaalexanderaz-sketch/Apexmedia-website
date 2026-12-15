import { Avvio } from "@/components/ui/Avvio";
import { BadgeApex } from "@/components/ui/BadgeApex";
import { Calendario } from "@/components/sito/Calendario";
import { Corsi } from "@/components/sito/Corsi";
import { Header } from "@/components/sito/Header";
import { Hero } from "@/components/sito/Hero";
import { Info } from "@/components/sito/Info";
import { Metodo } from "@/components/sito/Metodo";
import { Movimento } from "@/components/sito/Movimento";
import { Prezzi } from "@/components/sito/Prezzi";
import { ProvaGratuita } from "@/components/sito/ProvaGratuita";
import { Trainer } from "@/components/sito/Trainer";
import { STUDIO } from "@/data/catalogo";

const URL_SITO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kinetica-fawn.vercel.app";

const schema = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: "Kinetica – Functional Training Studio",
  description: "Studio di functional training con corsi a numero chiuso (massimo 12 persone) e personal training ad Alessandria. Sito dimostrativo: attività non reale.",
  url: URL_SITO,
  telephone: "+39 0131 555042",
  image: `${URL_SITO}/img/coach.webp`,
  priceRange: "€€",
  address: { "@type": "PostalAddress", streetAddress: STUDIO.via, postalCode: STUDIO.cap, addressLocality: STUDIO.citta, addressRegion: "AL", addressCountry: "IT" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "21:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "13:00" },
  ],
  makesOffer: [
    { "@type": "Offer", name: "Abbonamento mensile", price: "79", priceCurrency: "EUR" },
    { "@type": "Offer", name: "Abbonamento trimestrale", price: "210", priceCurrency: "EUR" },
    { "@type": "Offer", name: "10 ingressi", price: "120", priceCurrency: "EUR" },
    { "@type": "Offer", name: "Personal training, 60 minuti", price: "45", priceCurrency: "EUR" },
  ],
};

export default function Home() {
  return (
    <>
      <a href="#contenuto" className="salta">
        Vai al contenuto
      </a>
      <Avvio differito />
      <Movimento />
      <Header />
      <main id="contenuto">
        <Hero />
        <Metodo />
        <Corsi />
        <Calendario />
        <Prezzi />
        <Trainer />
        <ProvaGratuita />
        <Info />
      </main>
      <BadgeApex />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}
