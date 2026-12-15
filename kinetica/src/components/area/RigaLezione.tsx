"use client";

import { useState } from "react";
import { CORSI, TRAINER } from "@/data/catalogo";
import { dataOra, finisce, giornoBreve, oggi, piuGiorni } from "@/lib/date";
import { bookLesson, cancelBooking, joinWaitlist, leaveWaitlist, puoiDisdire } from "@/lib/repo";
import type { Lezione } from "@/lib/tipi";
import { Anello } from "@/components/ui/Anello";
import { Conferma } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";

export function RigaLezione({ l, io, mostraGiorno = false }: { l: Lezione; io: string; mostraGiorno?: boolean }) {
  const [conferma, setConferma] = useState(false);
  const c = CORSI[l.corso];
  const t = TRAINER.find((x) => x.id === l.trainer);
  const mia = l.iscritti.includes(io);
  const inAttesa = l.attesa.indexOf(io);
  const pieno = l.iscritti.length >= l.capienza;
  const iniziata = dataOra(l.data, l.ora) <= new Date();
  const disdicibile = puoiDisdire(l);
  const liberi = l.capienza - l.iscritti.length;
  const quando = l.data === oggi() ? "Oggi" : l.data === piuGiorni(oggi(), 1) ? "Domani" : giornoBreve(l.data);

  const esito = (e: { ok: boolean; messaggio: string }) => toast(e.messaggio, e.ok ? "ok" : "errore");

  let azione: React.ReactNode;
  if (iniziata) azione = <span className="text-[0.85rem] font-medium text-grafite-3">{mia ? "Presente" : "Iniziata"}</span>;
  else if (mia)
    azione = disdicibile ? (
      <button className="btn btn-s btn-bordo text-grafite" onClick={() => setConferma(true)}>
        Disdici
      </button>
    ) : (
      <button className="btn btn-s btn-bordo text-grafite-3" aria-disabled="true" onClick={() => esito(cancelBooking(l.id, io))} style={{ pointerEvents: "auto", opacity: 0.6 }}>
        Disdici
      </button>
    );
  else if (inAttesa >= 0)
    azione = (
      <button className="btn btn-s btn-bordo text-grafite" onClick={() => esito(leaveWaitlist(l.id, io))}>
        Esci dalla lista
      </button>
    );
  else if (pieno)
    azione = (
      <button className="btn btn-s btn-scuro" onClick={() => esito(joinWaitlist(l.id, io))}>
        Lista d&apos;attesa
      </button>
    );
  else
    azione = (
      <button className="btn btn-s btn-primario" onClick={() => esito(bookLesson(l.id, io))}>
        Prenota
      </button>
    );

  return (
    <li className={`rounded-[var(--radius-m)] border bg-carta p-4 ${mia && !iniziata ? "border-cobalto shadow-[inset_4px_0_0_var(--color-cobalto)]" : "border-linea"} ${iniziata ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3">
        <Anello valore={l.iscritti.length} massimo={l.capienza} dimensione={46}>
          <span className="num text-[0.78rem] font-semibold">{Math.min(l.iscritti.length, l.capienza)}</span>
        </Anello>
        <div className="min-w-0 flex-1">
          <p className="num text-[0.85rem] font-semibold text-grafite-2">
            {mostraGiorno && <span className="font-sans">{quando} · </span>}
            {l.ora}–{finisce(l.ora, c.durata)}
          </p>
          <p className="titolo-m text-[1.15rem]">{c.nome}</p>
          <p className="text-[0.85rem] text-grafite-2">
            con {t?.breve} · {c.durata} min · {c.livello}
          </p>
        </div>
        <div className="shrink-0 self-center">{azione}</div>
      </div>
      <p className="mt-3 flex items-center gap-2 border-t border-linea pt-3 text-[0.84rem] text-grafite-2">
        {mia && !iniziata ? (
          disdicibile ? (
            <>
              <Icona nome="ok" size={16} className="text-cobalto" /> Hai un posto. Puoi disdire fino a 2 ore prima.
            </>
          ) : (
            <>
              <Icona nome="orologio" size={16} className="text-arancio-scuro" /> Mancano meno di 2 ore: non si può più disdire.
            </>
          )
        ) : inAttesa >= 0 ? (
          <>
            <Icona nome="lista" size={16} /> Sei in lista d&apos;attesa, posizione <span className="num font-semibold">{inAttesa + 1}</span>. Se si libera un posto entri tu.
          </>
        ) : pieno ? (
          <>
            <Icona nome="persone" size={16} /> Pieno{l.attesa.length ? <> · <span className="num">{l.attesa.length}</span> in lista d&apos;attesa</> : ""}.
          </>
        ) : (
          <>
            <Icona nome="persone" size={16} /> <span className="num font-semibold">{liberi}</span> {liberi === 1 ? "posto libero" : "posti liberi"} su <span className="num">{l.capienza}</span>
          </>
        )}
      </p>
      <Conferma
        aperta={conferma}
        titolo="Disdire la lezione?"
        testo={
          <>
            {c.nome} di {quando.toLowerCase()} alle {l.ora}. Il posto va a chi è in lista d&apos;attesa{l.attesa.length ? "" : ", o torna libero"}.
          </>
        }
        conferma="Disdici la lezione"
        onAnnulla={() => setConferma(false)}
        onConferma={() => {
          setConferma(false);
          esito(cancelBooking(l.id, io));
        }}
      />
    </li>
  );
}
