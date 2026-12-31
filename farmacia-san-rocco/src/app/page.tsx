import { DatiStrutturati } from "@/components/DatiStrutturati";
import { MovimentoPigro } from "@/components/MovimentoPigro";
import { Apertura, Classici, Farmacista, Offerte, Reparti, Ritiro } from "@/components/negozio/Home";
import { Domande } from "@/components/sezioni/Domande";
import { Info } from "@/components/sezioni/Info";
import { Piede } from "@/components/sezioni/Piede";
import { Servizi } from "@/components/sezioni/Servizi";
import { Testata } from "@/components/Testata";

// Ordine del banco: apertura, reparti a scaffale, offerte, ritiro in 2 ore, servizi, classici,
// il farmacista risponde, orari e mappa, domande.
export default function Home() {
  return (
    <>
      <Testata senzaCerca />
      <main id="contenuto">
        <Apertura />
        <Reparti />
        <Offerte />
        <Ritiro />
        <Servizi />
        <Classici />
        <Farmacista />
        <Info />
        <Domande />
      </main>
      <Piede />
      <MovimentoPigro />
      <DatiStrutturati />
    </>
  );
}
