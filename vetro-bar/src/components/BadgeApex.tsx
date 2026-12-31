"use client";

import { useEffect, useRef, useState } from "react";
import { LOCALE } from "@data/locale";

/** Badge "Demo · Apex Media": piccolo, in basso (a sinistra sul telefono, a destra sul computer). Sul telefono compare solo dopo l'hero. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const [nascosto, setNascosto] = useState(false);
  const [dopoHero, setDopoHero] = useState(false);
  const pannello = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let ultimo = window.scrollY;
    const scorri = () => {
      const y = window.scrollY;
      setDopoHero(y > window.innerHeight * 0.8);
      const fondo = y + window.innerHeight >= document.documentElement.scrollHeight - 40;
      if (fondo || y < ultimo - 6) setNascosto(false);
      else if (y > ultimo + 6 && y > 120) setNascosto(true);
      ultimo = y;
    };
    window.addEventListener("scroll", scorri, { passive: true });
    return () => window.removeEventListener("scroll", scorri);
  }, []);

  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (!pannello.current?.contains(e.target as Node) && !bottone.current?.contains(e.target as Node)) setAperto(false);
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
    <div className={`apex${nascosto && !aperto ? " nascosto" : ""}${dopoHero ? "" : " in-attesa"}`}>
      {aperto && (
        <div className="apex-pannello" ref={pannello} id="apex-pannello" role="region" aria-label="Apex Media">
          <p className="apex-titolo">Vuoi un sito così per il tuo locale?</p>
          <p>Lo facciamo in pochi giorni: menu, serate, liste e prenotazioni in un sito solo, disegnato su misura.</p>
          <a className="apex-link" href={LOCALE.apex} target="_blank" rel="noopener">
            Scrivici su infoapex.eu
          </a>
        </div>
      )}
      <button
        ref={bottone}
        type="button"
        className="apex-badge"
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        onClick={() => setAperto((a) => !a)}
      >
        <span className="apex-punto" aria-hidden="true" />
        Demo · Apex Media
      </button>
    </div>
  );
}
