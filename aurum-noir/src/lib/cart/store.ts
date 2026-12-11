"use client";
// Carrello lato browser (localStorage). Nessuna libreria: useSyncExternalStore.
import { useSyncExternalStore } from "react";
import type { CategoriaId, Conservazione, ConFoto } from "../catalog/types";

export interface RigaCarrello {
  key: string;
  slug: string;
  categoria: CategoriaId;
  nome: string;
  variante: string;
  varianteId: string;
  shopifyId?: string;
  grammi: number;
  prezzo: number;
  qta: number;
  conservazione: Conservazione;
  preavvisoGiorni?: number;
  visual: ConFoto;
  tipo?: "accessorio" | "servizio";
}

interface Stato {
  righe: RigaCarrello[];
  aperto: boolean;
  /** Incrementa a ogni aggiunta: l'icona del carrello pulsa */
  impulso: number;
}

const CHIAVE = "an-carrello-v1";
let stato: Stato = { righe: [], aperto: false, impulso: 0 };
let caricato = false;
const ascoltatori = new Set<() => void>();
const VUOTO: Stato = { righe: [], aperto: false, impulso: 0 };

function carica() {
  if (caricato || typeof window === "undefined") return;
  caricato = true;
  try {
    const r = JSON.parse(localStorage.getItem(CHIAVE) || "[]");
    if (Array.isArray(r)) stato = { ...stato, righe: r };
  } catch {}
  window.addEventListener("storage", (e) => {
    if (e.key !== CHIAVE) return;
    try {
      stato = { ...stato, righe: JSON.parse(e.newValue || "[]") };
      emetti();
    } catch {}
  });
}

function emetti() {
  ascoltatori.forEach((f) => f());
}

function imposta(nuovo: Partial<Stato>) {
  stato = { ...stato, ...nuovo };
  if (nuovo.righe) {
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(stato.righe));
    } catch {}
  }
  emetti();
}

export const carrello = {
  aggiungi(riga: Omit<RigaCarrello, "key" | "qta">, qta = 1) {
    carica();
    const key = riga.varianteId;
    const esiste = stato.righe.find((r) => r.key === key);
    const righe = esiste
      ? stato.righe.map((r) => (r.key === key ? { ...r, qta: Math.min(99, r.qta + qta) } : r))
      : [...stato.righe, { ...riga, key, qta }];
    imposta({ righe, impulso: stato.impulso + 1 });
  },
  quantita(key: string, qta: number) {
    carica();
    imposta({ righe: qta <= 0 ? stato.righe.filter((r) => r.key !== key) : stato.righe.map((r) => (r.key === key ? { ...r, qta: Math.min(99, qta) } : r)) });
  },
  rimuovi(key: string) {
    carica();
    imposta({ righe: stato.righe.filter((r) => r.key !== key) });
  },
  svuota() {
    imposta({ righe: [] });
  },
  apri() {
    imposta({ aperto: true });
  },
  chiudi() {
    imposta({ aperto: false });
  },
  leggi() {
    carica();
    return stato;
  },
};

function iscrivi(f: () => void) {
  carica();
  ascoltatori.add(f);
  if (caricato && stato.righe.length) queueMicrotask(f);
  return () => ascoltatori.delete(f);
}

export function useCarrello(): Stato {
  return useSyncExternalStore(iscrivi, () => stato, () => VUOTO);
}

export function contaPezzi(righe: RigaCarrello[]) {
  return righe.reduce((s, r) => s + r.qta, 0);
}
