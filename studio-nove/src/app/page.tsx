import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Sommario } from "@/components/Sommario";
import { Colore } from "@/components/Colore";
import { TrovaColorePigro as TrovaColore } from "@/components/TrovaColorePigro";
import { Listino } from "@/components/Listino";
import { Team } from "@/components/Team";
import { Info, Piede } from "@/components/Info";
import { BadgeApex, CassettoPigro, PrenotaFisso } from "@/components/Apex";
import { Movimento } from "@/components/Movimento";

export default function Home() {
  return (
    <>
      <Header copertina />
      <main id="contenuto">
        <Hero />
        <Sommario />
        <Colore />
        <TrovaColore />
        <Listino />
        <Team />
        <Info />
      </main>
      <Piede />
      <CassettoPigro />
      <PrenotaFisso />
      <BadgeApex />
      <Movimento />
    </>
  );
}
