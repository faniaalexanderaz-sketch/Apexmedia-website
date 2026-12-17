"use client";

import { useEffect, useMemo, useRef } from "react";
import { dataDa, dataMedia } from "@/lib/eta";
import { gsap, motoRidotto } from "@/lib/moto";
import { calendarioVaccinale, scadenzeVicine } from "@/lib/vaccini";
import { useStato } from "./Stato";

/** Calendario vaccinale indicativo, calcolato dalla data di nascita della scheda. */
export function Calendario() {
  const { calendarioAperto, apriCalendario, scheda, specie, oggi, prenota } = useStato();
  const dialogo = useRef<HTMLDialogElement>(null);

  const scadenze = useMemo(() => {
    const n = scheda ? dataDa(scheda.nascita) : null;
    if (!n || !oggi) return [];
    return scadenzeVicine(calendarioVaccinale(specie, n, oggi));
  }, [scheda, specie, oggi]);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (calendarioAperto && !d.open) {
      d.showModal();
      if (!motoRidotto()) {
        gsap.fromTo(d, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "tenda", clearProps: "clipPath" });
        gsap.from(d.querySelectorAll(".scadenza"), { opacity: 0, x: 16, duration: 0.45, stagger: 0.06, delay: 0.25, clearProps: "opacity,transform" });
      }
    } else if (!calendarioAperto && d.open) d.close();
  }, [calendarioAperto]);

  const prossima = scadenze.find((s) => !s.passata);
  return (
    <dialog className="calendario" ref={dialogo} aria-labelledby="titolo-calendario" onClose={() => apriCalendario(false)} onClick={(e) => { if (e.target === dialogo.current) apriCalendario(false); }}>
      <div className="calendario-dentro">
        <p className="occhiello">Calcolato dalla data di nascita</p>
        <h2 className="t-h3" id="titolo-calendario">
          Calendario vaccinale indicativo{scheda ? ` di ${scheda.nome}` : ""}
        </h2>
        <ol className="scadenze">
          {scadenze.map((s) => (
            <li className="scadenza" key={`${s.nome}${s.data.getTime()}`} data-passata={s.passata} data-prossima={s === prossima}>
              <time dateTime={s.data.toISOString().slice(0, 10)}>{dataMedia(s.data)}</time>
              <div>
                <b>{s.nome}</b>
                <span>{s.dettaglio}{s.passata ? " Data già trascorsa." : ""}</span>
              </div>
            </li>
          ))}
        </ol>
        <p className="calendario-nota">Il piano definitivo lo stabilisce il veterinario durante la visita.</p>
        <div className="calendario-azioni">
          <button type="button" className="pillola" onClick={() => { apriCalendario(false); prenota("vaccino"); }}>
            Prenota la vaccinazione
          </button>
          <button type="button" className="pillola pillola--bordo" onClick={() => apriCalendario(false)}>
            Chiudi
          </button>
        </div>
      </div>
    </dialog>
  );
}
