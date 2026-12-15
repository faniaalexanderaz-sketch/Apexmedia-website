"use client";

import { X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

let aperte = 0;
/** Quante finestre sono aperte adesso (quelle che stanno sparendo non contano). */
export const modaliAperte = () => aperte > 0;

/** Finestra modale accessibile: focus dentro, Esc chiude, il focus torna dove era. */
export function Modale({ aperta, chiudi, titolo, children, larghezza = 480, piede }: { aperta: boolean; chiudi: () => void; titolo: string; children: ReactNode; larghezza?: number; piede?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const riduci = useReducedMotion();
  useEffect(() => {
    if (!aperta) return;
    aperte++;
    const prima = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>("[data-autofocus], input, button:not([data-chiudi]), select, textarea");
      el?.focus();
    }, 30);
    const tasto = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        chiudi();
      }
      if (e.key === "Tab" && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])")].filter((x) => !x.hasAttribute("disabled"));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f.at(-1)!.focus();
        } else if (!e.shiftKey && document.activeElement === f.at(-1)) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", tasto, true);
    return () => {
      clearTimeout(t);
      aperte--;
      window.removeEventListener("keydown", tasto, true);
      prima?.focus?.();
    };
  }, [aperta, chiudi]);

  return (
    <AnimatePresence>
      {aperta && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: riduci ? 0 : 0.14 }}>
          <div className="absolute inset-0 bg-nero/35" onClick={chiudi} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={titolo}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-l bg-carta shadow-[var(--ombra-pop)] sm:rounded-l"
            style={{ maxWidth: larghezza }}
            initial={riduci ? false : { y: 24, opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={riduci ? undefined : { y: 16, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.1, 1] }}
          >
            <div className="flex items-center justify-between gap-4 border-b border-riga px-5 py-3.5">
              <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-inchiostro">{titolo}</h2>
              <button data-chiudi onClick={chiudi} className="-mr-2 grid h-11 w-11 place-items-center rounded-m text-grafite hover:bg-carta-3" aria-label="Chiudi">
                <X size={20} />
              </button>
            </div>
            <div className="scrollbar-sottile overflow-y-auto px-5 py-4">{children}</div>
            {piede && <div className="flex flex-wrap justify-end gap-2 border-t border-riga bg-carta-2 px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">{piede}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
