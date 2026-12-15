import { seme } from "@/lib/pizzaiolo";

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(chiave: string) {
  return seme(hashStr(chiave));
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Cerchio "fatto a mano": raggio che oscilla un po', chiuso con curve morbide (Catmull-Rom). */
export function cerchioMorbido(raggio: number, chiave: string, punti = 14, oscillazione = 0.05, cx = 0, cy = 0): string {
  const rand = rng(chiave);
  const pts: [number, number][] = [];
  for (let i = 0; i < punti; i++) {
    const a = (i / punti) * Math.PI * 2;
    const r = raggio * (1 + (rand() * 2 - 1) * oscillazione);
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return chiusa(pts);
}

/** Curva chiusa e morbida che passa per i punti. */
export function chiusa(pts: [number, number][]): string {
  const n = pts.length;
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r1(c1x)},${r1(c1y)} ${r1(c2x)},${r1(c2y)} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return d + "Z";
}

export interface Posto {
  x: number;
  y: number;
  rot: number;
  scala: number;
  variante: number;
}

/**
 * Dove cadono i pezzi di un ingrediente: sparsi in modo naturale (spirale con scarti),
 * mai in griglia, e sempre negli stessi punti per lo stesso ingrediente.
 * Non dipende dagli altri ingredienti: aggiungerne uno non sposta gli altri.
 */
export function posti(id: string, pezzi: number, raggio: number): Posto[] {
  const rand = rng(`posti:${id}`);
  if (pezzi === 1) {
    return [{ x: (rand() - 0.5) * 30, y: (rand() - 0.5) * 30, rot: rand() * 360, scala: 1, variante: 0 }];
  }
  const out: Posto[] = [];
  const inizio = rand() * Math.PI * 2;
  for (let k = 0; k < pezzi; k++) {
    const a = inizio + k * 2.39996 + (rand() - 0.5) * 0.6;
    const r = raggio * Math.sqrt((k + 0.55) / pezzi) * (0.82 + rand() * 0.18);
    out.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      rot: rand() * 360,
      scala: 0.82 + rand() * 0.32,
      variante: Math.floor(rand() * 3),
    });
  }
  return out;
}
