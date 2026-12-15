import { MAX_INGREDIENTI, base, finitura, impasto, ingrediente } from "@/data/ingredienti";
import { voceMenu } from "@/data/menu";
import type { Centesimi, Ricetta } from "@/data/tipi";

export interface PizzaComposta {
  ricetta: Ricetta;
  /** Nome scelto da chi ordina (finisce sul cartone). */
  nome: string;
  /** Se parte da una pizza del menu: il suo id. Il prezzo parte da lì. */
  origine?: string;
}

export interface VocePrezzo {
  etichetta: string;
  importo: Centesimi;
  tipo: "base" | "impasto" | "ingrediente" | "finitura" | "tolto";
}

export const RICETTA_VUOTA: Ricetta = { impasto: "classico", base: "pomodoro", ingredienti: [], finiture: [] };

/**
 * Prezzo di una pizza composta, voce per voce.
 * - Da zero: base + sovrapprezzo impasto + ingredienti + finiture.
 * - Da una pizza del menu: prezzo del menu + solo quello che si aggiunge.
 *   Togliere non fa scendere il prezzo (come in pizzeria), cambiare base costa la differenza se è più cara.
 */
export function dettaglioPrezzo(p: Pick<PizzaComposta, "ricetta" | "origine">): { voci: VocePrezzo[]; totale: Centesimi } {
  const r = p.ricetta;
  const voci: VocePrezzo[] = [];
  const orig = p.origine ? voceMenu(p.origine) : undefined;

  if (orig?.ricetta) {
    const o = orig.ricetta;
    voci.push({ etichetta: orig.nome, importo: orig.prezzo, tipo: "base" });
    if (r.base !== o.base) {
      const diff = base(r.base).prezzo - base(o.base).prezzo;
      voci.push({ etichetta: `Base: ${base(r.base).nome.toLowerCase()}`, importo: Math.max(0, diff), tipo: "base" });
    }
    if (r.impasto !== o.impasto) {
      const diff = impasto(r.impasto).sovrapprezzo - impasto(o.impasto).sovrapprezzo;
      voci.push({ etichetta: `Impasto ${impasto(r.impasto).nome.toLowerCase()}`, importo: Math.max(0, diff), tipo: "impasto" });
    }
    for (const id of o.ingredienti) {
      if (!r.ingredienti.includes(id)) {
        const i = ingrediente(id);
        if (i) voci.push({ etichetta: `Senza ${i.nome.toLowerCase()}`, importo: 0, tipo: "tolto" });
      }
    }
    for (const id of r.ingredienti) {
      if (o.ingredienti.includes(id)) continue;
      const i = ingrediente(id);
      if (i) voci.push({ etichetta: i.nome, importo: i.prezzo, tipo: "ingrediente" });
    }
    for (const id of r.finiture) {
      if (o.finiture.includes(id)) continue;
      const f = finitura(id);
      if (f) voci.push({ etichetta: f.nome, importo: f.prezzo, tipo: "finitura" });
    }
  } else {
    const b = base(r.base);
    voci.push({ etichetta: `Base ${b.nome.toLowerCase()}`, importo: b.prezzo, tipo: "base" });
    const imp = impasto(r.impasto);
    voci.push({ etichetta: `Impasto ${imp.nome.toLowerCase()}`, importo: imp.sovrapprezzo, tipo: "impasto" });
    for (const id of r.ingredienti) {
      const i = ingrediente(id);
      if (i) voci.push({ etichetta: i.nome, importo: i.prezzo, tipo: "ingrediente" });
    }
    for (const id of r.finiture) {
      const f = finitura(id);
      if (f) voci.push({ etichetta: f.nome, importo: f.prezzo, tipo: "finitura" });
    }
  }
  return { voci, totale: voci.reduce((s, v) => s + v.importo, 0) };
}

export function prezzoPizza(p: Pick<PizzaComposta, "ricetta" | "origine">): Centesimi {
  return dettaglioPrezzo(p).totale;
}

export type EsitoAggiunta = { ok: true } | { ok: false; motivo: string };

export function puoAggiungere(r: Ricetta, id: string): EsitoAggiunta {
  if (r.ingredienti.includes(id)) return { ok: true };
  if (!ingrediente(id)) return { ok: false, motivo: "Questo ingrediente non lo abbiamo." };
  if (r.ingredienti.length >= MAX_INGREDIENTI) {
    return { ok: false, motivo: "Sei ingredienti bastano, fidati del pizzaiolo." };
  }
  return { ok: true };
}

/** Aggiunge o toglie un ingrediente rispettando il limite. Ritorna la ricetta (uguale se non si può). */
export function alternaIngrediente(r: Ricetta, id: string): Ricetta {
  if (r.ingredienti.includes(id)) return { ...r, ingredienti: r.ingredienti.filter((x) => x !== id) };
  if (!puoAggiungere(r, id).ok) return r;
  return { ...r, ingredienti: [...r.ingredienti, id] };
}

export interface Avviso {
  id: string;
  testo: string;
  tono: "ironia" | "info";
}

/** Abbinamenti sconsigliati: segnalati, mai bloccati. */
export function avvisi(r: Ricetta): Avviso[] {
  const out: Avviso[] = [];
  const ha = (id: string) => r.ingredienti.includes(id);
  const ings = r.ingredienti.map((id) => ingrediente(id)).filter((i) => i !== undefined);

  if (ha("ananas")) out.push({ id: "ananas", testo: "Lo facciamo. Non lo diciamo a nessuno.", tono: "ironia" });
  if (ha("acciughe") && ha("gorgonzola")) {
    out.push({ id: "acciughe-gorgonzola", testo: "Acciughe e gorgonzola: il pizzaiolo ha alzato un sopracciglio. Uno solo.", tono: "ironia" });
  }
  if (ha("fior-di-latte") && ha("bufala")) {
    out.push({ id: "due-mozzarelle", testo: "Fior di latte e bufala insieme: da intenditori o da indecisi. Va bene comunque.", tono: "ironia" });
  }
  if (ings.filter((i) => i.categoria === "formaggi").length >= 4) {
    out.push({ id: "formaggi", testo: "Quattro formaggi o più. Ce l'abbiamo già in menu, ma guidi tu.", tono: "ironia" });
  }
  if (ings.filter((i) => i.piccante).length >= 3) {
    out.push({ id: "piccante", testo: "Tre cose piccanti. Ti mettiamo un'acqua nel carrello? Scherziamo. Forse.", tono: "ironia" });
  }
  if (ha("uovo") && ha("burrata")) {
    out.push({ id: "uovo-burrata", testo: "Uovo e burrata stanno entrambi al centro. Litigheranno, ma con educazione.", tono: "ironia" });
  }
  if (r.impasto === "senza-lattosio") {
    const conLattosio = ings.filter((i) => i.lattosio);
    if (conLattosio.length) {
      const nomi = conLattosio.map((i) => i.nome.toLowerCase()).join(", ");
      out.push({
        id: "lattosio",
        testo: `Hai scelto senza lattosio, ma ${nomi} il lattosio ce l'ha. Se è un'intolleranza, toglilo.`,
        tono: "info",
      });
    }
  }
  return out;
}

/** Allergeni di una pizza composta. */
export function allergeniPizza(r: Ricetta) {
  const s = new Set(impasto(r.impasto).allergeni);
  const b = base(r.base);
  for (const a of b.allergeni) if (!(r.impasto === "senza-lattosio" && a === "latte")) s.add(a);
  for (const id of r.ingredienti) for (const a of ingrediente(id)?.allergeni ?? []) s.add(a);
  return [...s];
}

export function descriviRicetta(r: Ricetta): string {
  const parti = [base(r.base).nome, ...r.ingredienti.map((id) => ingrediente(id)?.nome ?? id)];
  const fin = r.finiture.map((id) => finitura(id)?.nome).filter(Boolean);
  if (fin.length) parti.push(`a crudo: ${fin.join(", ").toLowerCase()}`);
  return parti.map((p, i) => (i === 0 ? p : String(p).toLowerCase())).join(", ");
}

export function stessaRicetta(a: Ricetta, b: Ricetta): boolean {
  const ord = (x: string[]) => [...x].sort().join("|");
  return a.impasto === b.impasto && a.base === b.base && ord(a.ingredienti) === ord(b.ingredienti) && ord(a.finiture) === ord(b.finiture);
}
