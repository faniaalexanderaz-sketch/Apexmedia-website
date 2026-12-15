import { DatiStrutturati } from "@/components/DatiStrutturati";
import { MovimentoPigro } from "@/components/MovimentoPigro";
import { Bimbi, Classici, Consiglio, Offerte, Reparti, Vantaggi, Vetrina } from "@/components/negozio/Home";
import { Domande } from "@/components/sezioni/Domande";
import { Info } from "@/components/sezioni/Info";
import { Piede } from "@/components/sezioni/Piede";
import { Servizi } from "@/components/sezioni/Servizi";
import { Testata } from "@/components/Testata";

export default function Home() {
  return (
    <>
      <Testata />
      <main id="contenuto">
        <Vetrina />
        <Vantaggi />
        <Reparti />
        <Offerte />
        <Classici />
        <Consiglio />
        <Bimbi />
        <Servizi />
        <Info />
        <Domande />
      </main>
      <Piede />
      <MovimentoPigro />
      <DatiStrutturati />
    </>
  );
}
