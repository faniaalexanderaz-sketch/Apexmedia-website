"use client";

// Stato dell'interfaccia (non sono dati): agente che sta usando il CRM, schede aperte nel drawer,
// finestre globali (ricerca, aiuto, nuovo contatto).

import { create } from "zustand";
import type { IdAgente } from "./tipi";

export type Scheda = { tipo: "contatto" | "immobile" | "trattativa"; id: string };

type UI = {
  agente: IdAgente | null;
  pronto: boolean;
  schede: Scheda[]; // pila: la scheda in cima è quella visibile, "Indietro" torna alla precedente
  ricerca: boolean;
  aiuto: boolean;
  nuovoContatto: boolean;
  larghezzaDrawer: number;
  inizializza: () => void;
  entra: (a: IdAgente) => void;
  esci: () => void;
  apri: (s: Scheda) => void;
  indietro: () => void;
  chiudi: () => void;
  set: (p: Partial<Pick<UI, "ricerca" | "aiuto" | "nuovoContatto" | "larghezzaDrawer">>) => void;
};

const K_AGENTE = "tanaro-case-agente";
const K_DRAWER = "tanaro-case-drawer";

export const useUI = create<UI>((set, get) => ({
  agente: null,
  pronto: false,
  schede: [],
  ricerca: false,
  aiuto: false,
  nuovoContatto: false,
  larghezzaDrawer: 600,
  inizializza: () => {
    if (get().pronto) return;
    const a = localStorage.getItem(K_AGENTE) as IdAgente | null;
    const w = Number(localStorage.getItem(K_DRAWER)) || 600;
    set({ agente: a, larghezzaDrawer: w, pronto: true });
  },
  entra: (a) => {
    localStorage.setItem(K_AGENTE, a);
    set({ agente: a });
  },
  esci: () => {
    localStorage.removeItem(K_AGENTE);
    set({ agente: null, schede: [] });
  },
  apri: (s) =>
    set((st) => {
      const cima = st.schede[st.schede.length - 1];
      if (cima && cima.tipo === s.tipo && cima.id === s.id) return st;
      return { schede: [...st.schede.slice(-5), s] };
    }),
  indietro: () => set((st) => ({ schede: st.schede.slice(0, -1) })),
  chiudi: () => set({ schede: [] }),
  set: (p) => {
    if (p.larghezzaDrawer) localStorage.setItem(K_DRAWER, String(p.larghezzaDrawer));
    set(p);
  },
}));

export const apriContatto = (id: string) => useUI.getState().apri({ tipo: "contatto", id });
export const apriImmobile = (id: string) => useUI.getState().apri({ tipo: "immobile", id });
export const apriTrattativa = (id: string) => useUI.getState().apri({ tipo: "trattativa", id });
