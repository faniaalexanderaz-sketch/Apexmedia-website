import type { Metadata } from "next";
import { Intestazione } from "@/components/pacchetto/Intestazione";
import { Piede } from "@/components/pacchetto/Piede";
import { Prenotazione } from "@/components/pacchetto/Prenotazione";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { PERCORSI } from "@content/pacchetto-2027";

export const metadata: Metadata = {
  title: { absolute: "Prenota la videochiamata gratuita | Apex Media" },
  description: "Videochiamata gratuita di 20 minuti: scegli giorno e orario, ti confermiamo noi.",
  alternates: { canonical: PERCORSI.prenota },
};

/** Sitelink "Prenota": solo titolo e calendario. */
export default async function PrenotaPage() {
  const { prezzi: p, oggi, giorni } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota="#prenota" lavori={`${PERCORSI.landing}#lavori`} />
      <main>
        <Prenotazione oggi={oggi} giorni={giorni} mostra="calendario" as="h1" />
      </main>
      <Piede />
    </>
  );
}
