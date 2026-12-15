"use client";

// Store locale della demo: Zustand + localStorage. I componenti leggono con useDati() e scrivono SOLO
// passando da src/lib/repo (che per un negozio vero diventa la parte che parla con Postgres).

import { create } from "zustand";
import { generaSeed, VERSIONE_DATI } from "@/data/seed";
import { oggi } from "@/lib/date";
import type { Dati, Ruolo } from "@/lib/tipi";

export const CHIAVE = "banco-galimberti-demo";
export const CHIAVE_RUOLO = "banco-galimberti-ruolo";

type Stato = {
  dati: Dati | null;
  ruolo: Ruolo | null;
  pronto: boolean;
  carica: () => void;
  aggiorna: (fn: (d: Dati) => Dati | void) => void;
  reset: () => void;
  entra: (r: Ruolo) => void;
  esci: () => void;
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
    // Memoria piena o navigazione privata: la demo continua senza salvare.
  }
}

export const useBanco = create<Stato>((set, get) => ({
  dati: null,
  ruolo: null,
  pronto: false,
  carica: () => {
    if (get().pronto) return;
    let d = leggi();
    if (!d) {
      d = generaSeed(oggi());
      scrivi(d);
    }
    let ruolo: Ruolo | null = null;
    try {
      const r = localStorage.getItem(CHIAVE_RUOLO);
      if (r === "titolare" || r === "commessa") ruolo = r;
    } catch {}
    set({ dati: d, ruolo, pronto: true });
    window.addEventListener("storage", (e) => {
      if (e.key === CHIAVE) {
        const nuovi = leggi();
        if (nuovi) set({ dati: nuovi });
      }
    });
  },
  aggiorna: (fn) => {
    if (!get().pronto) get().carica();
    const d = get().dati;
    if (!d) return;
    const copia = structuredClone(d);
    const nuovi = fn(copia) ?? copia;
    scrivi(nuovi);
    set({ dati: nuovi });
  },
  reset: () => {
    const d = generaSeed(oggi());
    scrivi(d);
    set({ dati: d });
  },
  entra: (r) => {
    try {
      localStorage.setItem(CHIAVE_RUOLO, r);
    } catch {}
    set({ ruolo: r });
  },
  esci: () => {
    try {
      localStorage.removeItem(CHIAVE_RUOLO);
    } catch {}
    set({ ruolo: null });
  },
}));

/** Dati correnti (null finché lo store non è caricato nel browser). */
export function useDati() {
  return useBanco((s) => s.dati);
}

export function useRuolo() {
  return useBanco((s) => s.ruolo);
}
