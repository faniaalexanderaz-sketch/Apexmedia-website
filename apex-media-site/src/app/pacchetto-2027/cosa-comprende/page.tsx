import type { Metadata } from "next";
import { AreaRiservata } from "@/components/pacchetto/AreaRiservata";
import { BarraMobile } from "@/components/pacchetto/BarraMobile";
import { Intestazione } from "@/components/pacchetto/Intestazione";
import { Listino } from "@/components/pacchetto/Listino";
import { Piede } from "@/components/pacchetto/Piede";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { PERCORSI } from "@content/pacchetto-2027";

export const metadata: Metadata = {
  title: { absolute: "Cosa comprende il Pacchetto Partenza 2027 | Apex Media" },
  description: "Sito completo con CRM e area riservata, strategia personalizzata e gestione social: ogni mese 12 reel, 12 post e 2 storie al giorno.",
  alternates: { canonical: PERCORSI.cosaComprende },
};

/** Sitelink "Cosa comprende": il listino e la finestra dell'area riservata. */
export default async function CosaComprendePage() {
  const { prezzi: p } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota={PERCORSI.prenota} lavori={`${PERCORSI.landing}#lavori`} />
      <main>
        <Listino p={p} as="h1" />
        <AreaRiservata />
      </main>
      <Piede />
      <BarraMobile prenota={PERCORSI.prenota} />
    </>
  );
}
