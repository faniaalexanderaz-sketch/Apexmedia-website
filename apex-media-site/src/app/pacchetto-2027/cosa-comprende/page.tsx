import type { Metadata } from "next";
import { BarraMobile } from "@/components/pacchetto/BarraMobile";
import { Gestionale } from "@/components/pacchetto/Gestionale";
import { Intestazione } from "@/components/pacchetto/Intestazione";
import { Piede } from "@/components/pacchetto/Piede";
import { Riquadri } from "@/components/pacchetto/Riquadri";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { PERCORSI } from "@content/pacchetto-2027";

export const metadata: Metadata = {
  title: { absolute: "Cosa comprende il Pacchetto Partenza 2027 | Apex Media" },
  description: "Sito completo con CRM e area riservata, strategia personalizzata e gestione social: ogni mese 12 reel, 12 post e 2 storie al giorno.",
  alternates: { canonical: PERCORSI.cosaComprende },
};

/** Sitelink "Cosa comprende": i due riquadri con il prezzo e il gestionale dentro il computer. */
export default async function CosaComprendePage() {
  const { prezzi: p } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota={PERCORSI.prenota} lavori={`${PERCORSI.landing}#lavori`} />
      <main>
        <Riquadri p={p} prenota={PERCORSI.prenota} as="h1" />
        <Gestionale prenota={PERCORSI.prenota} />
      </main>
      <Piede />
      <BarraMobile prenota={PERCORSI.prenota} />
    </>
  );
}
