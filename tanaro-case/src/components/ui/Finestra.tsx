"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

/** Trappola del focus: Tab e Shift+Tab restano dentro la finestra; Esc chiude. */
export function useTrappola(aperta: boolean, onChiudi: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aperta) return;
    const prima = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusabili = () =>
      Array.from(el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') ?? []).filter((x) => x.offsetParent !== null);
    requestAnimationFrame(() => {
      const auto = el?.querySelector<HTMLElement>("[data-autofocus]");
      (auto ?? focusabili()[0])?.focus();
    });
    const tasto = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onChiudi();
      }
      if (e.key !== "Tab") return;
      const f = focusabili();
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    el?.addEventListener("keydown", tasto);
    return () => {
      el?.removeEventListener("keydown", tasto);
      prima?.focus?.();
    };
  }, [aperta, onChiudi]);
  return ref;
}

type Props = { aperta: boolean; onChiudi: () => void; titolo: string; sottotitolo?: string; children: React.ReactNode; larghezza?: number; piede?: React.ReactNode };

export function Finestra({ aperta, onChiudi, titolo, sottotitolo, children, larghezza = 520, piede }: Props) {
  const ref = useTrappola(aperta, onChiudi);
  const id = useId();
  return (
    <AnimatePresence>
      {aperta && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-carbone/35" onClick={onChiudi} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[var(--radius-l)] bg-bianco shadow-[var(--ombra-l)] sm:rounded-[var(--radius-l)]"
            style={{ maxWidth: larghezza }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <header className="flex items-start gap-3 border-b border-linea px-5 py-4">
              <div className="flex-1">
                <h2 id={id} className="display text-[1.35rem] leading-tight">{titolo}</h2>
                {sottotitolo && <p className="mt-0.5 text-sm text-carbone-2">{sottotitolo}</p>}
              </div>
              <button className="btn btn-vuoto btn-icona -mr-2 -mt-1" onClick={onChiudi} aria-label="Chiudi">
                <X size={18} />
              </button>
            </header>
            <div className="scroll-sottile flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {piede && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-linea bg-nebbia/50 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{piede}</footer>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Conferma per le azioni distruttive: titolo con l'azione, conseguenze, bottone col verbo. */
export function Conferma({ aperta, onChiudi, onConferma, titolo, testo, azione, pericolo = true, children }: {
  aperta: boolean; onChiudi: () => void; onConferma: () => void; titolo: string; testo: string; azione: string; pericolo?: boolean; children?: React.ReactNode;
}) {
  return (
    <Finestra
      aperta={aperta}
      onChiudi={onChiudi}
      titolo={titolo}
      larghezza={440}
      piede={
        <>
          <button className="btn btn-linea" onClick={onChiudi}>Annulla</button>
          <button className={`btn ${pericolo ? "btn-pericolo" : "btn-azione"}`} onClick={onConferma} data-autofocus>{azione}</button>
        </>
      }
    >
      <p className="text-carbone-2">{testo}</p>
      {children}
    </Finestra>
  );
}
