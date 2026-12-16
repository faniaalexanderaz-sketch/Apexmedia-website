"use client";

import Link from "next/link";
import { useState } from "react";
import { Quadrante } from "./Quadrante";
import { impostaSuono, ding } from "@/lib/suono";

type Props = {
  posizione?: number;
  attivo?: number;
  etichetta?: string;
  /** Pagine interne: la testata ha il fondo d'intonaco e un filetto. */
  fondo?: boolean;
};

export function Testata({ posizione = 0, attivo, etichetta, fondo }: Props) {
  const [suono, setSuono] = useState(false);
  return (
    <header className={`testata${fondo ? " testata--fondo" : ""}`}>
      <Link href="/" className="marchio" data-porte aria-label="Palazzo Gaia, torna all'ingresso">
        <span className="marchio-nome">Palazzo Gaia</span>
        <span className="marchio-sotto">12 camere in centro</span>
      </Link>
      <div className="testata-centro">
        <Quadrante posizione={posizione} attivo={attivo} etichetta={etichetta} />
      </div>
      <div className="testata-azioni">
        <button
          type="button"
          className="tasto-suono"
          aria-pressed={suono}
          onClick={() => {
            const v = !suono;
            setSuono(v);
            impostaSuono(v);
            if (v) ding();
          }}
        >
          <svg viewBox="0 0 20 20" aria-hidden>
            <path d="M10 3.2a5 5 0 0 0-5 5v3.4L3.4 14h13.2L15 11.6V8.2a5 5 0 0 0-5-5Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <path d="M8.2 16.2a1.9 1.9 0 0 0 3.6 0" fill="none" stroke="currentColor" strokeWidth="1.3" />
            {!suono && <path d="M3 3l14 14" stroke="currentColor" strokeWidth="1.3" />}
          </svg>
          <span className="testo">{suono ? "Suono acceso" : "Suono spento"}</span>
          <span className="solo-lettori">, campanello dell&apos;ascensore</span>
        </button>
        <a className="targa-testata" href="https://infoapex.eu" target="_blank" rel="noopener">
          Demo · Apex
        </a>
        <Link href="/prenota" className="tasto tasto-prenota" data-porte>
          Prenota
        </Link>
      </div>
    </header>
  );
}
