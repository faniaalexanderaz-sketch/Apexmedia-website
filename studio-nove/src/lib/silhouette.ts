// Geometria della silhouette di "Trova il tuo colore": un profilo a linea (niente volto realistico)
// e una chioma fatta di ciocche, ognuna un nastro che si assottiglia con il suo gradiente.

export type Punto = [number, number];
export type Ciocca = { d: string; da: Punto; a: Punto; o1: number; o2: number; forte: boolean };


function bezier(p0: Punto, p1: Punto, p2: Punto, p3: Punto, t: number): Punto {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

// pseudo-casuale stabile
const rnd = (i: number) => {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const f = (n: number) => n.toFixed(1);
// arrotondo: server e browser devono scrivere gli stessi numeri (niente errori di idratazione)
const tondo = (p: Punto): Punto => [+p[0].toFixed(1), +p[1].toFixed(1)];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// L'attaccatura: dalla cima della testa, lungo la fronte, fino sopra l'orecchio.
const ATTACCATURA: Punto[] = [
  [168, 92],
  [214, 80],
  [258, 92],
  [290, 112],
  [276, 152],
  [256, 184],
  [242, 206],
];

function suAttaccatura(t: number): Punto {
  const x = t * (ATTACCATURA.length - 1);
  const i = Math.min(Math.floor(x), ATTACCATURA.length - 2);
  const u = x - i;
  return [lerp(ATTACCATURA[i][0], ATTACCATURA[i + 1][0], u), lerp(ATTACCATURA[i][1], ATTACCATURA[i + 1][1], u)];
}

function curva(i: number, n: number, fine = false) {
  const t = (i + (fine ? rnd(i) * 0.8 : 0)) / (n - (fine ? 0.2 : 1)); // 0 = cima della testa, 1 = sopra l'orecchio
  const tt = Math.min(1, t);
  const j = (k: number) => (rnd(i * 5 + k + (fine ? 90 : 0)) - 0.5);
  const p0 = suAttaccatura(tt);
  // all'indietro sopra il cranio (le ciocche alte fanno l'arco più largo), poi giù dietro il collo
  const p1: Punto = [lerp(112, 196, tt) + j(1) * 10, lerp(96, 214, tt) + j(2) * 10];
  const p2: Punto = [lerp(90, 188, tt) + j(3) * 12, lerp(300, 330, tt) + j(4) * 16];
  const p3: Punto = [lerp(100, 206, tt) + j(5) * 20, 500 + j(6) * 34];
  return { p0, p1, p2, p3, t: tt };
}

/** La massa sotto le ciocche: copre il cranio e la caduta, così tra un nastro e l'altro non resta vuoto. */
export const MASSA =
  "M214 80 C246 78 272 92 290 112 C284 140 262 176 242 206 C230 236 214 266 206 300 C204 370 208 440 212 500 L104 506 C96 440 92 370 94 300 C92 240 96 170 120 124 C140 96 170 84 200 84 Z";

/** Le ciocche, dalla nuca (sotto) all'attaccatura (sopra). */
export function ciocche(n = 16): Ciocca[] {
  const out: Ciocca[] = [];
  for (let i = 0; i < n; i++) {
    const { p0, p1, p2, p3 } = curva(i, n);
    const largo = 38 - (i % 3) * 4;
    const sx: Punto[] = [];
    const dx: Punto[] = [];
    const passi = 22;
    for (let k = 0; k <= passi; k++) {
      const u = k / passi;
      const p = bezier(p0, p1, p2, p3, u);
      const q = bezier(p0, p1, p2, p3, Math.min(1, u + 0.01));
      const pr = bezier(p0, p1, p2, p3, Math.max(0, u - 0.01));
      const tx = q[0] - pr[0];
      const ty = q[1] - pr[1];
      const l = Math.hypot(tx, ty) || 1;
      // largo alla radice, si assottiglia sulle punte, leggero gonfiore a metà
      const w = ((largo * (1 - 0.86 * u) + Math.sin(u * Math.PI) * 8) * Math.min(1, u * 4)) / 2;
      sx.push([p[0] - (ty / l) * w, p[1] + (tx / l) * w]);
      dx.push([p[0] + (ty / l) * w, p[1] - (tx / l) * w]);
    }
    const punta = bezier(p0, p1, p2, p3, 1);
    const d =
      `M${f(sx[0][0])} ${f(sx[0][1])}` +
      sx.slice(1).map((p) => ` L${f(p[0])} ${f(p[1])}`).join("") +
      ` Q${f(punta[0] + 1)} ${f(punta[1] + 4)} ${f(dx[dx.length - 1][0])} ${f(dx[dx.length - 1][1])}` +
      dx
        .slice(0, -1)
        .reverse()
        .map((p) => ` L${f(p[0])} ${f(p[1])}`)
        .join("") +
      " Z";
    out.push({ d, da: tondo(p0), a: tondo(p3), o1: +(0.28 + rnd(i + 31) * 0.12).toFixed(3), o2: +(0.55 + rnd(i + 37) * 0.12).toFixed(3), forte: i % 2 === 1 });
  }
  return out;
}

/** Fili sottili: texture (sempre) e babylights (quando servono). */
export function fili(n = 40): { d: string; da: Punto; a: Punto }[] {
  return Array.from({ length: n }, (_, i) => {
    const { p0, p1, p2, p3 } = curva(i, n, true);
    const s = bezier(p0, p1, p2, p3, 0.02);
    const e = bezier(p0, p1, p2, p3, 0.97);
    return {
      d: `M${f(s[0])} ${f(s[1])} C${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])} ${f(e[0])} ${f(e[1])}`,
      da: tondo(s),
      a: tondo(e),
    };
  });
}

/** Profilo a linea: fronte, naso, labbra, mento, collo, spalle. */
export const PROFILO =
  "M290 108 C309 130 318 158 317 184 C318 197 330 212 341 226 C337 232 331 234 325 236 C329 240 331 244 329 248 C326 251 323 253 324 256 C329 259 330 263 327 267 C326 277 325 285 317 292 C309 300 300 302 292 306 C290 332 292 362 298 400";
export const SPALLE = "M298 400 C336 418 372 440 404 478 M150 452 C176 428 206 412 236 404";
/** Area del viso e del collo, piena del colore del fondo: copre le ciocche che passano davanti. */
export const VISO =
  "M290 108 C309 130 318 158 317 184 C318 197 330 212 341 226 C337 232 331 234 325 236 C329 240 331 244 329 248 C326 251 323 253 324 256 C329 259 330 263 327 267 C326 277 325 285 317 292 C309 300 300 302 292 306 C290 332 292 362 298 400 L236 404 C226 380 222 352 222 326 C230 300 236 266 238 236 C246 196 262 150 290 108 Z";
export const ORECCHIO = "M238 206 C256 200 264 224 252 242 C246 250 238 248 236 240";

export function mescola(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((x, i) => Math.round(x + (pb[i] - x) * t).toString(16).padStart(2, "0")).join("");
}
