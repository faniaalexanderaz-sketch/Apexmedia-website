"use client";

import { useEffect, useRef, useState } from "react";

/** Etichetta tecnica fissa in basso a sinistra. Su mobile sta sopra la barra delle azioni. */
export default function BadgeApex() {
  const [aperto, setAperto] = useState(false);
  const pannello = useRef<HTMLDivElement>(null);
  const bottone = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aperto) return;
    pannello.current?.querySelector<HTMLElement>("a")?.focus();
    const chiudi = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAperto(false);
        bottone.current?.focus();
      }
    };
    window.addEventListener("keydown", chiudi);
    return () => window.removeEventListener("keydown", chiudi);
  }, [aperto]);

  return (
    <div className="badge-apex fixed left-3 z-50 print:hidden">
      {aperto ? (
        <div
          ref={pannello}
          id="pannello-apex"
          role="dialog"
          aria-label="Chi ha fatto questa demo"
          className="mb-2 w-[min(320px,calc(100vw-24px))] border-[1.5px] border-nero bg-carta p-4 shadow-[4px_4px_0_var(--nero)]"
        >
          <p className="t-etichetta mb-2 text-grigio">Nota a margine · Apex Media</p>
          <p className="t-largo mb-4 text-[18px]">
            Preventivi online e stato della riparazione: il tuo telefono squilla meno, i clienti si fidano di più.
          </p>
          <a href="https://infoapex.eu" className="btn btn-giallo btn-piccolo w-full" target="_blank" rel="noopener">
            Vedi cosa fa Apex Media
          </a>
          <button type="button" onClick={() => setAperto(false)} className="mt-2 min-h-11 w-full font-mono text-[13px] underline underline-offset-4">
            Chiudi
          </button>
        </div>
      ) : null}
      <button
        ref={bottone}
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls="pannello-apex"
        className="flex min-h-11 items-stretch border-[1.5px] border-nero bg-carta font-mono text-[12px] shadow-[2px_2px_0_var(--nero)]"
      >
        <span className="t-etichetta flex items-center bg-nero px-2 !text-[11px] text-carta">Demo</span>
        <span className="flex items-center px-2.5">Apex Media</span>
      </button>
    </div>
  );
}
