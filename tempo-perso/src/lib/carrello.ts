"use client";
import { useSyncExternalStore } from "react";
import type { Materiale } from "@data/orologi";

export type Riga = {
  id: string;
  slug: string;
  nome: string;
  prezzo: number;
  materiale: Materiale;
  colore: string;
  coloreNome: string;
  incisione: string;
};

const CHIAVE = "tempo-perso:carrello";
let cache: Riga[] | null = null;
const ascoltatori = new Set<() => void>();
const VUOTO: Riga[] = [];

function leggi(): Riga[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(CHIAVE) || "[]");
  } catch {
    cache = [];
  }
  return cache!;
}
function scrivi(r: Riga[]) {
  cache = r;
  localStorage.setItem(CHIAVE, JSON.stringify(r));
  ascoltatori.forEach((f) => f());
}
export const carrello = {
  aggiungi(r: Omit<Riga, "id">) {
    scrivi([...leggi(), { ...r, id: Math.random().toString(36).slice(2, 9) }]);
  },
  togli(id: string) {
    scrivi(leggi().filter((r) => r.id !== id));
  },
  svuota() {
    scrivi([]);
  },
};
export function useCarrello() {
  return useSyncExternalStore(
    (f) => {
      ascoltatori.add(f);
      const s = (e: StorageEvent) => {
        if (e.key === CHIAVE) {
          cache = null;
          f();
        }
      };
      window.addEventListener("storage", s);
      return () => {
        ascoltatori.delete(f);
        window.removeEventListener("storage", s);
      };
    },
    leggi,
    () => VUOTO,
  );
}
export const euro = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
