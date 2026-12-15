"use client";

import { useRef } from "react";
import { cambiaModo, useModo } from "@/lib/modo";
import { clic } from "@/lib/suono";
import { useStato } from "./Stato";

/**
 * L'interruttore Giorno ⟷ Notte: una placca da muro con il bilanciere, disegnata in SVG.
 * È un role="switch": acceso = Notte.
 */
export function Interruttore() {
  const modo = useModo();
  const { suono, setSuono } = useStato();
  const bottone = useRef<HTMLButtonElement>(null);
  const notte = modo === "notte";

  const premi = () => {
    const nuovo = notte ? "giorno" : "notte";
    if (suono) clic(nuovo);
    const r = bottone.current?.getBoundingClientRect();
    cambiaModo(nuovo, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };

  return (
    <div className="interruttore-gruppo">
      <span className="int-etichetta int-giorno" aria-hidden="true">Giorno</span>
      <button
        ref={bottone}
        type="button"
        role="switch"
        aria-checked={notte}
        aria-label="Notte"
        className="interruttore"
        onClick={premi}
      >
        <svg viewBox="0 0 96 52" aria-hidden="true" focusable="false">
          <rect className="int-placca" x="1" y="1" width="94" height="50" rx="9" />
          <circle className="int-vite" cx="10" cy="26" r="2.6" />
          <circle className="int-vite" cx="86" cy="26" r="2.6" />
          <path className="int-vite-taglio" d="M8.4 26h3.2M84.4 24.4l3.2 3.2" />
          <rect className="int-sede" x="20" y="9" width="56" height="34" rx="4" />
          <g className="int-bilanciere">
            <rect className="int-tasto" x="22" y="11" width="52" height="30" rx="3" />
            <rect className="int-ombra" x="22" y="11" width="26" height="30" rx="3" />
            <rect className="int-lucido" x="26" y="13" width="18" height="2" rx="1" />
            <circle className="int-spia" cx="62" cy="26" r="3" />
          </g>
        </svg>
      </button>
      <span className="int-etichetta int-notte" aria-hidden="true">Notte</span>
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
