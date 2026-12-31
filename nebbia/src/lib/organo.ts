// Geometria dell'organo: tre gradini ad arco visti dal posto del profumiere.
// Il centro dell'arco è più lontano (più in alto e più piccolo), le estremità più vicine.
import { MATERIE, type Gradino, type Materia } from "@data/materie";

export type Posto = { m: Materia; x: number; y: number; h: number; z: number };
export type Ripiano = { g: Gradino; d: string; punti: Posto[] };

const GRADINI: { g: Gradino; base: number; scala: number; largo: number }[] = [
  { g: "fondo", base: 0.4, scala: 0.72, largo: 0.8 },
  { g: "cuore", base: 0.7, scala: 0.85, largo: 0.9 },
  { g: "testa", base: 1, scala: 1, largo: 1 },
];

/** w, h: misure del riquadro dell'organo. hb: altezza di una boccetta in primo piano. */
export function disponi(w: number, h: number, hb: number): Ripiano[] {
  const cx = w / 2;
  const rx = w * 0.46;
  const top = hb * 0.95;
  const giu = h - hb * 0.16;
  const tmax = (62 * Math.PI) / 180;
  return GRADINI.map(({ g, base, scala, largo }) => {
    const elenco = MATERIE.filter((m) => m.gradino === g);
    const n = elenco.length;
    const y0 = top + (giu - top) * base;
    const sale = (giu - top) * 0.2 * largo;
    const punti = elenco.map((m, i) => {
      const t = -tmax + (i * 2 * tmax) / (n - 1);
      const depth = Math.cos(t);
      return {
        m,
        x: cx + rx * largo * Math.sin(t),
        y: y0 - sale * depth,
        h: hb * scala * (1 - 0.2 * depth),
        z: Math.round((1 - depth) * 10),
      };
    });
    // il ripiano: una curva che passa sotto le boccette e sborda un poco
    const ext = (t: number) => ({ x: cx + rx * largo * 1.04 * Math.sin(t), y: y0 - sale * Math.cos(t) });
    const pts = [];
    for (let k = 0; k <= 24; k++) pts.push(ext(-tmax * 1.08 + (k * 2 * tmax * 1.08) / 24));
    const d = pts.map((p, k) => `${k ? "L" : "M"}${p.x.toFixed(1)} ${(p.y + 2).toFixed(1)}`).join(" ");
    return { g, d, punti };
  });
}

// ---------- telefono ----------
// Su uno schermo stretto l'organo si vede tutto, senza scorrere di lato: ogni gradino diventa
// due file sfalsate da otto boccette (una dietro, una davanti), come sugli organi veri a più piani.
// Così ogni boccetta ha il suo spazio per il dito e le note vicine non si coprono.
export const STRETTO = { w: 366, fascia: 178, testa: 34, passo: 50, hb: 70 };

export function disponiStretto(): { w: number; h: number; ripiani: Ripiano[] } {
  const { w, fascia, testa, passo, hb } = STRETTO;
  const ordine: Gradino[] = ["fondo", "cuore", "testa"]; // dietro in alto, davanti in basso
  const p = w / 8.5;
  const curva = 7; // il centro della fila è più lontano: sale di poco e rimpicciolisce
  const ripiani = ordine.map((g, b) => {
    const elenco = MATERIE.filter((m) => m.gradino === g);
    const yDietro = b * fascia + testa + hb * 0.94;
    const yDavanti = yDietro + passo;
    const punti = elenco.map((m, i) => {
      const dietro = i % 2 === 1;
      const k = Math.floor(i / 2);
      const x = dietro ? p * (k + 1) : p * (k + 0.5);
      const depth = Math.cos(((x / w - 0.5) * Math.PI) / 1.15);
      return {
        m,
        x,
        y: (dietro ? yDietro : yDavanti) - curva * depth,
        h: hb * (dietro ? 0.9 : 1) * (1 - 0.06 * depth),
        z: dietro ? 1 : 2,
      };
    });
    const arco = (y0: number, x0: number, x1: number) => {
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const x = x0 + ((x1 - x0) * k) / 16;
        pts.push(`${k ? "L" : "M"}${x.toFixed(1)} ${(y0 + 1.5 - curva * Math.cos(((x / w - 0.5) * Math.PI) / 1.15)).toFixed(1)}`);
      }
      return pts.join(" ");
    };
    const d = `${arco(yDietro, p * 0.55, w - 2)} ${arco(yDavanti, 2, w - p * 0.55)}`;
    return { g, d, punti };
  });
  return { w, h: fascia * 3, ripiani };
}
