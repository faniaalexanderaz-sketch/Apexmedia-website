import type { Capo } from "@data/collezione";

export type Vestire = "aderente" | "giusta" | "morbida";

/** Circonferenza del petto stimata da altezza e peso (cm). Modello semplice, tarato su tabelle di confezione. */
export function pettoStimato(altezza: number, peso: number, genere: "uomo" | "donna") {
  const bmi = peso / Math.pow(altezza / 100, 2);
  const base = genere === "uomo" ? 50 + 0.62 * peso + 0.06 * (altezza - 175) : 49 + 0.66 * peso + 0.05 * (altezza - 165);
  // corporature molto asciutte o robuste: correzione leggera
  const corr = (bmi - 23) * 0.35;
  return Math.round((base + corr) * 2) / 2;
}

export type Consiglio = { taglia: string; perche: string; indice: number };

/** Consiglia una taglia del capo e spiega il perché in una riga. */
export function consigliaTaglia(c: Capo, altezza: number, peso: number, vestire: Vestire, genereChi: "uomo" | "donna"): Consiglio | null {
  if (c.taglie.length < 2) return null;
  const genere = c.genere === "uomo" || c.genere === "donna" ? c.genere : genereChi;
  const petto = pettoStimato(altezza, peso, genere);
  let indice: number;
  if (c.categoria === "Camicie" && genere === "uomo") {
    // taglia per collo: collo ≈ 0.38 × petto + 3.5
    const collo = Math.round(0.38 * petto + 3.5);
    indice = c.taglie.indexOf(String(Math.min(44, Math.max(38, collo))));
  } else if (c.genere === "maglia") {
    // XS 84-88, S 88-94, M 94-100, L 100-106, XL 106+ (uomo); donna -6 cm
    const p = genere === "donna" ? petto + 8 : petto;
    indice = p < 88 ? 0 : p < 94 ? 1 : p < 100 ? 2 : p < 106 ? 3 : 4;
  } else if (genere === "uomo") {
    indice = c.taglie.indexOf(String(Math.min(56, Math.max(44, Math.floor(petto / 2 / 2) * 2))));
  } else {
    const t = Math.round((petto - 4) / 2 / 2) * 2;
    indice = c.taglie.indexOf(String(Math.min(48, Math.max(38, t))));
  }
  if (indice < 0) indice = c.base;
  // vestibilità desiderata e vestibilità del capo
  let passo = 0;
  if (vestire === "aderente") passo -= 1;
  if (vestire === "morbida") passo += 1;
  if (c.agio === 1 && vestire !== "morbida") passo -= 1; // capo già ampio
  if (c.agio === -1 && vestire === "morbida") passo += 0; // aderente per natura: resta
  indice = Math.min(c.taglie.length - 1, Math.max(0, indice + passo));
  const taglia = c.taglie[indice];

  const petCapo = c.misure.find((m) => m.nome === "Petto");
  let perche: string;
  if (petCapo) {
    const capo = Math.round((petCapo.base + (indice - c.base) * petCapo.passo) * 2 * 2) / 2;
    const agio = Math.round(capo - petto);
    perche = `Petto stimato ${fmt(petto)} cm: la ${taglia} misura ${fmt(capo)} cm di circonferenza, ${agio} cm di agio${vestire === "aderente" ? ", vicino al corpo come preferite" : vestire === "morbida" ? ", morbida come preferite" : ""}.`;
  } else if (c.categoria === "Camicie") {
    perche = `Collo stimato ${taglia} cm da petto di ${fmt(petto)} cm: in boutique lo misuriamo in un minuto.`;
  } else {
    perche = `Petto stimato ${fmt(petto)} cm: la ${taglia} è quella che cade dritta senza tirare in vita.`;
  }
  if (altezza > 188 && c.misure.some((m) => m.nome === "Manica" || m.nome === "Lunghezza")) {
    perche += " Per la vostra altezza allunghiamo le maniche in boutique, senza costi.";
  }
  return { taglia, perche, indice };
}

const fmt = (n: number) => String(n).replace(".", ",");
