import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Listino } from "@/components/Listino";
import { Colore } from "@/components/Colore";
import { TrovaColorePigro as TrovaColore } from "@/components/TrovaColorePigro";
import { Team } from "@/components/Team";
import { Lavori } from "@/components/Lavori";
import { Info, Piede } from "@/components/Info";
import { Ciocca } from "@/components/Ciocca";
import { BadgeApex, CassettoPigro, PrenotaFisso } from "@/components/Apex";
import { Movimento } from "@/components/Movimento";

export default function Home() {
  return (
    <>
      <Header />
      <main id="contenuto">
        <Hero />
        <div className="rivista">
          <Ciocca />
          <Listino />
          <Colore />
          <TrovaColore />
          <Team />
          <Lavori />
          <Info />
        </div>
      </main>
      <Piede />
      <CassettoPigro />
      <PrenotaFisso />
      <BadgeApex />
      <Movimento />
    </>
  );
}
