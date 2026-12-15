"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IdMotivo } from "@data/consulenti";
import type { IdModalita } from "@data/motivi";
import type { IdServizioCoda } from "@data/servizi";

export type Prenotazione = {
  codice: string;
  motivo: IdMotivo;
  modalita: IdModalita;
  consulente: string;
  giorno: string;
  inizio: number;
  durata: number;
  nome: string;
  telefono: string;
  email: string;
  cliente: boolean;
  nota: string;
  creata: number;
  spuntati: number[];
  stato: "attiva" | "cancellata";
};

export type Ticket = {
  servizio: IdServizioCoda;
  numero: number;
  seme: string;
  /** coda simulata fuori orario: ms "dall'apertura" = base + (adesso - origine) */
  simulato: boolean;
  origine: number;
  base: number;
  creato: number;
  avvisato: boolean;
};

export type BozzaMutuo = { importo: number; anni: number; tipo: "fisso" | "variabile"; valore: number; giovane?: boolean };

/** Precompilazione del flusso di prenotazione (dal calcolatore o dall'area clienti). */
export type Precompila = { motivo: IdMotivo; nota: string; consulente?: string; dati?: { nome: string; email: string; telefono: string } } | null;

type Stato = {
  prenotazioni: Prenotazione[];
  ticket: Ticket | null;
  mutuo: BozzaMutuo;
  precompila: Precompila;
  aggiungiPrenotazione: (p: Prenotazione) => void;
  aggiornaPrenotazione: (codice: string, parz: Partial<Prenotazione>) => void;
  setTicket: (t: Ticket | null) => void;
  setMutuo: (m: Partial<BozzaMutuo>) => void;
  setPrecompila: (p: Precompila) => void;
};

export const useBanca = create<Stato>()(
  persist(
    (set) => ({
      prenotazioni: [],
      ticket: null,
      mutuo: { importo: 180_000, anni: 25, tipo: "fisso", valore: 240_000 },
      precompila: null,
      aggiungiPrenotazione: (p) => set((s) => ({ prenotazioni: [p, ...s.prenotazioni.filter((x) => x.codice !== p.codice)] })),
      aggiornaPrenotazione: (codice, parz) =>
        set((s) => ({ prenotazioni: s.prenotazioni.map((x) => (x.codice === codice ? { ...x, ...parz } : x)) })),
      setTicket: (ticket) => set({ ticket }),
      setMutuo: (m) => set((s) => ({ mutuo: { ...s.mutuo, ...m } })),
      setPrecompila: (precompila) => set({ precompila }),
    }),
    { name: "credito-cittadella-demo", version: 1 },
  ),
);

/** true dopo che lo stato salvato è stato letto dal browser. */
export function useCaricato() {
  return useSyncExternalStore(
    (cb) => useBanca.persist.onFinishHydration(cb),
    () => useBanca.persist.hasHydrated(),
    () => false,
  );
}
