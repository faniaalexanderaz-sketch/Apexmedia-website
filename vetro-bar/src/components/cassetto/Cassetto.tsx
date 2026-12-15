"use client";

import { useEffect, useRef } from "react";
import { useStato } from "../Stato";
import { Lista } from "./Lista";
import { Tavolo } from "./Tavolo";

/**
 * Il cassetto: lista per la serata o prenotazione del tavolo.
 * Dal basso sul telefono (comodo col pollice), a destra sul computer.
 * Mentre è aperto il resto della pagina è inerte; Esc chiude e il fuoco torna dov'era.
 */
export default function Cassetto() {
  const { cassetto, chiudi } = useStato();
  const pannello = useRef<HTMLDivElement>(null);
  const prima = useRef<HTMLElement | null>(null);
  const { aperto, flusso } = cassetto;

  useEffect(() => {
    const pagina = document.getElementById("contenuto");
    if (aperto) {
      prima.current = document.activeElement as HTMLElement;
      pagina?.setAttribute("inert", "");
      document.documentElement.classList.add("bloccato");
    } else {
      pagina?.removeAttribute("inert");
      document.documentElement.classList.remove("bloccato");
      prima.current?.focus?.();
    }
  }, [aperto]);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && chiudi();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aperto, chiudi]);

  const titolo = flusso === "lista" ? "Mettiti in lista" : "Prenota un tavolo";

  return (
    <div className={`cassetto${aperto ? " aperto" : ""}`} aria-hidden={!aperto} inert={!aperto}>
      <div className="cassetto-velo" onClick={chiudi} />
      <div ref={pannello} className="cassetto-pannello" role="dialog" aria-modal="true" aria-labelledby="cassetto-titolo">
        <div className="cassetto-maniglia" aria-hidden="true" />
        <div className="cassetto-testa">
          <h2 id="cassetto-titolo" className="cassetto-titolo">{titolo}</h2>
          <button type="button" className="cassetto-chiudi" onClick={chiudi} aria-label="Chiudi">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <div className="cassetto-corpo">
          {aperto &&
            (flusso === "lista" ? (
              <Lista key={`l-${cassetto.serata ?? ""}`} serataIniziale={cassetto.serata} />
            ) : (
              <Tavolo key={`t-${cassetto.tipo ?? ""}`} tipoIniziale={cassetto.tipo} />
            ))}
        </div>
      </div>
    </div>
  );
}
