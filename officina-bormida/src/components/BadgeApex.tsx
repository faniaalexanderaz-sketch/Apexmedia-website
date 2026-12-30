"use client";

import { useEffect, useRef, useState } from "react";

/** Piccola etichetta fissa in basso (a sinistra sul telefono, a destra sul computer): dice che è una demo e chi l'ha fatta. */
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
    <div className="badge-apex fixed z-50 print:hidden">
      {aperto ? (
        <div
          ref={pannello}
          id="pannello-apex"
          role="dialog"
          aria-label="Chi ha fatto questa demo"
          className="mb-2 w-[min(320px,calc(100vw-24px))] rounded-[var(--r-m)] bg-white p-5 shadow-[0_14px_40px_rgba(20,20,20,0.22)]"
        >
          <p className="t-largo mb-2 text-[24px]">Sito dimostrativo</p>
          <p className="mb-4 text-[16px]">
            L&apos;Officina Morandini non esiste. Preventivo, prenotazione e stato della riparazione funzionano davvero, ma restano nel tuo
            telefono.
          </p>
          <a href="https://infoapex.eu" className="btn btn-piccolo w-full" target="_blank" rel="noopener">
            Vedi cosa fa Apex Media
          </a>
          <button type="button" onClick={() => setAperto(false)} className="mt-2 min-h-11 w-full text-[15px] font-semibold underline underline-offset-4">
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
        className="flex min-h-9 items-center rounded-[var(--r-s)] bg-gomma px-2.5 text-[12px] font-semibold text-white opacity-90"
      >
        Demo · Apex Media
      </button>
    </div>
  );
}
