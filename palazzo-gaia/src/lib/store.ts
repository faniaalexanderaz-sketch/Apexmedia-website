"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { IdExtra, IdTariffa } from "@data/tariffe";
import type { ISO } from "./date";

export type Prenotazione = {
  codice: string;
  cameraId: string;
  arrivo: ISO;
  partenza: ISO;
  adulti: number;
  bambini: number[];
  tariffa: IdTariffa;
  extra: Partial<Record<IdExtra, boolean>>;
  ospite: { nome: string; cognome: string; email: string; telefono: string; orario: string; note: string };
  totale: number;
  tassa: number;
  creata: string;
};

type Stato = {
  prenotazioni: Prenotazione[];
  suono: boolean;
  aggiungi: (p: Prenotazione) => void;
  annulla: (codice: string) => void;
  setSuono: (v: boolean) => void;
};

export const usePalazzo = create<Stato>()(
  persist(
    (set) => ({
      prenotazioni: [],
      suono: false,
      aggiungi: (p) => set((s) => ({ prenotazioni: [...s.prenotazioni, p] })),
      annulla: (codice) => set((s) => ({ prenotazioni: s.prenotazioni.filter((p) => p.codice !== codice) })),
      setSuono: (suono) => set({ suono }),
    }),
    { name: "palazzo-gaia-demo", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);

/** Codice tipo PG-2703-4821 (anno e mese di arrivo + 4 cifre). */
export const nuovoCodice = (arrivo: ISO) =>
  `PG-${arrivo.slice(2, 4)}${arrivo.slice(5, 7)}-${String(Math.floor(1000 + Math.random() * 9000))}`;
