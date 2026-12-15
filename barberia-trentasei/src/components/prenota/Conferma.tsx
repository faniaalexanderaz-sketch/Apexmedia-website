"use client";

import { useEffect, useRef, useState } from "react";
import { servizio } from "@data/servizi";
import type { Prenotazione } from "@/lib/agenda";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { hhmm } from "@/lib/tempo";

/** Conferma: le strisce del palo si "avvolgono" attorno al cilindro, poi girano. */
export function Conferma(p: { p: Prenotazione; chi: string; quando: string; dataLunga: string; scaricaIcs: () => void; chiudi: () => void }) {
  const strisce = useRef<SVGGElement>(null);
  const testo = useRef<HTMLDivElement>(null);
  const [nota, setNota] = useState(false);

  useEffect(() => {
    if (movimentoRidotto()) return;
    let tl: gsap.core.Timeline | undefined;
    caricaGsap().then(({ gsap }) => {
      if (!strisce.current) return;
      tl = gsap
        .timeline()
        .fromTo(strisce.current, { scaleX: 5, skewY: 0, opacity: 0, transformOrigin: "50% 50%" }, { opacity: 1, duration: 0.2 })
        .to(strisce.current, { scaleX: 1, skewY: -32, duration: 0.9, ease: "power4.inOut" })
        .fromTo(testo.current, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, "-=0.3")
        .fromTo(strisce.current.querySelector(".giro"), { y: 0 }, { y: -60, duration: 1.6, ease: "none", repeat: -1 }, "-=0.2");
    });
    return () => {
      tl?.kill();
    };
  }, []);

  const cosa = p.p.servizi.map((id) => servizio(id)!.nome).join(" + ");
  return (
    <div className="conferma">
      <svg className="conferma-palo" viewBox="0 0 80 160" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="cilindro">
            <rect x="22" y="22" width="36" height="116" rx="6" />
          </clipPath>
        </defs>
        <rect x="18" y="8" width="44" height="14" rx="7" fill="var(--color-senape)" stroke="var(--color-inchiostro)" strokeWidth="2.5" />
        <rect x="18" y="138" width="44" height="14" rx="7" fill="var(--color-senape)" stroke="var(--color-inchiostro)" strokeWidth="2.5" />
        <rect x="22" y="22" width="36" height="116" fill="var(--color-carta)" />
        <g clipPath="url(#cilindro)">
          <g ref={strisce}>
            <g className="giro">
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x="-40" y={i * 20} width="160" height="10" fill={i % 2 ? "var(--color-piastrella)" : "var(--color-mattone)"} />
              ))}
            </g>
          </g>
        </g>
        <rect x="22" y="22" width="36" height="116" fill="none" stroke="var(--color-inchiostro)" strokeWidth="2.5" />
      </svg>

      <div ref={testo}>
        <p className="conferma-titolo">Fatto, {p.p.nome}. Ti aspettiamo.</p>
        <p className="conferma-quando">
          {p.dataLunga}, {hhmm(p.p.inizio)}–{hhmm(p.p.inizio + p.p.durata)}
          <br />
          {cosa} con {p.chi} · <span className="tab">{p.p.totale} €</span>
        </p>
        <p className="conferma-codice">
          Codice appuntamento <strong className="tab">{p.p.codice}</strong>
        </p>
        <div className="conferma-azioni">
          <button type="button" className="btn btn-mattone btn-pieno" onClick={p.scaricaIcs}>
            Aggiungi al calendario
          </button>
          <button type="button" className="link-cambia" onClick={() => setNota(true)}>
            Sposta o cancella
          </button>
          {nota && (
            <p className="cassetto-nota" role="status">
              Nel sito vero qui apri la prenotazione e la sposti o la cancelli, senza telefonare.
            </p>
          )}
          <button type="button" className="btn btn-vuoto btn-pieno" onClick={p.chiudi}>
            Chiudi
          </button>
        </div>
        <p className="conferma-demo">Demo: nessuna prenotazione è stata inviata. L&apos;orario risulta occupato solo su questo dispositivo.</p>
      </div>
    </div>
  );
}
