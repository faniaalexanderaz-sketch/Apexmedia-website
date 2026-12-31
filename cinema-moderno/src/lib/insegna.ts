import { programma, type Proiezione } from "./programma.ts";
import { aggiungi, nomeGiornoLungo, oggiRoma, type Giorno } from "./tempo.ts";

export type Blocco = { giorno: Giorno; nome: string; nota?: string; spettacoli: Proiezione[] };

/** Come si chiama un giorno visto da oggi: "oggi", "domani" o il suo nome. */
export function nomeDaOggi(g: Giorno, adesso: number) {
  const oggi = oggiRoma(new Date(adesso));
  if (g.iso === oggi.iso) return "oggi";
  if (g.iso === aggiungi(oggi, 1).iso) return "domani";
  return nomeGiornoLungo(g);
}

/**
 * Il programma dell'insegna in prima schermata: gli spettacoli non ancora iniziati di oggi e,
 * se sono pochi, quelli dei giorni dopo, fino a "quanti" righe.
 */
export function insegna(adesso: number, quanti = 4): Blocco[] {
  const blocchi: Blocco[] = [];
  let righe = 0;
  for (const g of programma(oggiRoma(new Date(adesso)), 7)) {
    const spettacoli = g.spettacoli.filter((s) => s.inizio > adesso).slice(0, quanti - righe);
    if (!spettacoli.length) continue;
    blocchi.push({ giorno: g.giorno, nome: nomeDaOggi(g.giorno, adesso), nota: g.nota, spettacoli });
    righe += spettacoli.length;
    if (righe >= quanti) break;
  }
  return blocchi;
}

/** Il titolo dell'insegna: "Stasera" se il prossimo spettacolo è oggi dalle 18 in poi. */
export function titoloInsegna(b: Blocco) {
  if (b.nome !== "oggi") return b.nome[0].toUpperCase() + b.nome.slice(1);
  return Number(b.spettacoli[0].ora.slice(0, 2)) >= 18 ? "Stasera" : "Oggi";
}

/** I film in cartellone nei prossimi 14 giorni, dal più vicino, con i loro spettacoli. */
export function cartellone(adesso: number) {
  const m = new Map<string, Proiezione[]>();
  for (const s of programma(oggiRoma(new Date(adesso))).flatMap((g) => g.spettacoli)) {
    if (s.inizio <= adesso) continue;
    m.set(s.film, [...(m.get(s.film) ?? []), s]);
  }
  return [...m.entries()].map(([film, spettacoli]) => ({ film, spettacoli }));
}

