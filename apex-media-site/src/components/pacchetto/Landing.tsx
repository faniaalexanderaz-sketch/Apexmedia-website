import { LoghiClienti } from "@/components/sections/LoghiClienti";
import { statoOfferta } from "@/lib/pacchetto/stato";
import type { Variante } from "@content/pacchetto-2027";
import { Apertura } from "./Apertura";
import { AreaRiservata } from "./AreaRiservata";
import { BarraMobile } from "./BarraMobile";
import { Domande } from "./Domande";
import { Intestazione } from "./Intestazione";
import { Lavori } from "./Lavori";
import { Listino } from "./Listino";
import { Percorso } from "./Percorso";
import { Piede } from "./Piede";
import { Prenotazione } from "./Prenotazione";
import { Prezzo } from "./Prezzo";

const PRENOTA = "#prenota";
const LAVORI = "#lavori";

/**
 * La landing "Pacchetto Partenza 2027". Un solo scopo: far prenotare la videocall gratuita
 * (o far lasciare il numero). Le tre versioni dell'apertura sono tre pagine statiche:
 * quale mostrare lo decide il server dal parametro ?v= (rewrites in next.config.ts).
 */
export async function Landing({ v }: { v: Variante }) {
  const { prezzi: p, giorni } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota={PRENOTA} lavori={LAVORI} />
      <main>
        <Apertura v={v} p={p} prenota={PRENOTA} lavori={LAVORI} />
        <Lavori prenota={PRENOTA} />
        <AreaRiservata />
        <Listino p={p} />
        <Prezzo p={p} prenota={PRENOTA} />
        <LoghiClienti />
        <Percorso />
        <Domande p={p} />
        <Prenotazione giorni={giorni} />
      </main>
      <Piede />
      <BarraMobile prenota={PRENOTA} />
    </>
  );
}
