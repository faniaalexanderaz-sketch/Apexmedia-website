import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { BarraMobile } from "@/components/Prossimo";
import { Preventivo } from "@/components/Preventivo";
import { Trattamenti } from "@/components/Trattamenti";
import { DenteSezione } from "@/components/dente/DenteSezione";
import { Domande, Paura, Percorso, Persone, Studio } from "@/components/Sezioni";
import { Piede } from "@/components/Piede";
import { BadgeApex, CassettoPigro } from "@/components/Apex";
import { Movimento } from "@/components/Movimento";

// Ordine della pagina: posti liberi, prezzi e rate, paura, trattamenti, persone,
// dente in sezione, percorso, studio e contatti, domande.
export default function Home() {
  return (
    <>
      <Header />
      <main id="contenuto">
        <Hero />
        <Preventivo />
        <Paura />
        <Trattamenti />
        <Persone />
        <DenteSezione />
        <Percorso />
        <Studio />
        <Domande />
      </main>
      <Piede />
      <BarraMobile />
      <CassettoPigro />
      <BadgeApex />
      <Movimento />
    </>
  );
}
