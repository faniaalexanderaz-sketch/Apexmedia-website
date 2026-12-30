"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { useNegozio } from "@/lib/store";

/**
 * Bollino "Demo · Apex Media": una linguetta verticale sul bordo sinistro, a metà schermo.
 * In basso (a sinistra o a destra) finiva sopra i tasti principali. Si nasconde quando il carrello è aperto.
 */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const carrello = useNegozio((s) => s.carrelloAperto);
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [aperto]);

  if (carrello) return null;

  return (
    <div className="bollino">
      {aperto && (
        <div
          id="apex-pannello"
          role="region"
          aria-label="Apex Media"
          className="bollino-pannello border border-inchiostro bg-carta p-5"
        >
          <button type="button" onClick={() => setAperto(false)} className="btn-icona absolute top-2 right-2 border-transparent" aria-label="Chiudi">
            <X size={18} weight="light" aria-hidden />
          </button>
          <p className="pr-8 text-[1.05rem] leading-snug font-medium">
            E-commerce, prenotazioni e racconto del territorio in un solo sito. Lo facciamo per la tua cantina.
          </p>
          <a href="https://infoapex.eu" className="btn btn-rosso btn-piccolo mt-4 w-full" target="_blank" rel="noopener">
            Parliamo della tua cantina
          </a>
        </div>
      )}
      <button
        ref={bottone}
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        className="bollino-tasto"
      >
        <span className="h-2 w-2 bg-rosso" aria-hidden />
        Demo · Apex Media
      </button>
    </div>
  );
}
