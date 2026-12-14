"use client";

import { useSyncExternalStore } from "react";
import { prodotto, SPEDIZIONE, type Prodotto } from "@/lib/negozio";

/**
 * Il carrello vive nel browser (localStorage): ricarichi la pagina e lo ritrovi.
 * Nessun server: è un negozio dimostrativo.
 */

export type Riga = { slug: string; q: number };

const CHIAVE = "sr-carrello";
const VUOTO: Riga[] = [];
let righe: Riga[] = VUOTO;
let letto = false;
const ascolti = new Set<() => void>();

function leggi() {
  if (letto) return;
  letto = true;
  try {
    const dati = JSON.parse(localStorage.getItem(CHIAVE) ?? "[]");
    if (Array.isArray(dati)) {
      righe = dati.filter((r): r is Riga => typeof r?.slug === "string" && r.q > 0 && !!prodotto(r.slug));
    }
  } catch {
    righe = VUOTO;
  }
}

function salva(nuove: Riga[]) {
  righe = nuove;
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(nuove));
  } catch {
    // Navigazione privata piena: il carrello resta solo in memoria.
  }
  ascolti.forEach((f) => f());
}

function iscriviti(f: () => void) {
  ascolti.add(f);
  const altraScheda = (e: StorageEvent) => {
    if (e.key !== CHIAVE) return;
    letto = false;
    leggi();
    f();
  };
  window.addEventListener("storage", altraScheda);
  return () => {
    ascolti.delete(f);
    window.removeEventListener("storage", altraScheda);
  };
}

const istantanea = () => {
  leggi();
  return righe;
};

export const MAX_PEZZI = 10;

export function imposta(slug: string, q: number) {
  leggi();
  const n = Math.max(0, Math.min(MAX_PEZZI, Math.round(q)));
  const esiste = righe.some((r) => r.slug === slug);
  if (n === 0) return salva(righe.filter((r) => r.slug !== slug));
  salva(esiste ? righe.map((r) => (r.slug === slug ? { ...r, q: n } : r)) : [...righe, { slug, q: n }]);
}

export function aggiungi(slug: string, q = 1) {
  leggi();
  const attuale = righe.find((r) => r.slug === slug)?.q ?? 0;
  imposta(slug, attuale + q);
}

export const svuota = () => salva([]);

export type RigaPiena = Riga & { p: Prodotto; totale: number };

export function useCarrello() {
  const r = useSyncExternalStore(iscriviti, istantanea, () => VUOTO);
  const piene: RigaPiena[] = r.map((x) => {
    const p = prodotto(x.slug)!;
    return { ...x, p, totale: p.prezzo * x.q };
  });
  const subtotale = piene.reduce((s, x) => s + x.totale, 0);
  const pezzi = piene.reduce((s, x) => s + x.q, 0);
  const risparmio = piene.reduce((s, x) => s + ((x.p.pieno ?? x.p.prezzo) - x.p.prezzo) * x.q, 0);
  const mancaPerGratis = Math.max(0, SPEDIZIONE.gratisDa - subtotale);
  return { righe: piene, subtotale, pezzi, risparmio, mancaPerGratis };
}

export const quantita = (r: RigaPiena[], slug: string) => r.find((x) => x.slug === slug)?.q ?? 0;
