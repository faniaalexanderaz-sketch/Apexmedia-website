"use client";
/* I timbri si disegnano su canvas: lo stesso disegno serve alla scena 3D (shader dell'inchiostro) e alle pagine HTML. */
import type { Forma, Mezzo, Viaggio } from "@data/viaggi";
import { seme } from "./codice";

export const INCHIOSTRI = { blu: "#2B4C9B", rosso: "#8E2B2B", verde: "#2F5D46" } as const;

/* altezza / larghezza del riquadro di ogni forma */
export const PROPORZIONE: Record<Forma, number> = { tondo: 1, rettangolo: 0.62, ottagono: 0.92, ovale: 0.68, esagono: 0.88 };

type Ctx = CanvasRenderingContext2D;

function testo(c: Ctx, s: string, x: number, y: number, px: number, font: string, maxW?: number, peso = 700, spazio = 0.06) {
  c.font = `${peso} ${px}px ${font}`;
  const larghezze = [...s].map((ch) => c.measureText(ch).width + px * spazio);
  let tot = larghezze.reduce((a, b) => a + b, 0) - px * spazio;
  let scala = 1;
  if (maxW && tot > maxW) {
    scala = maxW / tot;
    tot = maxW;
  }
  c.save();
  c.translate(x - tot / 2, y);
  c.scale(scala, 1);
  let cx = 0;
  c.textAlign = "left";
  c.textBaseline = "middle";
  [...s].forEach((ch, i) => {
    c.fillText(ch, cx, 0);
    cx += larghezze[i];
  });
  c.restore();
}

function testoSuArco(c: Ctx, s: string, cx: number, cy: number, r: number, px: number, font: string, sopra: boolean) {
  c.font = `700 ${px}px ${font}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const passo = [...s].map((ch) => (c.measureText(ch).width + px * 0.16) / r);
  const tot = passo.reduce((a, b) => a + b, 0);
  let a = -tot / 2;
  [...s].forEach((ch, i) => {
    const m = a + passo[i] / 2;
    c.save();
    if (sopra) {
      c.translate(cx + Math.sin(m) * r, cy - Math.cos(m) * r);
      c.rotate(m);
    } else {
      c.translate(cx + Math.sin(m) * r, cy + Math.cos(m) * r);
      c.rotate(-m);
    }
    c.fillText(ch, 0, 0);
    c.restore();
    a += passo[i];
  });
}

function poligono(c: Ctx, cx: number, cy: number, rx: number, ry: number, lati: number, giro: number) {
  c.beginPath();
  for (let i = 0; i < lati; i++) {
    const a = giro + (i / lati) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
}

/* Segni del mezzo di trasporto, disegnati a mano: aereo, nave, auto, pullman. u = unità. */
function mezzo(c: Ctx, m: Mezzo, x: number, y: number, u: number) {
  c.save();
  c.translate(x, y);
  c.lineWidth = u * 0.14;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.beginPath();
  if (m === "aereo") {
    c.moveTo(-u, 0.08 * u); c.lineTo(0.85 * u, -0.05 * u); c.quadraticCurveTo(1.05 * u, 0, 0.85 * u, 0.12 * u); c.lineTo(-u, 0.08 * u);
    c.moveTo(0.1 * u, 0.02 * u); c.lineTo(-0.35 * u, -0.75 * u); c.lineTo(-0.12 * u, -0.75 * u); c.lineTo(0.5 * u, 0);
    c.moveTo(0.05 * u, 0.1 * u); c.lineTo(-0.3 * u, 0.7 * u); c.lineTo(-0.1 * u, 0.7 * u); c.lineTo(0.45 * u, 0.1 * u);
    c.moveTo(-0.95 * u, 0.05 * u); c.lineTo(-1.15 * u, -0.35 * u); c.lineTo(-0.98 * u, -0.35 * u); c.lineTo(-0.7 * u, 0.04 * u);
    c.fill();
  } else if (m === "nave") {
    c.moveTo(-u, 0.05 * u); c.lineTo(u, 0.05 * u); c.lineTo(0.72 * u, 0.5 * u); c.lineTo(-0.8 * u, 0.5 * u); c.closePath(); c.fill();
    c.fillRect(-0.55 * u, -0.3 * u, 1.0 * u, 0.28 * u);
    c.fillRect(-0.12 * u, -0.72 * u, 0.26 * u, 0.42 * u);
    c.beginPath(); c.moveTo(-1.1 * u, 0.78 * u); c.quadraticCurveTo(-0.8 * u, 0.62 * u, -0.5 * u, 0.78 * u); c.quadraticCurveTo(-0.2 * u, 0.94 * u, 0.1 * u, 0.78 * u); c.quadraticCurveTo(0.4 * u, 0.62 * u, 0.7 * u, 0.78 * u); c.quadraticCurveTo(0.9 * u, 0.88 * u, 1.1 * u, 0.78 * u); c.stroke();
  } else {
    const lungo = m === "pullman";
    const w = lungo ? 1.15 * u : 0.95 * u;
    if (lungo) {
      c.rect(-w, -0.55 * u, w * 2, 0.9 * u);
    } else {
      c.moveTo(-w, 0.35 * u); c.lineTo(-w, -0.02 * u); c.lineTo(-0.55 * u, -0.1 * u); c.lineTo(-0.3 * u, -0.55 * u); c.lineTo(0.4 * u, -0.55 * u); c.lineTo(0.7 * u, -0.08 * u); c.lineTo(w, 0.02 * u); c.lineTo(w, 0.35 * u); c.closePath();
    }
    c.stroke();
    if (lungo) for (let i = 0; i < 4; i++) c.fillRect(-w + 0.18 * u + i * 0.52 * u, -0.38 * u, 0.36 * u, 0.3 * u);
    for (const rx of [-w * 0.55, w * 0.55]) {
      c.beginPath(); c.arc(rx, 0.38 * u, 0.2 * u, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
}

/* Disegna il timbro in bianco su trasparente. `lato` = larghezza in pixel. */
export function disegnaTimbro(v: Viaggio, lato: number, font: string): HTMLCanvasElement {
  const t = v.timbro;
  const w = lato;
  const h = Math.round(lato * PROPORZIONE[t.forma]);
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  const cx = w / 2;
  const cy = h / 2;
  const s = w; // unità di misura
  const grosso = s * 0.022;
  const fino = s * 0.008;

  if (t.forma === "tondo") {
    c.lineWidth = grosso; c.beginPath(); c.arc(cx, cy, s * 0.475, 0, Math.PI * 2); c.stroke();
    c.lineWidth = fino; c.beginPath(); c.arc(cx, cy, s * 0.435, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(cx, cy, s * 0.29, 0, Math.PI * 2); c.stroke();
    testoSuArco(c, t.paese, cx, cy, s * 0.362, s * 0.082, font, true);
    testoSuArco(c, v.codice, cx, cy, s * 0.362, s * 0.066, font, false);
    for (const a of [0, Math.PI]) { c.beginPath(); c.arc(cx + Math.cos(a) * s * 0.362, cy + Math.sin(a) * s * 0.362, s * 0.014, 0, Math.PI * 2); c.fill(); }
    mezzo(c, t.mezzo, cx, cy - s * 0.165, s * 0.058);
    testo(c, t.citta, cx, cy - s * 0.02, s * 0.118, font, s * 0.5);
    c.fillRect(cx - s * 0.19, cy + s * 0.062, s * 0.38, fino);
    testo(c, t.data, cx, cy + s * 0.135, s * 0.074, font, s * 0.44);
  } else if (t.forma === "rettangolo") {
    c.lineWidth = grosso; c.strokeRect(grosso, grosso, w - grosso * 2, h - grosso * 2);
    c.lineWidth = fino; c.strokeRect(s * 0.045, s * 0.045, w - s * 0.09, h - s * 0.09);
    testo(c, t.paese, s * 0.3, s * 0.125, s * 0.07, font, s * 0.44);
    mezzo(c, t.mezzo, w - s * 0.16, s * 0.125, s * 0.056);
    c.fillRect(s * 0.08, s * 0.19, w - s * 0.16, fino);
    testo(c, t.citta, cx, h * 0.53, s * 0.142, font, w - s * 0.18);
    c.fillRect(s * 0.08, h - s * 0.185, w - s * 0.16, fino);
    testo(c, t.data, s * 0.27, h - s * 0.115, s * 0.068, font, s * 0.36);
    testo(c, v.codice, w - s * 0.27, h - s * 0.115, s * 0.058, font, s * 0.36);
  } else if (t.forma === "ovale") {
    c.lineWidth = grosso; c.beginPath(); c.ellipse(cx, cy, w / 2 - grosso, h / 2 - grosso, 0, 0, Math.PI * 2); c.stroke();
    c.lineWidth = fino; c.beginPath(); c.ellipse(cx, cy, w / 2 - s * 0.05, h / 2 - s * 0.05, 0, 0, Math.PI * 2); c.stroke();
    testo(c, t.paese, cx, cy - h * 0.29, s * 0.064, font, s * 0.42);
    mezzo(c, t.mezzo, cx - s * 0.33, cy, s * 0.052);
    mezzo(c, t.mezzo, cx + s * 0.33, cy, s * 0.052);
    testo(c, t.citta, cx, cy - h * 0.045, s * 0.128, font, s * 0.46);
    c.fillRect(cx - s * 0.2, cy + h * 0.105, s * 0.4, fino);
    testo(c, t.data, cx, cy + h * 0.2, s * 0.066, font, s * 0.42);
    testo(c, v.codice, cx, cy + h * 0.33, s * 0.05, font, s * 0.3);
  } else {
    const lati = t.forma === "ottagono" ? 8 : 6;
    const giro = t.forma === "ottagono" ? Math.PI / 8 : 0;
    const allarga = t.forma === "ottagono" ? 1 / Math.cos(Math.PI / 8) : 1;
    c.lineWidth = grosso; poligono(c, cx, cy, (w / 2 - grosso) * allarga, (h / 2 - grosso) * allarga, lati, giro); c.stroke();
    c.lineWidth = fino; poligono(c, cx, cy, (w / 2 - s * 0.05) * allarga, (h / 2 - s * 0.05) * allarga, lati, giro); c.stroke();
    const stretto = t.forma === "esagono" ? 0.5 : 0.62;
    testo(c, t.paese, cx, cy - h * 0.3, s * 0.07, font, s * stretto * 0.8);
    mezzo(c, t.mezzo, cx, cy - h * 0.165, s * 0.052);
    testo(c, t.citta, cx, cy + h * 0.005, s * 0.132, font, s * (t.forma === "esagono" ? 0.72 : 0.74));
    c.fillRect(cx - s * 0.24, cy + h * 0.115, s * 0.48, fino);
    testo(c, t.data, cx, cy + h * 0.205, s * 0.07, font, s * stretto);
    testo(c, v.codice, cx, cy + h * 0.33, s * 0.052, font, s * stretto * 0.7);
  }
  return cv;
}

/* Rumore a valori, ripetibile. */
function creaRumore(chiave: string) {
  const r = seme(chiave);
  const N = 64;
  const g = new Float32Array(N * N);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const liscio = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = liscio(x - xi), fy = liscio(y - yi);
    const a = g[(yi & 63) * N + (xi & 63)], b = g[(yi & 63) * N + ((xi + 1) & 63)];
    const c2 = g[((yi + 1) & 63) * N + (xi & 63)], d = g[((yi + 1) & 63) * N + ((xi + 1) & 63)];
    return a + (b - a) * fx + (c2 - a) * fy + (a - b - c2 + d) * fx * fy;
  };
}

export type TimbroPronto = {
  w: number;
  h: number;
  /* RGBA: R = disegno pulito, G = inchiostro asciutto (con le mancanze del tampone), A = 255 */
  dati: Uint8ClampedArray;
  /* immagine colorata e asciutta, per le pagine HTML */
  url: string;
};

const pronti = new Map<string, TimbroPronto>();

export function preparaTimbro(v: Viaggio, font: string, lato = 420): TimbroPronto {
  const chiave = `${v.slug}|${lato}`;
  const gia = pronti.get(chiave);
  if (gia) return gia;
  const cv = disegnaTimbro(v, lato, font);
  const c = cv.getContext("2d")!;
  const img = c.getImageData(0, 0, cv.width, cv.height);
  const n = creaRumore(v.slug);
  const r = seme(v.slug + "p");
  const dati = new Uint8ClampedArray(img.data.length);
  const col = INCHIOSTRI[v.timbro.inchiostro];
  const [cr, cg, cb] = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
  // il tampone preme di più da un lato: la copertura cala verso l'angolo opposto
  const ang = r() * Math.PI * 2;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let y = 0; y < cv.height; y++) {
    for (let x = 0; x < cv.width; x++) {
      const i = (y * cv.width + x) * 4;
      const a = img.data[i + 3] / 255;
      const grande = n(x / 46, y / 46);
      const fine = n(x / 5.5 + 31, y / 5.5 + 7);
      const fibra = n(x / 2.1 + 90, y / 2.1 + 40);
      const lato2 = 0.5 + 0.5 * (((x / cv.width - 0.5) * dx + (y / cv.height - 0.5) * dy) * 1.5);
      let cop = 0.5 + grande * 0.55 + fine * 0.32 - (1 - lato2) * 0.34;
      cop = Math.max(0, Math.min(1, (cop - 0.3) * 2.3));
      if (fibra > 0.83) cop *= 0.35;
      const asciutto = a * (0.3 + 0.7 * cop);
      dati[i] = a * 255;
      dati[i + 1] = asciutto * 255;
      dati[i + 3] = 255;
      img.data[i] = cr;
      img.data[i + 1] = cg;
      img.data[i + 2] = cb;
      img.data[i + 3] = asciutto * 0.9 * 255;
    }
  }
  c.putImageData(img, 0, 0);
  const p = { w: cv.width, h: cv.height, dati, url: cv.toDataURL("image/png") };
  pronti.set(chiave, p);
  return p;
}
