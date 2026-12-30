"use client";

import { cambiaModo, useModo } from "@/lib/modo";
import { clic } from "@/lib/suono";
import { useStato } from "./Stato";

/**
 * L'interruttore Giorno ⟷ Notte: due caselle e un cursore che scivola.
 * È un role="switch": acceso = Notte. Il colore del cursore lo decide il CSS da html[data-modo].
 */
export function Interruttore() {
  const modo = useModo();
  const { suono, setSuono } = useStato();
  const notte = modo === "notte";

  const premi = () => {
    const nuovo = notte ? "giorno" : "notte";
    if (suono) clic(nuovo);
    cambiaModo(nuovo);
  };

  return (
    <div className="interruttore-gruppo">
      <button type="button" role="switch" aria-checked={notte} aria-label="Notte" className="interruttore" onClick={premi}>
        <span className="int-cursore" aria-hidden="true" />
        <span className="int-cella int-giorno" aria-hidden="true">Giorno</span>
        <span className="int-cella int-notte" aria-hidden="true">Notte</span>
      </button>
      <button
        type="button"
        className="volume"
        aria-pressed={suono}
        aria-label={suono ? "Suono dell'interruttore: acceso" : "Suono dell'interruttore: spento"}
        onClick={() => setSuono(!suono)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" />
          {suono ? (
            <path d="M15.2 9a4.2 4.2 0 0 1 0 6M17.6 6.6a7.6 7.6 0 0 1 0 10.8" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          )}
        </svg>
      </button>
    </div>
  );
}
