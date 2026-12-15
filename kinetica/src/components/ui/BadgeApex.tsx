"use client";

import { useEffect, useRef, useState } from "react";
import { Icona } from "./Icona";

const TESTO = "Sito, app clienti e gestionale collegati. Lo facciamo anche per te.";

/** Badge "Demo · Apex Media": fisso in basso a sinistra sul sito, nel piè della sidebar nel gestionale. */
export function BadgeApex({ variante = "fisso" }: { variante?: "fisso" | "sidebar" }) {
  const [aperto, setAperto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aperto) return;
    const fuori = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAperto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    document.addEventListener("pointerdown", fuori);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      document.removeEventListener("keydown", esc);
    };
  }, [aperto]);

  if (variante === "sidebar")
    return (
      <div className="rounded-[var(--radius-m)] bg-grafite p-4 text-gesso">
        <p className="occhiello text-cipria">Demo · Apex Media</p>
        <p className="mt-2 text-[0.86rem] leading-snug text-gesso/85">{TESTO}</p>
        <a href="https://infoapex.eu" target="_blank" rel="noopener" className="btn btn-s btn-azione mt-3 w-full">
          Parliamone su infoapex.eu
        </a>
      </div>
    );

  return (
    <div ref={ref} className="badge-apex">
      {aperto && (
        <div id="apex-pannello" className="mb-2 w-[min(86vw,300px)] rounded-[var(--radius-m)] bg-grafite p-4 text-gesso shadow-[var(--ombra-l)]" style={{ animation: "entra-su .2s var(--ease-scatto)" }}>
          <p className="text-[0.95rem] leading-snug">{TESTO}</p>
          <a href="https://infoapex.eu" target="_blank" rel="noopener" className="btn btn-s btn-azione mt-3">
            Scopri Apex Media <Icona nome="freccia" size={16} />
          </a>
        </div>
      )}
      <button
        className="btn btn-s bg-grafite text-gesso shadow-[var(--ombra-m)] hover:bg-[#2a2d35]"
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        onClick={() => setAperto((a) => !a)}
      >
        <span className="h-2 w-2 rounded-full bg-arancio" aria-hidden="true" />
        Demo · Apex Media
      </button>
    </div>
  );
}
