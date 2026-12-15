// Numeri della dashboard. Funzioni pure sui dati: con Postgres diventano query aggregate.

import { lunedi, oggi, piuGiorni } from "./date";
import { provvigione } from "./provvigioni";
import type { Dati, IdAgente, Trattativa } from "./tipi";

const CHIUSE = new Set(["rogito", "persa"]);

function attiveAl(d: Dati, giorno: string, agente?: IdAgente): Trattativa[] {
  return d.trattative.filter(
    (t) => (!agente || t.agenteId === agente) && t.creataIl.slice(0, 10) <= giorno && (!t.chiusaIl || t.chiusaIl.slice(0, 10) > giorno) && !(CHIUSE.has(t.fase) && !t.chiusaIl),
  );
}

export type Kpi = { valore: number; precedente: number; serie: number[] };

export function kpiTrattative(d: Dati, agente?: IdAgente): Kpi {
  const o = oggi();
  const serie = Array.from({ length: 9 }, (_, k) => attiveAl(d, piuGiorni(o, -(8 - k) * 7), agente).length);
  return { valore: serie[8], precedente: attiveAl(d, piuGiorni(o, -30), agente).length, serie };
}

export function kpiValorePipeline(d: Dati, agente?: IdAgente): Kpi {
  const o = oggi();
  const somma = (g: string) => attiveAl(d, g, agente).reduce((s, t) => s + t.valore, 0);
  const serie = Array.from({ length: 9 }, (_, k) => somma(piuGiorni(o, -(8 - k) * 7)));
  return { valore: serie[8], precedente: somma(piuGiorni(o, -30)), serie };
}

/** Provvigioni del mese: incassate + previste dalle trattative accettate (rogito in arrivo). */
export function kpiProvvigioniMese(d: Dati, agente?: IdAgente): Kpi & { incassate: number } {
  const o = oggi();
  const mese = o.slice(0, 7);
  const perMese = (m: string) => d.incassi.filter((p) => p.data.startsWith(m) && (!agente || p.agenteId === agente)).reduce((s, p) => s + p.importo, 0);
  const incassate = perMese(mese);
  const previste = d.trattative
    .filter((t) => t.fase === "accettata" && (!agente || t.agenteId === agente))
    .reduce((s, t) => s + provvigione(t.valore, d.immobili.find((i) => i.id === t.immobileId)?.contratto ?? "vendita", d.impostazioni), 0);
  const mesi = Array.from({ length: 6 }, (_, k) => {
    const x = new Date(o + "T12:00");
    x.setDate(1);
    x.setMonth(x.getMonth() - (5 - k));
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`;
  });
  const serie = mesi.map(perMese);
  serie[5] = incassate + previste;
  return { valore: incassate + previste, incassate, precedente: perMese(mesi[4]), serie };
}

export function kpiVisiteSettimana(d: Dati, agente?: IdAgente): Kpi {
  const lun = lunedi(oggi());
  const conta = (da: string) => d.visite.filter((v) => v.stato !== "annullata" && (!agente || v.agenteId === agente) && v.inizio >= da && v.inizio < piuGiorni(da, 7)).length;
  const serie = Array.from({ length: 9 }, (_, k) => conta(piuGiorni(lun, -(8 - k) * 7)));
  return { valore: serie[8], precedente: serie[7], serie };
}

/** Quante visite fatte diventano una proposta, finestra mobile di 60 giorni. */
export function kpiTassoProposta(d: Dati, agente?: IdAgente): Kpi {
  const o = oggi();
  const tasso = (fine: string) => {
    const inizio = piuGiorni(fine, -60);
    const visite = d.visite.filter((v) => v.stato === "fatta" && (!agente || v.agenteId === agente) && v.inizio >= inizio && v.inizio <= fine + "T23:59").length;
    const proposte = d.attivita.filter((a) => a.tipo === "proposta" && (!agente || a.agenteId === agente) && a.data >= inizio && a.data <= fine + "T23:59").length;
    return visite ? (proposte / visite) * 100 : 0;
  };
  const serie = Array.from({ length: 6 }, (_, k) => tasso(piuGiorni(o, -(5 - k) * 15)));
  return { valore: serie[5], precedente: tasso(piuGiorni(o, -30)), serie };
}

/** Provvigioni incassate negli ultimi 6 mesi, per mese e agente. */
export function incassiPerMese(d: Dati) {
  const o = oggi();
  return Array.from({ length: 6 }, (_, k) => {
    const x = new Date(o + "T12:00");
    x.setDate(1);
    x.setMonth(x.getMonth() - (5 - k));
    const m = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`;
    const perAgente = Object.fromEntries(d.agenti.map((a) => [a.id, d.incassi.filter((p) => p.data.startsWith(m) && p.agenteId === a.id).reduce((s, p) => s + p.importo, 0)])) as Record<IdAgente, number>;
    return { mese: m, indice: x.getMonth(), perAgente, totale: Object.values(perAgente).reduce((s, v) => s + v, 0), parziale: k === 5 };
  });
}
