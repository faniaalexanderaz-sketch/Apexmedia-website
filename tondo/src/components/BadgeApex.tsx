"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { IcoChiudi } from "./Icone";

/** Badge fisso "Demo · Apex Media": etichetta in basso a sinistra, sopra le barre fisse delle pagine. */
export function BadgeApex() {
  const [aperto, setAperto] = useState(false);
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

  return (
    <div className="badge-apex fixed left-3 z-50 md:left-5" style={{ bottom: "calc(var(--barra-basso) + var(--sicuro-basso) + 12px)" }}>
      <AnimatePresence>
        {aperto && (
          <motion.div
            id="apex-pannello"
            role="region"
            aria-label="Apex Media"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-[52px] left-0 w-[min(320px,calc(100vw-24px))] rounded-[4px] border-2 border-[var(--color-nero)] bg-[var(--color-carta)] p-5 text-[var(--color-nero)]"
          >
            <button type="button" onClick={() => setAperto(false)} className="btn-icona absolute top-1 right-1" aria-label="Chiudi">
              <IcoChiudi size={18} />
            </button>
            <p className="pr-8 text-[1.02rem] leading-snug font-bold">
              Sito dimostrativo: la pizzeria non esiste. Un sito così, con gli ordini senza commissioni delle app, lo facciamo per il tuo locale.
            </p>
            <a href="https://infoapex.eu" className="btn btn-nero btn-piccolo mt-4 w-full" target="_blank" rel="noopener">
              Apri infoapex.eu
            </a>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        ref={bottone}
        type="button"
        onClick={() => setAperto((v) => !v)}
        aria-expanded={aperto}
        aria-controls="apex-pannello"
        className="inline-flex min-h-11 items-center rounded-[4px] border-2 border-[var(--color-giallo)] bg-[var(--color-nero)] px-3 text-[0.78rem] leading-none font-bold tracking-[0.04em] text-[var(--color-giallo)] uppercase transition-transform active:translate-y-0.5"
      >
        Demo · Apex Media
      </button>
    </div>
  );
}
