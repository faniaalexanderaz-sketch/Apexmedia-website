// Funzioni pure: tutto dipende solo dai numeri che ricevono. Niente orologio, niente caso senza seme.

export const limita = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const mescola = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Generatore di numeri "a caso" ripetibile: stesso seme, stessa sequenza. */
export function caso(seme: number): () => number {
  let s = (seme >>> 0) + 0x6d2b79f5;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const expoFuori = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * limita(t, 0, 1)));
export const cuboDentro = (t: number): number => { const x = limita(t, 0, 1); return x * x * x; };
export const cuboFuori = (t: number): number => 1 - cuboDentro(1 - t);
export const quartoFuori = (t: number): number => 1 - Math.pow(1 - limita(t, 0, 1), 4);

/** Arriva, supera un po' il punto e torna indietro. */
export function rimbalzoMorbido(t: number, forza = 1.70158): number {
  const x = limita(t, 0, 1) - 1;
  return 1 + (forza + 1) * x * x * x + forza * x * x;
}

/** Cade e rimbalza a terra due volte. */
export function rimbalzoTerra(t: number): number {
  let x = limita(t, 0, 1);
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) { x -= 1.5 / d; return n * x * x + 0.75; }
  if (x < 2.5 / d) { x -= 2.25 / d; return n * x * x + 0.9375; }
  x -= 2.625 / d;
  return n * x * x + 0.984375;
}
