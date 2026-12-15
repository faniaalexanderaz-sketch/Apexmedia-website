"use client";

// Store locale della demo: Zustand + localStorage (chiave "tanaro-case-demo").
// L'interfaccia non lo usa per scrivere: passa da src/lib/repo, che per un cliente vero
// diventa il punto che parla con Postgres. Le schede aperte si allineano con l'evento "storage".

import { create } from "zustand";
import { generaSeed, VERSIONE_DATI } from "@/data/seed";
import { oggi } from "@/lib/date";
import type { Dati } from "@/lib/tipi";

export const CHIAVE = "tanaro-case-demo";

type Stato = {
  dati: Dati | null;
  /** Copia dei dati prima dell'ultima modifica: serve al tasto "Annulla" dei toast. */
  precedente: Dati | null;
  carica: () => void;
  aggiorna: (fn: (d: Dati) => Dati | void) => void;
  annulla: () => void;
  reset: () => void;
};

function leggi(): Dati | null {
  try {
    const grezzo = localStorage.getItem(CHIAVE);
    if (!grezzo) return null;
    const d = JSON.parse(grezzo) as Dati;
    return d.versione === VERSIONE_DATI ? d : null;
  } catch {
    return null;
  }
}

function scrivi(d: Dati) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(d));
  } catch {
    // Memoria piena o navigazione privata: la demo continua a funzionare senza salvare.
  }
}

export const useStore = create<Stato>((set, get) => ({
  dati: null,
  precedente: null,
  carica: () => {
    if (get().dati) return;
    let d = leggi();
    if (!d) {
      d = generaSeed(oggi());
      scrivi(d);
    }
    set({ dati: d });
    window.addEventListener("storage", (e) => {
      if (e.key !== CHIAVE) return;
      const nuovi = leggi();
      if (nuovi) set({ dati: nuovi });
    });
  },
  aggiorna: (fn) => {
    const d = get().dati;
    if (!d) return;
    const copia = structuredClone(d);
    const nuovi = fn(copia) ?? copia;
    scrivi(nuovi);
    set({ dati: nuovi, precedente: d });
  },
  annulla: () => {
    const p = get().precedente;
    if (!p) return;
    scrivi(p);
    set({ dati: p, precedente: null });
  },
  reset: () => {
    const d = generaSeed(oggi());
    scrivi(d);
    set({ dati: d, precedente: null });
  },
}));

/** Dati pronti (dopo il primo caricamento nel browser). */
export function useDati(): Dati | null {
  return useStore((s) => s.dati);
}
