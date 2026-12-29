"use client";

import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/data/site";
import { BISCOTTO_CONFERMA, DURATA_CONFERMA, leggiConferma, type Conferma } from "@/lib/pacchetto/conferma";
import { giornoDa } from "@/lib/pacchetto/giorni";
import { conversione } from "@/lib/track";

/** Il biscotto di conferma, con in coda cosa è già stato contato ("b", "t"): così ricaricando la pagina non si conta due volte. */
function leggi(): { c: Conferma; grezzo: string; contato: string } | null {
  const grezzo = document.cookie
    .split("; ")
    .find((r) => r.startsWith(`${BISCOTTO_CONFERMA}=`))
    ?.slice(BISCOTTO_CONFERMA.length + 1);
  const c = leggiConferma(grezzo);
  if (!c || !grezzo) return null;
  return { c, grezzo, contato: grezzo.split(".")[4] ?? "" };
}

function segna(fatto: "b" | "t") {
  const ora = leggi();
  if (!ora || ora.contato.includes(fatto)) return;
  const parti = ora.grezzo.split(".");
  while (parti.length < 4) parti.push("");
  parti[4] = ora.contato + fatto;
  document.cookie = `${BISCOTTO_CONFERMA}=${parti.join(".")}; Path=/pacchetto-2027; Max-Age=${DURATA_CONFERMA}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

/**
 * Pagina di conferma: dice cosa succede adesso e conta la conversione una volta sola.
 * Si arriva qui solo dopo un invio riuscito (lo controlla src/proxy.ts).
 */
export function Grazie() {
  const [c, setC] = useState<Conferma | null>(null);

  useEffect(() => {
    const letto = leggi();
    if (!letto) return;
    // Il biscotto si legge solo nel browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setC(letto.c);
    return conversione(letto.c.tipo === "videocall" ? "prenotazione_videocall" : "richiesta_richiamata", letto.c.id, letto.contato, segna);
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
