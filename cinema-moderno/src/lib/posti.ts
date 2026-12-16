// Pianta della sala: 12 file (A vicino allo schermo, L in fondo) × 15 posti.
// Corridoio centrale tra il 7 e l'8. In fila L i posti 1, 2, 14, 15 sono spazi per carrozzina.
export const FILE = "ABCDEFGHIJKL".split("");
export const PER_FILA = 15;
export const CORRIDOIO_DOPO = 7;
export const MAX_POSTI = 8;

export type Posto = { id: string; fila: string; r: number; n: number; carrozzina: boolean };

export const POSTI: Posto[] = FILE.flatMap((fila, r) =>
  Array.from({ length: PER_FILA }, (_, i) => {
    const n = i + 1;
    return { id: `${fila}${n}`, fila, r, n, carrozzina: fila === "L" && (n <= 2 || n >= 14) };
  }),
);

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Quanto è piena una proiezione (stabile): tra 25% e 80%, di più la sera e nel weekend. */
export function riempimento(idProiezione: string) {
  const base = (hash(idProiezione) % 1000) / 1000;
  const sera = /_2[01]/.test(idProiezione) ? 0.15 : 0;
  return Math.min(0.8, 0.25 + base * 0.4 + sera);
}

/** Posti occupati stabili per proiezione: chi riapre la pagina vede la stessa sala. */
export function occupati(idProiezione: string): Set<string> {
  const quota = riempimento(idProiezione);
  const set = new Set<string>();
  for (const p of POSTI) {
    if (p.carrozzina) continue;
    // le file centrali si riempiono prima
    const centro = 1 - Math.abs(p.r - 5.5) / 6 - Math.abs(p.n - 8) / 20;
    const v = (hash(idProiezione + p.id) % 1000) / 1000;
    if (v < quota * (0.55 + centro * 0.75)) set.add(p.id);
  }
  return set;
}

/** Inquadratura dello schermo dal posto: rotazione, scala e quante teste ci sono davanti. */
export function vista(p: Pick<Posto, "r" | "n">) {
  const distanza = 4.2 + p.r * 0.95; // metri dallo schermo
  const laterale = (p.n - 8) * 0.55 + (p.n > CORRIDOIO_DOPO ? 0.55 : 0) - 0.28; // metri dal centro
  const angolo = (Math.atan2(laterale, distanza) * 180) / Math.PI;
  const scala = Math.min(1.25, 7.5 / distanza);
  return { distanza, laterale, ruota: -angolo * 1.1, scala, davanti: p.r, sposta: -laterale * 6 };
}
