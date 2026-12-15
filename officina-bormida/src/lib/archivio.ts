import type { Preventivo } from "./preventivo";

// Tutto resta nel browser: è una demo, nessun dato parte verso un server.

export const CHIAVE_PREVENTIVO = "ob-preventivo";
export const CHIAVE_PRATICHE = "ob-pratiche";
export const chiaveStato = (numero: string) => `ob-stato-${numero}`;

export type PraticaSalvata = {
  numero: string;
  targa: string;
  auto: string;
  nome: string;
  data: string;
  fascia: string;
  sostitutiva: boolean;
  preventivo: Preventivo | null;
};

export function leggi<T>(chiave: string): T | null {
  try {
    const s = localStorage.getItem(chiave);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}

export function scrivi(chiave: string, valore: unknown) {
  try {
    localStorage.setItem(chiave, JSON.stringify(valore));
  } catch {
    // spazio pieno o navigazione privata: la demo funziona lo stesso, senza memoria
  }
}

export function pratiche(): PraticaSalvata[] {
  return leggi<PraticaSalvata[]>(CHIAVE_PRATICHE) ?? [];
}

export function salvaPratica(p: PraticaSalvata) {
  scrivi(CHIAVE_PRATICHE, [p, ...pratiche().filter((x) => x.numero !== p.numero)].slice(0, 10));
}
