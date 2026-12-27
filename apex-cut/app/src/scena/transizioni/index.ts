// Elenco delle transizioni: si riempie da solo con i file di questa cartella.
import { RIPOSO, type StatoTransizione, type Transizione } from "./tipi";

const moduli = import.meta.glob<{ default: Transizione }>(["./*.ts", "!./index.ts", "!./tipi.ts"], { eager: true });

export const TRANSIZIONI: ReadonlyArray<Transizione> = Object.keys(moduli).sort().map((k) => moduli[k]!.default);
const PER_ID = new Map(TRANSIZIONI.map((t) => [t.id, t]));

export const esisteTransizione = (id: string): boolean => PER_ID.has(id);

/** Stato completo della transizione al punto p. Fuori da (-1, 1) e' sempre il riposo. */
export function transizione(id: string, p: number, verso: 1 | -1): StatoTransizione {
  const t = PER_ID.get(id);
  if (!t || p <= -1 || p >= 1) return RIPOSO;
  const parte = t.calcola(p, verso);
  return { ...RIPOSO, ...parte, telo: { ...RIPOSO.telo, ...parte.telo }, filtro: { ...RIPOSO.filtro, ...parte.filtro } };
}

export { RIPOSO, type StatoTransizione, type Transizione };
