"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { Icona } from "./Icona";

type Toast = { id: number; testo: string; tipo: "ok" | "errore" | "info"; azione?: { label: string; fn: () => void } };
type S = { lista: Toast[]; mostra: (t: Omit<Toast, "id">) => void; togli: (id: number) => void };

let n = 0;
export const useToast = create<S>((set) => ({
  lista: [],
  mostra: (t) => set((s) => ({ lista: [...s.lista.slice(-2), { ...t, id: ++n }] })),
  togli: (id) => set((s) => ({ lista: s.lista.filter((x) => x.id !== id) })),
}));
export const toast = (testo: string, tipo: Toast["tipo"] = "ok", azione?: Toast["azione"]) => useToast.getState().mostra({ testo, tipo, azione });

function Uno({ t }: { t: Toast }) {
  const togli = useToast((s) => s.togli);
  useEffect(() => {
    const k = setTimeout(() => togli(t.id), t.azione ? 7000 : 4200);
    return () => clearTimeout(k);
  }, [t, togli]);
  return (
    <div
      className="pointer-events-auto flex items-center gap-3 rounded-[var(--radius-m)] bg-grafite text-gesso pl-4 pr-2 py-2 shadow-[var(--ombra-l)] text-[0.92rem] max-w-[min(92vw,440px)]"
      style={{ animation: "entra-su .25s var(--ease-scatto)" }}
    >
      <Icona nome={t.tipo === "errore" ? "attenzione" : t.tipo === "info" ? "info" : "ok"} size={18} className={t.tipo === "errore" ? "text-arancio" : "text-cipria"} />
      <span className="flex-1 py-1.5">{t.testo}</span>
      {t.azione && (
        <button
          className="btn btn-s text-cipria hover:bg-white/10"
          onClick={() => {
            t.azione!.fn();
            togli(t.id);
          }}
        >
          {t.azione.label}
        </button>
      )}
      <button className="btn btn-s btn-tondo hover:bg-white/10" onClick={() => togli(t.id)} aria-label="Chiudi avviso">
        <Icona nome="chiudi" size={16} />
      </button>
    </div>
  );
}

export function Toasts() {
  const lista = useToast((s) => s.lista);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-3 pb-[env(safe-area-inset-bottom)]">
      {lista.map((t) => (
        <Uno key={t.id} t={t} />
      ))}
    </div>
  );
}
