"use client";
// Borsa (carrello) e capi da provare: solo localStorage, nessun dato inviato.
import { useSyncExternalStore } from "react";

export type Riga = { id: string; slug: string; taglia: string };
export type Stato = { borsa: Riga[]; prova: Riga[]; aperta: boolean; regalo: boolean; biglietto: string };

const CHIAVE = "gruccia-demo";
const VUOTO: Stato = { borsa: [], prova: [], aperta: false, regalo: false, biglietto: "" };
let cache: Stato | null = null;
const ascolta = new Set<() => void>();

function leggi(): Stato {
  if (cache) return cache;
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE) || "{}");
    cache = { borsa: s.borsa ?? [], prova: s.prova ?? [], aperta: false, regalo: !!s.regalo, biglietto: s.biglietto ?? "" };
  } catch {
    cache = { ...VUOTO };
  }
  return cache;
}
function scrivi(p: Partial<Stato>) {
  cache = { ...leggi(), ...p };
  localStorage.setItem(CHIAVE, JSON.stringify({ borsa: cache.borsa, prova: cache.prova, regalo: cache.regalo, biglietto: cache.biglietto }));
  ascolta.forEach((f) => f());
}
const id = () => Math.random().toString(36).slice(2, 9);

export const MAX_PROVA = 4;

export const negozio = {
  aggiungi(slug: string, taglia: string) {
    scrivi({ borsa: [...leggi().borsa, { id: id(), slug, taglia }], aperta: true });
  },
  togli(rid: string) {
    scrivi({ borsa: leggi().borsa.filter((r) => r.id !== rid) });
  },
  svuota() {
    scrivi({ borsa: [] });
  },
  regalo(regalo: boolean, biglietto?: string) {
    scrivi(biglietto === undefined ? { regalo } : { regalo, biglietto: biglietto.slice(0, 180) });
  },
  apri(v = true) {
    scrivi({ aperta: v });
  },
  /** Riserva un capo per la prova. Restituisce false se sono già 4. */
  prova(slug: string, taglia: string) {
    const p = leggi().prova;
    if (p.some((r) => r.slug === slug)) {
      scrivi({ prova: p.map((r) => (r.slug === slug ? { ...r, taglia } : r)) });
      return true;
    }
    if (p.length >= MAX_PROVA) return false;
    scrivi({ prova: [...p, { id: id(), slug, taglia }] });
    return true;
  },
  togliProva(rid: string) {
    scrivi({ prova: leggi().prova.filter((r) => r.id !== rid) });
  },
  svuotaProva() {
    scrivi({ prova: [] });
  },
};

export function useNegozio(): Stato {
  return useSyncExternalStore(
    (f) => {
      ascolta.add(f);
      const s = (e: StorageEvent) => {
        if (e.key === CHIAVE) {
          cache = null;
          f();
        }
      };
      window.addEventListener("storage", s);
      return () => {
        ascolta.delete(f);
        window.removeEventListener("storage", s);
      };
    },
    leggi,
    () => VUOTO,
  );
}
