import { CATEGORIE_PIZZA, voceMenu } from "@/data/menu";
import type { Centesimi } from "@/data/tipi";
import { SOGLIA_GRATIS, type Zona } from "@/data/zone";
import { prezzoPizza, type PizzaComposta } from "./pizza";

interface RigaBase {
  id: string;
  qta: number;
  note: string;
}
export type RigaMenu = RigaBase & { tipo: "menu"; voceId: string };
export type RigaPizza = RigaBase & { tipo: "pizza"; pizza: PizzaComposta };
export type Riga = RigaMenu | RigaPizza;

export type Modalita = "asporto" | "consegna";

export function prezzoUnitario(r: Riga): Centesimi {
  if (r.tipo === "pizza") return prezzoPizza(r.pizza);
  return voceMenu(r.voceId)?.prezzo ?? 0;
}

export function nomeRiga(r: Riga): string {
  if (r.tipo === "pizza") return r.pizza.nome.trim() || "La tua pizza";
  return voceMenu(r.voceId)?.nome ?? "Prodotto non più in menu";
}

export function ePizza(r: Riga): boolean {
  if (r.tipo === "pizza") return true;
  const v = voceMenu(r.voceId);
  return !!v && CATEGORIE_PIZZA.includes(v.categoria);
}

export function contaPizze(righe: Riga[]): number {
  return righe.filter(ePizza).reduce((s, r) => s + r.qta, 0);
}

export function contaPezzi(righe: Riga[]): number {
  return righe.reduce((s, r) => s + r.qta, 0);
}

export function subtotale(righe: Riga[]): Centesimi {
  return righe.reduce((s, r) => s + prezzoUnitario(r) * r.qta, 0);
}

/** Pizza gratis: si scala la pizza più cara del carrello (una sola). */
export function scontoPizzaGratis(righe: Riga[]): Centesimi {
  let max = 0;
  for (const r of righe) if (ePizza(r) && r.qta > 0) max = Math.max(max, prezzoUnitario(r));
  return max;
}

export function costoConsegna(zona: Zona, importo: Centesimi): Centesimi {
  return importo >= SOGLIA_GRATIS ? 0 : zona.costo;
}

export interface Totali {
  subtotale: Centesimi;
  sconto: Centesimi;
  consegna: Centesimi;
  totale: Centesimi;
  /** Quanto manca alla consegna gratis (0 se già gratis o asporto). */
  mancanoPerGratis: Centesimi;
  /** Quanto manca all'ordine minimo della zona (0 se ok). */
  mancanoPerMinimo: Centesimi;
}

/**
 * La soglia della consegna gratis e il minimo della zona si contano
 * sulla spesa dopo lo sconto: è quello che paghi davvero.
 */
export function calcolaTotali(args: { righe: Riga[]; modalita: Modalita; zona?: Zona | null; pizzaGratis?: boolean }): Totali {
  const sub = subtotale(args.righe);
  const sconto = args.pizzaGratis ? scontoPizzaGratis(args.righe) : 0;
  const netto = sub - sconto;
  let consegna = 0;
  let mancanoPerGratis = 0;
  let mancanoPerMinimo = 0;
  if (args.modalita === "consegna" && args.zona) {
    consegna = costoConsegna(args.zona, netto);
    mancanoPerGratis = Math.max(0, SOGLIA_GRATIS - netto);
    mancanoPerMinimo = Math.max(0, args.zona.minimo - netto);
  } else if (args.modalita === "consegna") {
    mancanoPerGratis = Math.max(0, SOGLIA_GRATIS - netto);
  }
  return { subtotale: sub, sconto, consegna, totale: netto + consegna, mancanoPerGratis, mancanoPerMinimo };
}
