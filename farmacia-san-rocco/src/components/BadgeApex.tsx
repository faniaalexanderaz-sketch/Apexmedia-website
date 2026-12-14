"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconaChiudi } from "./Icone";

export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const [visibile, setVisibile] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controlla = () => {
      if (window.scrollY > 240) {
        setVisibile(true);
        window.removeEventListener("scroll", controlla);
      }
    };
    window.addEventListener("scroll", controlla, { passive: true });
    controlla(); // pagina ricaricata già a metà
    return () => window.removeEventListener("scroll", controlla);
  }, []);

  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setAperto(false);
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
    <div className={`apex${visibile || aperto ? "" : " apex-nascosto"}`} ref={box}>
      {aperto && (
        <div className="apex-pannello" id={id} role="region" aria-label="Informazioni su questo sito demo">
          <button type="button" className="apex-chiudi" aria-label="Chiudi" onClick={() => setAperto(false)}>
            <IconaChiudi size={18} />
          </button>
          <p className="apex-titolo">Vuoi un sito così per la tua attività?</p>
          <p>
            Questa farmacia non esiste: è un progetto dimostrativo di Apex Media. Prenotazioni, orari e turni funzionano
            davvero, solo che non mandano niente a nessuno.
          </p>
          <a className="btn btn-corallo apex-link" href="https://infoapex.eu" target="_blank" rel="noopener">
            Parla con Apex Media
          </a>
        </div>
      )}
      <button
        ref={bottone}
        type="button"
        className="apex-badge"
        aria-expanded={aperto}
        tabIndex={visibile ? 0 : -1}
        aria-controls={aperto ? id : undefined}
        onClick={() => setAperto((v) => !v)}
      >
        <span className="apex-punto" aria-hidden />
        Demo · Apex Media
      </button>
    </div>
  );
}
