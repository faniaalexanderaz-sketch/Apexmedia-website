"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { LOCALE } from "@/lib/dati";
import { useBanco } from "./Stato";

// Il cassetto si scarica solo la prima volta che serve: la pagina parte più leggera.
const Banco = dynamic(() => import("./banco/Banco"), { ssr: false });
// GSAP serve solo per il movimento legato allo scorrimento: arriva dopo, la pagina è già tutta visibile.
const Movimento = dynamic(() => import("./Movimento"), { ssr: false });

export function MovimentoPigro() {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const via = () => setPronto(true);
    if (w.requestIdleCallback) w.requestIdleCallback(via, { timeout: 1500 });
    else setTimeout(via, 300);
  }, []);
  return pronto ? <Movimento /> : null;
}

export function BancoPigro() {
  const { aperto } = useBanco();
  const [serve, setServe] = useState(false);
  if (aperto && !serve) setServe(true);
  return serve ? <Banco /> : null;
}

/** Badge "Demo · Apex Media": piccolo, in basso a sinistra, apre un mini pannello. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const [nascosto, setNascosto] = useState(false);
  // Sul telefono compare solo dopo l'hero, così non copre mai il bottone principale.
  const [dopoHero, setDopoHero] = useState(false);
  const pannello = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);

  // Scendendo nella pagina si toglie di mezzo, risalendo torna: non copre mai testi e bottoni a lungo.
  useEffect(() => {
    let ultimo = window.scrollY;
    const scorri = () => {
      const y = window.scrollY;
      setDopoHero(y > window.innerHeight * 0.85);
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
          <p>Menu, prenotazioni e asporto in un sito solo, disegnato su misura. Questo l&apos;abbiamo fatto noi di Apex Media.</p>
          <a className="apex-link" href={LOCALE.apex} target="_blank" rel="noopener">
            Parliamone su infoapex.eu
          </a>
        </div>
      )}
      <button
        ref={bottone}
        type="button"
        className="apex-badge"
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        aria-label="Demo · Apex Media"
        onClick={() => setAperto((a) => !a)}
      >
        <span className="apex-punto" aria-hidden="true" />
        Demo<span className="apex-esteso"> · Apex Media</span>
      </button>
    </div>
  );
}
