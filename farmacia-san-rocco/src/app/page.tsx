import { MovimentoPigro } from "@/components/MovimentoPigro";
import { Testata } from "@/components/Testata";
import { ComeFunziona } from "@/components/sezioni/ComeFunziona";
import { Domande } from "@/components/sezioni/Domande";
import { Hero } from "@/components/sezioni/Hero";
import { Info } from "@/components/sezioni/Info";
import { Piede } from "@/components/sezioni/Piede";
import { Servizi } from "@/components/sezioni/Servizi";
import { Team } from "@/components/sezioni/Team";
import { DatiStrutturati } from "@/components/DatiStrutturati";

export default function Home() {
  return (
    <>
      <Testata />
      <main id="contenuto">
        <Hero />
        <Servizi />
        <ComeFunziona />
        <Team />
        <Info />
        <Domande />
      </main>
      <Piede />
      <MovimentoPigro />
      <DatiStrutturati />
    </>
  );
}
