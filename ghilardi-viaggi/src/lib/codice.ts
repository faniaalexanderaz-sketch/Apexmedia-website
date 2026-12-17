/* Codici delle pratiche: GV-P (preventivo), GV-A (appuntamento), GV-N (contributo lista nozze). */

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // senza O, 0, I, 1

export function codice(tipo: "P" | "A" | "N", casuale: () => number = Math.random): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALFABETO[Math.floor(casuale() * ALFABETO.length) % ALFABETO.length];
  return `GV-${tipo}-${s}`;
}

/* Numero casuale ripetibile a partire da una stringa: serve per agende e trame sempre uguali. */
export function seme(testo: string): () => number {
  let h = 1779033703 ^ testo.length;
  for (let i = 0; i < testo.length; i++) {
    h = Math.imul(h ^ testo.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
