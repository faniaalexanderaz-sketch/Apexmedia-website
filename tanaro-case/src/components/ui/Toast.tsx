"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Info, TriangleAlert, X } from "lucide-react";
import { useEffect } from "react";
import { create } from "zustand";
import { undoLast } from "@/lib/repo";

type Toast = { id: number; testo: string; tipo: "ok" | "errore" | "info"; azione?: { label: string; fn: () => void } };
type S = { lista: Toast[]; mostra: (t: Omit<Toast, "id">) => void; togli: (id: number) => void };

let n = 0;
export const useToast = create<S>((set) => ({
  lista: [],
  mostra: (t) => set((s) => ({ lista: [...s.lista.slice(-2), { ...t, id: ++n }] })),
  togli: (id) => set((s) => ({ lista: s.lista.filter((x) => x.id !== id) })),
}));

export const toast = (testo: string, tipo: Toast["tipo"] = "ok", azione?: Toast["azione"]) => useToast.getState().mostra({ testo, tipo, azione });
/** Toast con "Annulla": riporta i dati a prima dell'ultima modifica. */
export const toastAnnulla = (testo: string) => toast(testo, "ok", { label: "Annulla", fn: () => { undoLast(); toast("Modifica annullata", "info"); } });

function Uno({ t }: { t: Toast }) {
  const togli = useToast((s) => s.togli);
  useEffect(() => {
    const k = setTimeout(() => togli(t.id), t.azione ? 6500 : 3800);
    return () => clearTimeout(k);
  }, [t, togli]);
  const I = t.tipo === "errore" ? TriangleAlert : t.tipo === "info" ? Info : Check;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      className="pointer-events-auto flex max-w-[min(92vw,460px)] items-center gap-3 rounded-[var(--radius-m)] bg-carbone py-1.5 pl-4 pr-1.5 text-sm text-bianco shadow-[var(--ombra-l)]"
    >
      <I size={16} className={t.tipo === "errore" ? "text-[#FFB4AE]" : "text-white"} aria-hidden />
      <span className="flex-1 py-1.5">{t.testo}</span>
      {t.azione && (
        <button className="btn btn-s font-semibold text-white underline underline-offset-4 hover:bg-white/10" onClick={() => { t.azione!.fn(); togli(t.id); }}>
          {t.azione.label}
        </button>
      )}
      <button className="btn btn-s btn-icona text-bianco/70 hover:bg-white/10 hover:text-bianco" onClick={() => togli(t.id)} aria-label="Chiudi avviso">
        <X size={15} />
      </button>
    </motion.div>
  );
}

export function Toasts() {
  const lista = useToast((s) => s.lista);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(80px+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-3 md:bottom-5">
      <AnimatePresence initial={false}>
        {lista.map((t) => <Uno key={t.id} t={t} />)}
      </AnimatePresence>
    </div>
  );
}
