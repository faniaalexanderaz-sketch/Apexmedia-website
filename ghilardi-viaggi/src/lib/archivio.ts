"use client";
/* Tutto ciò che il sito ricorda sta qui, in localStorage ("ghilardi-viaggi-demo"). Nessun dato esce dal browser. */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IdConsulente } from "@data/agenzia";
import type { Modalita } from "./agenda";
import type { Bozza } from "./preventivo";
import { BOZZA_VUOTA } from "./preventivo";
import type { Contributo } from "./lista";

export type Preventivo = { codice: string; quando: string; entro: string; bozza: Bozza };
export type Appuntamento = { codice: string; quando: string; consulente: IdConsulente; modo: Modalita; data: string; ora: string; nome: string; recapito: string; tema: string };

type Archivio = {
  audio: boolean | null;
  visto: boolean;
  timbrati: string[];
  bozza: Bozza;
  preventivi: Preventivo[];
  appuntamenti: Appuntamento[];
  contributi: Contributo[];
  scegliAudio: (v: boolean) => void;
  segnaVisto: () => void;
  timbra: (slug: string[]) => void;
  aggiornaBozza: (p: Partial<Bozza>) => void;
  salvaPreventivo: (p: Preventivo) => void;
  salvaAppuntamento: (a: Appuntamento) => void;
  salvaContributo: (c: Contributo) => void;
  cancellaTutto: () => void;
};

export const usaArchivio = create<Archivio>()(
  persist(
    (set) => ({
      audio: null,
      visto: false,
      timbrati: [],
      bozza: BOZZA_VUOTA,
      preventivi: [],
      appuntamenti: [],
      contributi: [],
      scegliAudio: (v) => set({ audio: v }),
      segnaVisto: () => set({ visto: true }),
      timbra: (slug) => set((s) => ({ timbrati: Array.from(new Set([...s.timbrati, ...slug])) })),
      aggiornaBozza: (p) => set((s) => ({ bozza: { ...s.bozza, ...p } })),
      salvaPreventivo: (p) => set((s) => ({ preventivi: [p, ...s.preventivi], bozza: BOZZA_VUOTA })),
      salvaAppuntamento: (a) => set((s) => ({ appuntamenti: [a, ...s.appuntamenti] })),
      salvaContributo: (c) => set((s) => ({ contributi: [c, ...s.contributi] })),
      cancellaTutto: () => set({ bozza: BOZZA_VUOTA, preventivi: [], appuntamenti: [], contributi: [], timbrati: [] }),
    }),
    { name: "ghilardi-viaggi-demo", version: 1, skipHydration: true },
  ),
);
