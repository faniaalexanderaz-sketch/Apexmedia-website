import { SETTIMANA, ECCEZIONI, type Spettacolo } from "../../data/programma.ts";
import { aggiungi, istante, oggiRoma, type Giorno } from "./tempo.ts";

export type Proiezione = Spettacolo & { id: string; giorno: Giorno; inizio: number; matinee?: boolean };
export type Giornata = { giorno: Giorno; nota?: string; spettacoli: Proiezione[] };

// Numero di settimana stabile (dal lunedì) per alternare i titoli.
function settimana(g: Giorno) {
  const giorni = Math.floor(Date.UTC(g.y, g.m - 1, g.d) / 86400000) - 4; // 1/1/1970 era giovedì
  return Math.floor((giorni + 3) / 7);
}

export function giornata(g: Giorno): Giornata {
  const chiave = `${String(g.m).padStart(2, "0")}-${String(g.d).padStart(2, "0")}`;
  const ecc = ECCEZIONI[chiave];
  const lista = ecc ? ecc.spettacoli : SETTIMANA[g.dow](settimana(g));
  return {
    giorno: g,
    nota: ecc?.nota,
    spettacoli: lista.map((s) => ({ ...s, giorno: g, id: `${g.iso}_${s.ora.replace(":", "")}`, inizio: istante(g, s.ora) })),
  };
}

export function programma(da: Giorno = oggiRoma(), giorni = 14): Giornata[] {
  return Array.from({ length: giorni }, (_, i) => giornata(aggiungi(da, i)));
}

/** Prossimo spettacolo a partire da "adesso" (anche se è domani). */
export function prossimo(adesso = Date.now(), lista = programma(oggiRoma(new Date(adesso)), 3)): Proiezione {
  const tutti = lista.flatMap((g) => g.spettacoli);
  return tutti.find((s) => s.inizio > adesso) ?? tutti[tutti.length - 1];
}

export function proiezioneDa(id: string): Proiezione | undefined {
  const [iso] = id.split("_");
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return giornata({ ...aggiungi({ iso, dow: 0, d, m, y }, 0) }).spettacoli.find((s) => s.id === id);
}
