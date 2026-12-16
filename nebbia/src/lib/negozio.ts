"use client";
// Stato del negozio: carrello, regalo, ordini e prove in bottega. Solo localStorage.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Formato } from "@data/profumi";
import type { Riga } from "./conti";

export type Ordine = {
  codice: string;
  data: string;
  righe: Riga[];
  totale: number;
  regalo: boolean;
  codiceSet: string | null;
};

export type Prova = { codice: string; giorno: string; ora: string; nome: string };

type Negozio = {
  righe: Riga[];
  codice: string | null;
  regalo: boolean;
  biglietto: string;
  ordini: Ordine[];
  prove: Prova[];
  aperto: boolean;
  scaffale: boolean;
  aggiungi: (slug: string, formato: Formato | "set", qta?: number) => void;
  cambia: (id: string, qta: number) => void;
  togli: (id: string) => void;
  impostaCodice: (c: string | null) => void;
  impostaRegalo: (r: boolean) => void;
  impostaBiglietto: (b: string) => void;
  apri: (v: boolean) => void;
  apriScaffale: (v: boolean) => void;
  chiudiOrdine: (o: Ordine) => void;
  aggiungiProva: (p: Prova) => void;
};

export const useNegozio = create<Negozio>()(
  persist(
    (set) => ({
      righe: [],
      codice: null,
      regalo: false,
      biglietto: "",
      ordini: [],
      prove: [],
      aperto: false,
      scaffale: false,
      aggiungi: (slug, formato, qta = 1) =>
        set((s) => {
          const id = `${slug}:${formato}`;
          const c = s.righe.find((r) => r.id === id);
          const righe = c
            ? s.righe.map((r) => (r.id === id ? { ...r, qta: Math.min(9, r.qta + qta) } : r))
            : [...s.righe, { id, slug, formato, qta }];
          return { righe };
        }),
      cambia: (id, qta) => set((s) => ({ righe: s.righe.map((r) => (r.id === id ? { ...r, qta: Math.max(1, Math.min(9, qta)) } : r)) })),
      togli: (id) => set((s) => ({ righe: s.righe.filter((r) => r.id !== id) })),
      impostaCodice: (codice) => set({ codice }),
      impostaRegalo: (regalo) => set({ regalo }),
      impostaBiglietto: (biglietto) => set({ biglietto: biglietto.slice(0, 160) }),
      apri: (aperto) => set({ aperto, scaffale: false }),
      apriScaffale: (scaffale) => set({ scaffale, aperto: false }),
      chiudiOrdine: (o) => set((s) => ({ ordini: [o, ...s.ordini], righe: [], codice: null, regalo: false, biglietto: "" })),
      aggiungiProva: (p) => set((s) => ({ prove: [p, ...s.prove] })),
    }),
    {
      name: "nebbia-demo",
      partialize: (s) => ({ righe: s.righe, codice: s.codice, regalo: s.regalo, biglietto: s.biglietto, ordini: s.ordini, prove: s.prove }),
    },
  ),
);

export function codiceCasuale(prefisso: string) {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)];
  return `${prefisso}-${s}`;
}
