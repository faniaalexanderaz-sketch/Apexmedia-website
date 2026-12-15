"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { IcoChiudi } from "./Icone";

/** Badge fisso "Demo · Apex Media": rotondo, in basso a sinistra, sopra le barre fisse delle pagine. */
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
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute bottom-[68px] left-0 md:bottom-[76px] w-[min(320px,calc(100vw-24px))] rounded-[24px] border-[3px] border-[var(--color-nero)] bg-[var(--color-crema)] p-5 shadow-[0_8px_0_rgb(26_26_26/0.2)]"
          >
            <button
              type="button"
              onClick={() => setAperto(false)}
              className="btn-icona absolute top-2 right-2"
              aria-label="Chiudi"
            >
              <IcoChiudi size={18} />
            </button>
            <p className="occhiello text-[var(--color-oltremare)]">Demo · Apex Media</p>
            <p className="mt-2 pr-6 text-[1.05rem] leading-snug font-semibold">
              Ordini online senza commissioni delle app di delivery. Lo facciamo per il tuo locale.
            </p>
            <a href="https://infoapex.eu" className="btn btn-blu btn-piccolo mt-4 w-full" target="_blank" rel="noopener">
              Scopri Apex Media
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
        className="grid h-14 w-14 place-items-center md:h-16 md:w-16 rounded-full border-[3px] border-[var(--color-nero)] bg-[var(--color-oltremare)] text-center font-[family-name:var(--font-titolo)] text-[0.56rem] leading-[1.05] md:text-[0.62rem] font-bold text-[var(--color-crema)] shadow-[0_4px_0_rgb(26_26_26/0.3)] transition-transform hover:rotate-[-8deg] active:scale-95"
      >
        <span>
          Demo
          <br />·<br />
          Apex Media
        </span>
      </button>
    </div>
  );
}
