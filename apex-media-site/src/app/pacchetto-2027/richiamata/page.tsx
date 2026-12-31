import type { Metadata } from "next";
import { Intestazione } from "@/components/pacchetto/Intestazione";
import { Piede } from "@/components/pacchetto/Piede";
import { Prenotazione } from "@/components/pacchetto/Prenotazione";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { PERCORSI } from "@content/pacchetto-2027";

export const metadata: Metadata = {
  title: { absolute: "Ti chiamiamo noi | Apex Media" },
  description: "Lascia nome, attività e telefono: ti richiamiamo entro 24 ore.",
  alternates: { canonical: PERCORSI.richiamata },
};

/** Sitelink "Richiamata": solo titolo e modulo. */
export default async function RichiamataPage() {
  const { prezzi: p, oggi, giorni } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota={PERCORSI.prenota} lavori={`${PERCORSI.landing}#lavori`} />
      <main>
        <Prenotazione oggi={oggi} giorni={giorni} mostra="richiamata" as="h1" />
      </main>
      <Piede />
    </>
  );
}
