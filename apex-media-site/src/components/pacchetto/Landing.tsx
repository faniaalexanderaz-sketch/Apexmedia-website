import { ScaldaImmagini } from "@/components/ScaldaImmagini";
import { statoOfferta } from "@/lib/pacchetto/stato";
import type { Variante } from "@content/pacchetto-2027";
import { Apertura } from "./Apertura";
import { BarraMobile } from "./BarraMobile";
import { Chiusura } from "./Chiusura";
import { Domande } from "./Domande";
import { FasciaSocial } from "./FasciaSocial";
import { Gestionale } from "./Gestionale";
import { Intestazione } from "./Intestazione";
import { Lavori } from "./Lavori";
import { Percorso } from "./Percorso";
import { Piede } from "./Piede";
import { Prenotazione } from "./Prenotazione";
import { Profondita } from "./Profondita";
import { Riquadri } from "./Riquadri";
import { Risultati } from "./Risultati";

const PRENOTA = "#prenota";
const LAVORI = "#lavori";

/**
 * La landing "Pacchetto Partenza 2027". Un solo scopo: far prenotare la videocall gratuita
 * (o far lasciare il numero). Ordine: apertura, social, siti veri, risultati, due riquadri con il prezzo,
 * prenotazione, gestionale in dettaglio, come funzionano i 3 mesi, domande, chiusura.
 * Le tre versioni dell'apertura sono tre pagine statiche:
 * quale mostrare lo decide il server dal parametro ?v= (rewrites in next.config.ts).
 */
export async function Landing({ v }: { v: Variante }) {
  const { prezzi: p, oggi, giorni } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota={PRENOTA} lavori={LAVORI} />
      <main>
        <Apertura v={v} p={p} prenota={PRENOTA} lavori={LAVORI} />
        <FasciaSocial />
        <Lavori prenota={PRENOTA} />
        <Risultati prenota={PRENOTA} />
        <Riquadri p={p} prenota={PRENOTA} />
        <Prenotazione oggi={oggi} giorni={giorni} />
        <Gestionale prenota={PRENOTA} />
        <Percorso />
        <Domande p={p} />
        <Chiusura prenota={PRENOTA} />
      </main>
      <Piede />
      <BarraMobile prenota={PRENOTA} />
      <Profondita />
      {/* Le schermate del computer hanno già il loro caricamento (Gestionale.tsx) */}
      <ScaldaImmagini escludi=".p27-imac img" />
    </>
  );
}
