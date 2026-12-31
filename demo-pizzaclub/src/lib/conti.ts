/* Conti sugli incassi: funzioni pure, provate in test/conti.test.ts. Importi in centesimi. */
import { apertoIl, giornoSettimana, locale } from "@/data/locali";
import { piuGiorni } from "./tempo";

export type Incasso = { locale_id: string; giorno: string; sala: number; asporto: number; consegne: number };
export const totale = (i: Incasso) => i.sala + i.asporto + i.consegne;
export type Indice = Map<string, Incasso>;
export const indice = (righe: Incasso[]): Indice => new Map(righe.map((r) => [r.locale_id + r.giorno, r]));

/** Media degli ultimi 4 stessi giorni della settimana in cui il locale era aperto, prima di `oggi`. */
export function prevedi(ix: Indice, id: string, g: string, oggi: string): number | null {
  if (!apertoIl(id, g)) return null;
  const v: number[] = [];
  for (let d = piuGiorni(g, -7), k = 0; v.length < 4 && k < 17; d = piuGiorni(d, -7), k++) {
    if (d >= oggi) continue;
    const r = ix.get(id + d);
    if (r) v.push(totale(r));
  }
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
}
export function prevediTutti(ix: Indice, ids: string[], g: string, oggi: string): number | null {
  const v = ids.map((id) => prevedi(ix, id, g, oggi)).filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) : null;
}

export type Periodo = { totale: number; aperture: number; media: number; prima: number | null };
/** Somma da..a e media per apertura (un locale aperto un giorno = 1), confrontata col periodo uguale subito prima. */
export function periodo(ix: Indice, ids: string[], a: string, giorni: number): Periodo {
  const conta = (fine: string) => {
    let tot = 0, n = 0;
    for (let i = 0; i < giorni; i++)
      for (const id of ids) {
        const r = ix.get(id + piuGiorni(fine, -i));
        if (r) { tot += totale(r); n++; }
      }
    return { tot, n };
  };
  const ora = conta(a), prima = conta(piuGiorni(a, -giorni));
  const media = ora.n ? ora.tot / ora.n : 0;
  return { totale: ora.tot, aperture: ora.n, media: Math.round(media), prima: prima.n && ora.n ? media / (prima.tot / prima.n) - 1 : null };
}

/** Giorno della settimana con l'incasso medio più basso nelle ultime 8 settimane, senza contare le aperture straordinarie. */
export function giornoTranquillo(ix: Indice, id: string, oggi: string): { giorno: number; media: number } | null {
  const s = new Map<number, number[]>();
  for (let i = 1; i <= 56; i++) {
    const g = piuGiorni(oggi, -i), d = giornoSettimana(g);
    if (d === 1 && locale(id)?.chiusoLunedi) continue;
    const r = ix.get(id + g);
    if (r) s.set(d, [...(s.get(d) ?? []), totale(r)]);
  }
  let min: { giorno: number; media: number } | null = null;
  for (const [giorno, v] of s) {
    const media = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
    if (!min || media < min.media) min = { giorno, media };
  }
  return min;
}
