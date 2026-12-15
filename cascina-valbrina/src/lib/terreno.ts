// Il terreno della mappa, calcolato (non disegnato a mano): tre colline, linee di livello ogni 10 m,
// tratteggio inciso lungo la pendenza e otto parcelle che seguono davvero le quote.
// Gira sul server una volta sola: alla pagina arrivano solo i tracciati SVG.

import { PARCELLE, type Parcella } from "@data/parcelle";

export const W = 1000;
export const H = 700;

type Collina = { x: number; y: number; h: number; sx: number; sy: number; rot: number };

export const COLLINE: Record<Parcella["collina"], Collina & { nome: string }> = {
  valbrina: { nome: "Bricco Valbrina", x: 500, y: 360, h: 140, sx: 150, sy: 112, rot: 12 },
  cerreto: { nome: "Bric Cerreto", x: 815, y: 190, h: 128, sx: 98, sy: 80, rot: -25 },
  sanlorenzo: { nome: "San Lorenzo", x: 165, y: 455, h: 90, sx: 100, sy: 84, rot: 30 },
};

/** Quota in metri nel punto (x, y). */
export function quota(x: number, y: number) {
  let z = 214 - (y / H) * 16 + 4 * Math.sin(x / 61 + y / 97) + 3 * Math.cos(x / 43 - y / 71);
  for (const c of Object.values(COLLINE)) {
    const r = (c.rot * Math.PI) / 180;
    const dx = x - c.x;
    const dy = y - c.y;
    const u = dx * Math.cos(r) + dy * Math.sin(r);
    const v = -dx * Math.sin(r) + dy * Math.cos(r);
    z += c.h * Math.exp(-(u * u) / (2 * c.sx * c.sx) - (v * v) / (2 * c.sy * c.sy));
  }
  return z;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/* ---------- linee di livello (marching squares) ---------- */

type P = [number, number];

function isolinee(livello: number, passo = 6): P[][] {
  const nx = Math.ceil(W / passo) + 1;
  const ny = Math.ceil(H / passo) + 1;
  const z: number[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) z.push(quota(i * passo, j * passo));
  const Z = (i: number, j: number) => z[j * nx + i];
  const segmenti: [P, P][] = [];
  const interp = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): P => {
    const t = (livello - z1) / (z2 - z1);
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const x = i * passo;
      const y = j * passo;
      const a = Z(i, j), b = Z(i + 1, j), c = Z(i + 1, j + 1), d = Z(i, j + 1);
      const caso = (a > livello ? 8 : 0) | (b > livello ? 4 : 0) | (c > livello ? 2 : 0) | (d > livello ? 1 : 0);
      if (caso === 0 || caso === 15) continue;
      const top = () => interp(x, y, a, x + passo, y, b);
      const right = () => interp(x + passo, y, b, x + passo, y + passo, c);
      const bottom = () => interp(x, y + passo, d, x + passo, y + passo, c);
      const left = () => interp(x, y, a, x, y + passo, d);
      const add = (p: P, q: P) => segmenti.push([p, q]);
      switch (caso) {
        case 1: case 14: add(left(), bottom()); break;
        case 2: case 13: add(bottom(), right()); break;
        case 3: case 12: add(left(), right()); break;
        case 4: case 11: add(top(), right()); break;
        case 5: add(left(), top()); add(bottom(), right()); break;
        case 6: case 9: add(top(), bottom()); break;
        case 7: case 8: add(left(), top()); break;
        case 10: add(left(), bottom()); add(top(), right()); break;
      }
    }
  }
  // unisce i segmenti in polilinee
  const chiave = (p: P) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`;
  const mappa = new Map<string, number[]>();
  segmenti.forEach((s, k) => {
    for (const p of s) {
      const c = chiave(p);
      if (!mappa.has(c)) mappa.set(c, []);
      mappa.get(c)!.push(k);
    }
  });
  const usato = new Array(segmenti.length).fill(false);
  const linee: P[][] = [];
  for (let k = 0; k < segmenti.length; k++) {
    if (usato[k]) continue;
    usato[k] = true;
    const linea: P[] = [segmenti[k][0], segmenti[k][1]];
    for (const verso of [1, -1]) {
      for (;;) {
        const coda = verso === 1 ? linea[linea.length - 1] : linea[0];
        const prossimo = (mappa.get(chiave(coda)) ?? []).find((n) => !usato[n]);
        if (prossimo === undefined) break;
        usato[prossimo] = true;
        const [p, q] = segmenti[prossimo];
        const altro = chiave(p) === chiave(coda) ? q : p;
        if (verso === 1) linea.push(altro);
        else linea.unshift(altro);
      }
    }
    if (linea.length > 3) linee.push(linea);
  }
  return linee;
}

/** Polilinea → tracciato morbido (Catmull-Rom → Bézier). */
function morbido(pt: P[], chiuso = false) {
  if (pt.length < 3) return "";
  const p = pt.filter((_, i) => i % 2 === 0 || i === pt.length - 1);
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? (chiuso ? p[p.length - 2] : p[i]);
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? (chiuso ? p[1] : p2);
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + (chiuso ? "Z" : "");
}

/* ---------- parcelle ---------- */

function raggioAQuota(c: Collina, angolo: number, livello: number) {
  const a = (angolo * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  let r = 0;
  while (r < 600 && quota(c.x + dx * r, c.y + dy * r) > livello) r += 3;
  let lo = Math.max(0, r - 3);
  let hi = r;
  for (let k = 0; k < 12; k++) {
    const m = (lo + hi) / 2;
    if (quota(c.x + dx * m, c.y + dy * m) > livello) lo = m;
    else hi = m;
  }
  return [c.x + dx * hi, c.y + dy * hi] as P;
}

const PROFONDITA = 62;

export type FormaParcella = {
  id: string;
  numero: number;
  punti: P[];
  d: string;
  centro: P;
  box: { x: number; y: number; w: number; h: number };
  filari: string;
};

function areaCentro(pt: P[]) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < pt.length; i++) {
    const [x0, y0] = pt[i];
    const [x1, y1] = pt[(i + 1) % pt.length];
    const f = x0 * y1 - x1 * y0;
    a += f;
    cx += (x0 + x1) * f;
    cy += (y0 + y1) * f;
  }
  a /= 2;
  return [cx / (6 * a), cy / (6 * a)] as P;
}

/** Filari: linee parallele alle curve di livello (girapoggio), passo 5 px. */
function filari(c: Collina, p: Parcella, box: FormaParcella["box"]) {
  const medio = ((p.angoli[0] + p.angoli[1]) / 2) * (Math.PI / 180);
  const tx = -Math.sin(medio);
  const ty = Math.cos(medio);
  const nx = Math.cos(medio);
  const ny = Math.sin(medio);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const L = Math.hypot(box.w, box.h) / 2 + 4;
  let d = "";
  for (let s = -L; s <= L; s += 5) {
    const ox = cx + nx * s;
    const oy = cy + ny * s;
    d += `M${r1(ox - tx * L)} ${r1(oy - ty * L)}L${r1(ox + tx * L)} ${r1(oy + ty * L)}`;
  }
  return d;
}

function formaParcella(p: Parcella, numero: number): FormaParcella {
  const c = COLLINE[p.collina];
  const [alto, basso] = [p.quota[1], p.quota[0]];
  const esterno: P[] = [];
  const interno: P[] = [];
  const passi = 18;
  for (let k = 0; k <= passi; k++) {
    const a = p.angoli[0] + ((p.angoli[1] - p.angoli[0]) * k) / passi;
    const dentroP = raggioAQuota(c, a, Math.min(alto, quota(c.x, c.y) - 6));
    let fuori = raggioAQuota(c, a, basso);
    // la parcella non scende oltre PROFONDITA px dal bordo alto: niente lingue lungo le selle
    const dx = fuori[0] - dentroP[0];
    const dy = fuori[1] - dentroP[1];
    const l = Math.hypot(dx, dy);
    if (l > PROFONDITA) fuori = [dentroP[0] + (dx / l) * PROFONDITA, dentroP[1] + (dy / l) * PROFONDITA];
    esterno.push(fuori);
    interno.push(dentroP);
  }
  const punti = [...esterno, ...interno.reverse()];
  const xs = punti.map((q) => q[0]);
  const ys = punti.map((q) => q[1]);
  const box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  let d = `M${r1(punti[0][0])} ${r1(punti[0][1])}`;
  for (const q of punti.slice(1)) d += `L${r1(q[0])} ${r1(q[1])}`;
  return { id: p.id, numero, punti, d: d + "Z", centro: areaCentro(punti), box, filari: filari(c, p, box) };
}

/* ---------- tratteggio inciso ---------- */

function dentro(pt: P, poli: P[]) {
  let s = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i];
    const [xj, yj] = poli[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) s = !s;
  }
  return s;
}

/** Piccole righe lungo la pendenza, più lunghe dove la collina è più ripida (come nelle carte incise). */
function tratteggio(evita: P[][]) {
  let seme = 7;
  const caso = () => ((seme = (seme * 16807) % 2147483647) / 2147483647);
  let d = "";
  const passo = 8.5;
  for (let y = 8; y < H - 4; y += passo) {
    for (let x = 6 + ((y / passo) % 2) * (passo / 2); x < W - 4; x += passo) {
      const px = x + (caso() - 0.5) * 5;
      const py = y + (caso() - 0.5) * 5;
      const gx = (quota(px + 1, py) - quota(px - 1, py)) / 2;
      const gy = (quota(px, py + 1) - quota(px, py - 1)) / 2;
      const g = Math.hypot(gx, gy);
      if (g < 0.22) continue;
      if (evita.some((poli) => dentro([px, py], poli))) continue;
      const l = Math.min(7, 1.5 + g * 3.2);
      d += `M${r1(px)} ${r1(py)}l${r1((-gx / g) * l)} ${r1((-gy / g) * l)}`;
    }
  }
  return d;
}

/* ---------- tutto insieme ---------- */

export type Mappa = {
  livelli: { quota: number; d: string; maestra: boolean }[];
  tratteggio: string;
  parcelle: FormaParcella[];
  cime: { nome: string; x: number; y: number; quota: number }[];
  strada: string;
  rio: string;
  boschi: P[];
  cascina: P;
};

/** Solo le parcelle e i punti di riferimento: leggero, va nella pagina. */
export function calcolaParcelle() {
  return {
    parcelle: PARCELLE.map((p, i) => formaParcella(p, i + 1)),
    cime: Object.values(COLLINE).map((c) => ({ nome: c.nome, x: c.x, y: c.y, quota: Math.round(quota(c.x, c.y)) })),
    cascina: [728, 440] as P,
  };
}

export function calcolaMappa(): Mappa {
  const livelli: Mappa["livelli"] = [];
  for (let q = 220; q <= 350; q += 10) {
    const d = isolinee(q).map((l) => morbido(l, Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) < 8)).join("");
    if (d) livelli.push({ quota: q, d, maestra: q % 50 === 0 });
  }
  const parcelle = PARCELLE.map((p, i) => formaParcella(p, i + 1));
  const cime = Object.values(COLLINE).map((c) => ({ nome: c.nome, x: c.x, y: c.y, quota: Math.round(quota(c.x, c.y)) }));

  // strada bianca: sale dal fondovalle a sud, passa dalla cascina e prosegue verso il Bric Cerreto
  const strada = morbido([[130, 690], [260, 640], [380, 600], [470, 560], [560, 545], [650, 520], [700, 470], [705, 400], [690, 330], [720, 280], [760, 250]]);
  // rio dei Merli: scende nella valle tra le colline, verso sud-est
  const rio = morbido([[620, 0], [640, 60], [665, 120], [680, 170], [700, 230], [735, 300], [790, 360], [850, 430], [905, 520], [940, 610], [990, 700]]);

  // boschi: macchie di puntini nelle zone più fresche, fuori dalle vigne
  const poligoni = parcelle.map((p) => p.punti);
  const boschi: P[] = [];
  let seme = 3;
  const caso = () => ((seme = (seme * 48271) % 2147483647) / 2147483647);
  const macchie: [number, number, number][] = [[690, 80, 55], [905, 330, 60], [80, 300, 70], [360, 150, 48], [600, 640, 45]];
  for (const [mx, my, mr] of macchie) {
    for (let k = 0; k < mr * 1.4; k++) {
      const a = caso() * Math.PI * 2;
      const r = Math.sqrt(caso()) * mr;
      const pt: P = [mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.75];
      if (!poligoni.some((pp) => dentro(pt, pp))) boschi.push([r1(pt[0]), r1(pt[1])]);
    }
  }

  return { livelli, tratteggio: tratteggio(poligoni), parcelle, cime, strada, rio, boschi, cascina: [728, 440] };
}

/** Punti a caso dentro una parcella (per la trama a puntini). Deterministico. */
export function puntiDentro(poli: P[], n: number, seme0 = 1): P[] {
  let seme = seme0;
  const caso = () => ((seme = (seme * 16807) % 2147483647) / 2147483647);
  const xs = poli.map((p) => p[0]);
  const ys = poli.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const out: P[] = [];
  let tentativi = 0;
  while (out.length < n && tentativi < n * 60) {
    tentativi++;
    const p: P = [x0 + caso() * (x1 - x0), y0 + caso() * (y1 - y0)];
    if (dentro(p, poli)) out.push(p);
  }
  return out;
}
