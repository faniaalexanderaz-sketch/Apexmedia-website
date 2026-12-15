import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { BarraMobile } from "@/components/Prossimo";
import { DenteSezione } from "@/components/dente/DenteSezione";
import { Trattamenti } from "@/components/Trattamenti";
import { Preventivo } from "@/components/Preventivo";
import { Contatti, Domande, Paura, Percorso, Studio, Team } from "@/components/Sezioni";
import { Piede } from "@/components/Piede";
import { BadgeApex, CassettoPigro } from "@/components/Apex";
import { Movimento } from "@/components/Movimento";

export default function Home() {
  return (
    <>
      <Header />
      <main id="contenuto">
        <Hero />
        <DenteSezione />
        <Trattamenti />
        <Preventivo />
        <Paura />
        <Percorso />
        <Team />
        <Studio />
        <Contatti />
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
