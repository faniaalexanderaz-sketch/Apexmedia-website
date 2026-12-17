"use client";
/* Una pagina del passaporto: un rettangolo HTML posato esattamente sopra la carta della scena. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AGENZIA } from "@data/agenzia";
import { PAGINE, N_PAGINE } from "@data/pagine";
import { avanti, chiudi, indietro, usaLibro } from "@/lib/libro";
import type { Rett } from "@/lib/misure";
import { duePosti } from "@/lib/formati";

export function Foglio({ i, rett, bordo, children }: { i: number; rett: Rett | null; bordo: "sx" | "dx"; children: ReactNode }) {
  const formato = usaLibro((s) => s.formato);
  const colonna = usaLibro((s) => s.colonna);
  const p = PAGINE[i];
  const dentro = useRef<HTMLDivElement>(null);
  const [segue, setSegue] = useState(false);

  /* sul telefono la pagina scorre: se continua sotto il bordo, accanto al numero compare "Segue" */
  useEffect(() => {
    const el = dentro.current;
    if (!el || !rett || formato !== "m") return;
    const misura = () => setSegue(el.scrollHeight - el.scrollTop - el.clientHeight > 12);
    misura();
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", misura, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", misura);
    };
  }, [rett, formato]);
  const stile = rett
    ? ({ left: rett.x, top: rett.y, width: rett.w, height: rett.h, "--u": `${rett.w / (formato === "d" ? 56 : 36)}px` } as CSSProperties)
    : undefined;
  return (
    <section
      id={`pagina-${p.id}`}
      className="pg"
      data-lato={i % 2 ? "dx" : "sx"}
      data-bordo={bordo}
      data-f={formato}
      data-g={(i % 3) + 1}
      hidden={!rett}
      tabIndex={-1}
      aria-label={`${p.titolo}. Pagina ${i + 1} di ${N_PAGINE}`}
      style={stile}
    >
      <div className="pg-in" ref={dentro}>
        {children}
      </div>
      {formato === "m" && rett && !colonna ? (
        /* sul telefono si sfoglia anche senza trascinare: due frecce grandi ai lati del numero */
        <div className="pg-piede">
          <button type="button" className="pg-fr" onClick={() => void (i === 0 ? chiudi() : indietro())} aria-label={i === 0 ? "Chiudi il passaporto" : "Pagina precedente"}>
            <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M9 1 3 7l6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </button>
          <span className="pg-centro" aria-hidden="true">
            <span className="pg-num">{duePosti(i + 1)}</span>
            {segue && <span className="pg-segue">Segue ↓</span>}
          </span>
          <button
            type="button"
            className="pg-fr"
            aria-disabled={i === N_PAGINE - 1}
            onClick={() => i < N_PAGINE - 1 && void avanti()}
            aria-label="Pagina successiva"
          >
            <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
              <path d="m5 1 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </button>
        </div>
      ) : (
        <span className="pg-num" aria-hidden="true">
          {duePosti(i + 1)}
        </span>
      )}
      <span className="pg-cod" aria-hidden="true">
        {AGENZIA.codice}
      </span>
    </section>
  );
}
