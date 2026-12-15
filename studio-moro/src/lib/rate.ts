import { FINANZIAMENTO } from "@data/trattamenti";

export type Piano = {
  mesi: number;
  tan: number;
  /** Importi in centesimi. */
  rata: number;
  totale: number;
  interessi: number;
};

/** TAN applicato: zero fino a 12 mesi, poi il TAN di esempio. */
export const tanPer = (mesi: number) => (mesi <= FINANZIAMENTO.tanZeroFinoA ? 0 : FINANZIAMENTO.tanEsempio);

/**
 * Rata a quota costante (ammortamento francese), arrotondata al centesimo.
 * `importo` in euro, risultato in centesimi.
 */
export function piano(importo: number, mesi: number, tan = tanPer(mesi)): Piano {
  if (importo <= 0 || mesi <= 0) return { mesi, tan, rata: 0, totale: 0, interessi: 0 };
  const capitale = Math.round(importo * 100);
  let rata: number;
  if (tan === 0) rata = Math.ceil(capitale / mesi);
  else {
    const r = tan / 100 / 12;
    rata = Math.round((capitale * r) / (1 - Math.pow(1 + r, -mesi)));
  }
  const totale = rata * mesi;
  return { mesi, tan, rata, totale, interessi: Math.max(0, totale - capitale) };
}

export const rateggiabile = (importo: number) => importo >= FINANZIAMENTO.minimo;

export const euro = (cent: number, decimali = cent % 100 !== 0) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: decimali ? 2 : 0, maximumFractionDigits: decimali ? 2 : 0 }).format(cent / 100);

export const euroTondo = (e: number) => new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 }).format(e) + " €";
