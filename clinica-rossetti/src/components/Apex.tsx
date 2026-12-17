"use client";

import { useEffect, useRef, useState } from "react";

/** Firma "Demo · Apex Media": sta nella fascia bassa, mai sopra contenuti o bottoni. */
export function Apex() {
  const [aperto, setAperto] = useState(false);
  const radice = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (!radice.current?.contains(e.target as Node)) setAperto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("pointerdown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto]);

  return (
    <div className="apex" ref={radice}>
      <button ref={bottone} type="button" className="apex-badge" aria-expanded={aperto} aria-controls="apex-pannello" onClick={() => setAperto((a) => !a)}>
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <circle cx="14" cy="14" r="14" fill="#0b0b0b" />
          <path d="M8.2 19.4 13 8.6h2l4.8 10.8h-2.4l-.95-2.3h-4.9l-.95 2.3Zm4.2-4.2h3.2L14 11.3Z" fill="#fff" />
          <path d="m17.2 9.6 3.6-1.4-.6 3.8-1-1-2.2 2.2-.8-.8 2.2-2.2Z" fill="#FFD84D" />
        </svg>
        <span className="apex-testo">
          Demo<span className="apex-lungo"> · Apex Media</span>
        </span>
        <i className="apex-striscia" aria-hidden="true" />
      </button>
      {aperto && (
        <div className="apex-pannello" id="apex-pannello" role="dialog" aria-label="Sito dimostrativo di Apex Media">
          <p>Prenotazioni online per cliniche e studi. Apex Media.</p>
          <a href="https://infoapex.eu" target="_blank" rel="noopener">
            infoapex.eu
          </a>
        </div>
      )}
    </div>
  );
}
