"use client";

import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";
import { leggiBiscotto, segnaContato, type Conferma } from "@/lib/pacchetto/conferma";
import { giornoDa } from "@/lib/pacchetto/giorni";
import { conversione } from "@/lib/track";

/**
 * Pagina di conferma: dice cosa succede adesso e conta la conversione una volta sola.
 * Si arriva qui solo dopo un invio riuscito (lo controlla src/proxy.ts).
 */
export function Grazie() {
  const [c, setC] = useState<Conferma | null>(null);

  useEffect(() => {
    const letto = leggiBiscotto();
    if (!letto) return;
    // Il biscotto si legge solo nel browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setC(letto.c);
    return conversione(letto.c.tipo === "videocall" ? "prenotazione_videocall" : "richiesta_richiamata", letto.c.id, letto.contato, segnaContato);
  }, []);

  const g = c?.giorno ? giornoDa(c.giorno) : null;
  const messaggio = c?.tipo === "videocall" ? "Ciao Apex, ho appena prenotato la videocall per il Pacchetto Partenza 2027." : "Ciao Apex, ho appena chiesto di essere richiamato per il Pacchetto Partenza 2027.";

  return (
    <div className="mt-8 max-w-[46rem]" aria-live="polite">
      {c?.tipo === "videocall" && g && c.ora ? (
        <>
          <p className="font-display text-[clamp(30px,1rem+3vw,64px)] uppercase leading-none">
            {g.lungo}, alle {c.ora}
          </p>
          <p className="mt-4 text-[19px] font-medium leading-snug lg:text-[22px]">
            Abbiamo ricevuto la prenotazione. Ti confermiamo l&apos;orario entro 24 ore al numero che ci hai lasciato e ti mandiamo il link della videocall.
          </p>
          <p className="mt-7">
            <a href={`/pacchetto-2027/calendario.ics?g=${c.giorno}&o=${c.ora}`} className="p27-tasto w-full sm:w-auto" data-stile="pieno" style={{ ["--tasto" as string]: "var(--ink)", ["--tasto-testo" as string]: "#fff", ["--tasto-ombra" as string]: "transparent" }}>
              Aggiungi al calendario
            </a>
          </p>
        </>
      ) : c?.tipo === "richiamata" ? (
        <p className="font-display text-[clamp(30px,1rem+3vw,64px)] uppercase leading-none">Ti richiamiamo entro 24 ore.</p>
      ) : (
        <p className="text-[19px] font-medium leading-snug lg:text-[22px]">Abbiamo ricevuto la tua richiesta. Ti contattiamo entro 24 ore al numero che ci hai lasciato.</p>
      )}

      <p className="mt-10 border-t-2 border-ink pt-6 text-[17px] font-medium">Vuoi dirci già qualcosa della tua attività?</p>
      <p className="mt-3">
        <a
          href={`${site.whatsappUrl}?text=${encodeURIComponent(messaggio)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p27-tasto w-full sm:w-auto"
          data-stile="bordo"
          data-track="click_whatsapp"
          data-track-posizione="grazie"
        >
          <WhatsAppIcon size={22} /> Scrivici su WhatsApp
        </a>
      </p>
    </div>
  );
}
