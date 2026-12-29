import type { Metadata } from "next";
import { BarraMobile } from "@/components/pacchetto/BarraMobile";
import { Domande } from "@/components/pacchetto/Domande";
import { Intestazione } from "@/components/pacchetto/Intestazione";
import { Piede } from "@/components/pacchetto/Piede";
import { Prezzo } from "@/components/pacchetto/Prezzo";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { PERCORSI } from "@content/pacchetto-2027";

export const metadata: Metadata = {
  title: { absolute: "Prezzi del Pacchetto Partenza 2027 | Apex Media" },
  description: "Quanto costa, mese per mese, e cosa non è compreso. Pagamento mensile, 3 mesi.",
  alternates: { canonical: PERCORSI.prezzi },
};

/** Sitelink "Prezzi": la sezione del prezzo e le domande sui costi. */
export default async function PrezziPage() {
  const { prezzi: p } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota={PERCORSI.prenota} lavori={`${PERCORSI.landing}#lavori`} />
      <main>
        <Prezzo p={p} prenota={PERCORSI.prenota} as="h1" />
        <Domande p={p} soloCosti />
      </main>
      <Piede />
      <BarraMobile prenota={PERCORSI.prenota} />
    </>
  );
}
