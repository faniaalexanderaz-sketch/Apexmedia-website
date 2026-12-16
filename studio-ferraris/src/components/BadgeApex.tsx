"use client";

import { useEffect, useRef, useState } from "react";
import { Freccia } from "./Freccia";

/** "Demo · Apex Media": in basso a sinistra su computer, dentro la barra in basso sul telefono. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const bottone = useRef<HTMLButtonElement>(null);
  const pannello = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    const fuori = (e: PointerEvent) => {
      if (!pannello.current?.contains(e.target as Node) && !bottone.current?.contains(e.target as Node)) setAperto(false);
    };
    document.addEventListener("keydown", esc);
    document.addEventListener("pointerdown", fuori);
    return () => {
      document.removeEventListener("keydown", esc);
      document.removeEventListener("pointerdown", fuori);
    };
  }, [aperto]);

  return (
    <div className="apex">
      {aperto && (
        <div className="apex__pannello" id="apex-pannello" ref={pannello} role="region" aria-label="Apex Media">
          <button className="apex__chiudi" onClick={() => setAperto(false)} aria-label="Chiudi">
            ×
          </button>
          <p className="etichetta" style={{ fontFamily: "var(--sans)", fontSize: "0.75rem", marginBottom: 8 }}>
            Demo · Apex Media
          </p>
          <p>Un sito che porta clienti al tuo studio, con serietà.</p>
          <a className="azione" href="https://infoapex.eu" target="_blank" rel="noopener">
            Scopri infoapex.eu <Freccia />
          </a>
        </div>
      )}
      <button
        ref={bottone}
        className="apex__bottone"
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        onClick={() => setAperto((a) => !a)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/apex/apex.webp" alt="" width={30} height={30} />
        <span>
          Demo · Apex Media
        </span>
        <span className="apex__striscia" aria-hidden="true" />
      </button>
    </div>
  );
}
