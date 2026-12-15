// Numerazione delle fatture: progressiva per anno solare, senza salti e in ordine di data.
// Il numero si assegna SOLO all'emissione: una bozza non consuma numeri.
// Fatture e note di credito condividono la stessa serie (scelta più semplice per il commercialista).

import type { Fattura } from "@/lib/tipi";

type ConNumero = Pick<Fattura, "anno" | "numero" | "data">;

export function prossimoNumero(fatture: ConNumero[], anno: number): number {
  const usati = fatture.filter((f) => f.anno === anno && f.numero !== null).map((f) => f.numero as number);
  return usati.length ? Math.max(...usati) + 1 : 1;
}

export function formattaNumero(anno: number, numero: number | null): string {
  return numero === null ? "Bozza" : `${anno}/${String(numero).padStart(4, "0")}`;
}

/** Numeri mancanti nella serie di un anno (dovrebbe restituire sempre []). */
export function numeriMancanti(fatture: ConNumero[], anno: number): number[] {
  const usati = new Set(fatture.filter((f) => f.anno === anno && f.numero !== null).map((f) => f.numero as number));
  const max = usati.size ? Math.max(...usati) : 0;
  const out: number[] = [];
  for (let n = 1; n <= max; n++) if (!usati.has(n)) out.push(n);
  return out;
}

/**
 * Controlla se si può emettere una fattura con questa data: non prima dell'ultima emessa nello stesso anno
 * (altrimenti i numeri non sarebbero più in ordine di data). Restituisce null se va bene.
 */
export function controllaEmissione(fatture: ConNumero[], data: string): string | null {
  const anno = Number(data.slice(0, 4));
  const emesse = fatture.filter((f) => f.anno === anno && f.numero !== null).sort((a, b) => (a.numero as number) - (b.numero as number));
  const ultima = emesse.at(-1);
  if (ultima && data < ultima.data) {
    return `La fattura ${formattaNumero(anno, ultima.numero)} è del ${ultima.data.split("-").reverse().join("/")}: la nuova non può avere una data precedente.`;
  }
  return null;
}

/** Assegna numero e anno a una fattura che viene emessa ora. Lancia un errore se la data non è ammessa. */
export function assegnaNumero<T extends ConNumero>(fatture: ConNumero[], f: T): T {
  if (f.numero !== null) return f; // già emessa (es. reinvio dopo uno scarto): il numero resta lo stesso
  const errore = controllaEmissione(fatture, f.data);
  if (errore) throw new Error(errore);
  const anno = Number(f.data.slice(0, 4));
  return { ...f, anno, numero: prossimoNumero(fatture, anno) };
}
