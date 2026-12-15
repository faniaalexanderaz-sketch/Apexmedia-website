"use client";

// Store locale della demo: Zustand + localStorage. I componenti non lo usano per scrivere:
// passano da src/lib/repo, che per un cliente vero diventa la parte che parla con Postgres.
// Il salvataggio è sincronizzato tra schede: se il sito è aperto in una scheda e il gestionale
// in un'altra, il lead compilato sul sito compare subito nel CRM (evento "storage").

import { create } from "zustand";
import { generaSeed, VERSIONE_DATI } from "@/data/seed";
import { oggi } from "@/lib/date";
import type { Dati } from "@/lib/tipi";

export const CHIAVE = "kinetica-demo";

type Stato = {
  dati: Dati | null;
  pronto: boolean;
  carica: () => void;
  aggiorna: (fn: (d: Dati) => Dati) => void;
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

export const useKinetica = create<Stato>((set, get) => ({
  dati: null,
  pronto: false,
  carica: () => {
    if (get().pronto) return;
    let d = leggi();
    if (!d) {
      d = generaSeed(oggi());
      scrivi(d);
    }
    set({ dati: d, pronto: true });
    window.addEventListener("storage", (e) => {
      if (e.key !== CHIAVE) return;
      const nuovi = leggi();
      if (nuovi) set({ dati: nuovi });
    });
  },
  aggiorna: (fn) => {
    // Sul sito i dati arrivano in differita: se qualcuno scrive prima, si caricano adesso.
    if (!get().pronto) get().carica();
    const d = get().dati;
    if (!d) return;
    const nuovi = fn(structuredClone(d));
    scrivi(nuovi);
    set({ dati: nuovi });
  },
  reset: () => {
    const d = generaSeed(oggi());
    scrivi(d);
    set({ dati: d });
  },
}));

/** Avvia lo store al primo uso nel browser. */
export function avviaStore() {
  useKinetica.getState().carica();
}
