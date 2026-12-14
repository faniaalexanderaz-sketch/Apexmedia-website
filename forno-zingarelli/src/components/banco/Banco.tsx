"use client";

import { useEffect, useRef } from "react";
import { useBanco, type Scheda } from "../Stato";
import { Asporto } from "./Asporto";
import { Prenotazione } from "./Prenotazione";

/**
 * Il cassetto "banco": prenotazione e asporto. A destra sul computer, dal basso sul telefono.
 * Mentre è aperto il resto della pagina è inerte (niente fuoco né clic dietro), Esc chiude.
 */
export default function Banco() {
  const { aperto, scheda, setScheda, chiudi, pezzi } = useBanco();
  const pannello = useRef<HTMLDivElement>(null);
  const prima = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const pagina = document.getElementById("contenuto");
    if (aperto) {
      prima.current = document.activeElement as HTMLElement;
      pagina?.setAttribute("inert", "");
      document.documentElement.classList.add("bloccato");
      requestAnimationFrame(() => pannello.current?.querySelector<HTMLElement>("[data-primo]")?.focus());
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

  const schede: { id: Scheda; nome: string }[] = [
    { id: "tavolo", nome: "Prenota un tavolo" },
    { id: "asporto", nome: "Ordina da asporto" },
  ];

  return (
    <div className={`banco${aperto ? " aperto" : ""}`} aria-hidden={!aperto} inert={!aperto}>
      <div className="banco-velo" onClick={chiudi} />
      <div
        ref={pannello}
        className="banco-pannello"
        role="dialog"
        aria-modal="true"
        aria-label={scheda === "tavolo" ? "Prenota un tavolo" : "Ordina da asporto"}
      >
        <div className="banco-testa">
          <div className="banco-schede" role="tablist" aria-label="Cosa vuoi fare">
            {schede.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={scheda === s.id}
                className="banco-scheda"
                data-primo={scheda === s.id ? "" : undefined}
                onClick={() => setScheda(s.id)}
              >
                {s.nome}
                {s.id === "asporto" && pezzi > 0 && <span className="conta">{pezzi}</span>}
              </button>
            ))}
          </div>
          <button type="button" className="banco-chiudi" onClick={chiudi} aria-label="Chiudi">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="banco-contenuto" role="tabpanel">
          {aperto && (scheda === "tavolo" ? <Prenotazione chiudi={chiudi} /> : <Asporto chiudi={chiudi} />)}
        </div>
      </div>
    </div>
  );
}
