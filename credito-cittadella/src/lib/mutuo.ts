import { COSTI } from "@data/mutuo";

/** Rata costante (ammortamento alla francese). tan in percentuale annua. */
export function rata(importo: number, tan: number, anni: number) {
  const n = anni * 12;
  const r = tan / 100 / 12;
  if (r === 0) return importo / n;
  return (importo * r) / (1 - Math.pow(1 + r, -n));
}

export type RigaPiano = { mese: number; rata: number; interessi: number; capitale: number; residuo: number };

export function piano(importo: number, tan: number, anni: number): RigaPiano[] {
  const r = tan / 100 / 12;
  const q = rata(importo, tan, anni);
  let residuo = importo;
  const out: RigaPiano[] = [];
  for (let mese = 1; mese <= anni * 12; mese++) {
    const interessi = residuo * r;
    const capitale = q - interessi;
    residuo = Math.max(0, residuo - capitale);
    out.push({ mese, rata: q, interessi, capitale, residuo });
  }
  return out;
}

export type Anno = { anno: number; capitale: number; interessi: number; residuo: number };
export function pianoAnnuale(importo: number, tan: number, anni: number): Anno[] {
  const p = piano(importo, tan, anni);
  const out: Anno[] = [];
  for (let a = 0; a < anni; a++) {
    const righe = p.slice(a * 12, a * 12 + 12);
    out.push({
      anno: a + 1,
      capitale: righe.reduce((s, x) => s + x.capitale, 0),
      interessi: righe.reduce((s, x) => s + x.interessi, 0),
      residuo: righe[righe.length - 1].residuo,
    });
  }
  return out;
}

export const ltv = (importo: number, valore: number) => (valore > 0 ? (importo / valore) * 100 : 0);

export const istruttoria = (importo: number) =>
  Math.min(COSTI.istruttoriaMax, Math.max(COSTI.istruttoriaMin, (importo * COSTI.istruttoriaPerc) / 100));

/** TAEG: tasso annuo che rende uguali soldi ricevuti (al netto delle spese) e rate pagate (con l'incasso). */
export function taeg(importo: number, tan: number, anni: number, senzaIstruttoria = false) {
  const netto = importo - (senzaIstruttoria ? 0 : istruttoria(importo)) - COSTI.perizia;
  const pagamento = rata(importo, tan, anni) + COSTI.incassoRata;
  const n = anni * 12;
  const valore = (i: number) => {
    const m = Math.pow(1 + i, 1 / 12) - 1;
    return (pagamento * (1 - Math.pow(1 + m, -n))) / m - netto;
  };
  let lo = 1e-6, hi = 1;
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2;
    if (valore(mid) > 0) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * 100;
}

export function riepilogo(importo: number, tan: number, anni: number, valore: number, senzaIstruttoria = false) {
  const q = rata(importo, tan, anni);
  return {
    rata: q,
    totaleInteressi: q * anni * 12 - importo,
    totaleRestituito: q * anni * 12,
    ltv: ltv(importo, valore),
    taeg: taeg(importo, tan, anni, senzaIstruttoria),
    istruttoria: senzaIstruttoria ? 0 : istruttoria(importo),
  };
}

const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
const eur2 = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
export const euro = (v: number) => eur.format(Math.round(v));
export const euroCent = (v: number) => eur2.format(v);
export const perc = (v: number, d = 2) => `${v.toLocaleString("it-IT", { minimumFractionDigits: d, maximumFractionDigits: d })}%`;
