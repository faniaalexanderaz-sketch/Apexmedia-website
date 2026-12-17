/* Trame generate nel codice: tela della copertina con l'impressione in oro, feltro del piano, bordo delle pagine.
   Nessun file da scaricare. */
import * as THREE from "three";
import { seme } from "@/lib/codice";

const liscio = (t: number) => t * t * (3 - 2 * t);

function rumore(chiave: string, N = 128) {
  const r = seme(chiave);
  const g = new Float32Array(N * N);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const m = N - 1;
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = liscio(x - xi), fy = liscio(y - yi);
    const a = g[(yi & m) * N + (xi & m)], b = g[(yi & m) * N + ((xi + 1) & m)];
    const c = g[((yi + 1) & m) * N + (xi & m)], d = g[((yi + 1) & m) * N + ((xi + 1) & m)];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

function tela(w: number, h: number) {
  return Object.assign(document.createElement("canvas"), { width: w, height: h });
}

function daCanvas(cv: HTMLCanvasElement, colore: boolean, ripeti = false) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = colore ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  if (ripeti) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* Normali a partire da un campo di altezze. */
function normali(alt: Float32Array, w: number, h: number, forza: number, ripeti: boolean) {
  const cv = tela(w, h);
  const c = cv.getContext("2d")!;
  const img = c.createImageData(w, h);
  const at = (x: number, y: number) => {
    if (ripeti) return alt[((y + h) % h) * w + ((x + w) % w)];
    return alt[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * forza;
      const dy = (at(x, y + 1) - at(x, y - 1)) * forza;
      const l = 1 / Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      img.data[i] = (-dx * l * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy * l * 0.5 + 0.5) * 255;
      img.data[i + 2] = (l * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  return cv;
}

function testoSpaziato(c: CanvasRenderingContext2D, s: string, x: number, y: number, spazio: number) {
  const larg = [...s].map((ch) => c.measureText(ch).width + spazio);
  const tot = larg.reduce((a, b) => a + b, 0) - spazio;
  let cx = x - tot / 2;
  c.textAlign = "left";
  [...s].forEach((ch, i) => {
    c.fillText(ch, cx, y);
    cx += larg[i];
  });
}

/* Disegno dell'impressione: nome, rosetta con rosa dei venti, luogo e anno. Bianco su nero. */
function disegnoCopertina(w: number, h: number, fontTitoli: string, fontDati: string) {
  const cv = tela(w, h);
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#fff";
  c.strokeStyle = "#fff";
  c.textBaseline = "middle";
  const u = (w / 100) * 0.86; // il disegno sta tra il dorso e l'elastico
  const mx = w * 0.44;
  c.font = `600 ${u * 9.4}px ${fontTitoli}`;
  testoSpaziato(c, "GHILARDI", mx, h * 0.165, u * 1.9);
  c.font = `500 ${u * 6.1}px ${fontTitoli}`;
  testoSpaziato(c, "VIAGGI", mx, h * 0.238, u * 3.2);
  c.fillRect(mx - u * 9, h * 0.285, u * 18, u * 0.28);

  // rosetta: ellissi ruotate, come una guilloche
  const cx = mx, cy = h * 0.52, R = u * 21;
  c.lineWidth = u * 0.2;
  for (let i = 0; i < 24; i++) {
    c.save();
    c.translate(cx, cy);
    c.rotate((i / 24) * Math.PI);
    c.beginPath();
    c.ellipse(0, 0, R, R * 0.42, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  c.lineWidth = u * 0.34;
  c.beginPath(); c.arc(cx, cy, R * 1.06, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#000";
  c.beginPath(); c.arc(cx, cy, R * 0.46, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff";
  c.lineWidth = u * 0.3;
  c.beginPath(); c.arc(cx, cy, R * 0.46, 0, Math.PI * 2); c.stroke();
  // rosa dei venti a otto punte
  for (let i = 0; i < 8; i++) {
    const lung = i % 2 ? R * 0.22 : R * 0.4;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const l = a + Math.PI / 2;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * lung, cy + Math.sin(a) * lung);
    c.lineTo(cx + Math.cos(l) * R * 0.06, cy + Math.sin(l) * R * 0.06);
    c.lineTo(cx - Math.cos(l) * R * 0.06, cy - Math.sin(l) * R * 0.06);
    c.closePath();
    c.fill();
  }

  c.font = `400 ${u * 3.5}px ${fontDati}`;
  testoSpaziato(c, "AGENZIA DI VIAGGI", mx, h * 0.795, u * 1.05);
  c.fillRect(mx - u * 4, h * 0.828, u * 8, u * 0.22);
  testoSpaziato(c, "ALESSANDRIA · 1986", mx, h * 0.862, u * 1.05);
  return c.getImageData(0, 0, w, h).data;
}

export type Trame = ReturnType<typeof creaTrame>;

export function creaTrame(opz: { fontTitoli: string; fontDati: string; rapportoCopertina: number; rapportoPagina: number; leggero: boolean }) {
  const { fontTitoli, fontDati, rapportoCopertina, rapportoPagina, leggero } = opz;

  /* ---- tela della copertina ---- */
  const cw = leggero ? 640 : 1024;
  const ch = Math.round(cw / rapportoCopertina);
  const passo = cw / 190; // circa 21 fili per centimetro
  const n1 = rumore("tela");
  const n2 = rumore("oro");
  const filo = (x: number, y: number) => {
    const u = x / passo, v = y / passo;
    const a = Math.abs(Math.sin(Math.PI * u)) * (0.6 + 0.4 * Math.cos(2 * Math.PI * v + Math.PI * Math.floor(u)));
    const b = Math.abs(Math.sin(Math.PI * v)) * (0.6 + 0.4 * Math.cos(2 * Math.PI * u + Math.PI * Math.floor(v)));
    return 0.55 * a + 0.45 * b + n1(x / 3, y / 3) * 0.16;
  };
  const disegno = disegnoCopertina(cw, ch, fontTitoli, fontDati);
  const alt = new Float32Array(cw * ch);
  const altLiscia = new Float32Array(cw * ch);
  const colCop = tela(cw, ch), orm = tela(cw, ch), colTela = tela(cw, ch);
  const cc = colCop.getContext("2d")!, co = orm.getContext("2d")!, ct = colTela.getContext("2d")!;
  const iCol = cc.createImageData(cw, ch), iOrm = co.createImageData(cw, ch), iTela = ct.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const k = y * cw + x, i = k * 4;
      let m = disegno[i] / 255;
      // la foglia non attacca ovunque: piccole mancanze e graffi
      const manca = n2(x / 2.3, y / 2.3) > 0.87 || n2(x / 40 + 9, y / 3 + 2) > 0.93;
      if (manca) m *= 0.15;
      const f = filo(x, y);
      const macchia = 0.95 + n1(x / 150 + 5, y / 150 + 11) * 0.1;
      // bordeaux #5C1F24 con il filo più chiaro in cresta
      const t = (0.72 + f * 0.5) * macchia;
      const tr = 92 * t, tg = 31 * t, tb = 36 * t;
      iTela.data[i] = tr; iTela.data[i + 1] = tg; iTela.data[i + 2] = tb; iTela.data[i + 3] = 255;
      const lucido = 0.86 + n2(x / 9, y / 9) * 0.2;
      iCol.data[i] = tr + (203 * lucido - tr) * m;
      iCol.data[i + 1] = tg + (168 * lucido - tg) * m;
      iCol.data[i + 2] = tb + (96 * lucido - tb) * m;
      iCol.data[i + 3] = 255;
      iOrm.data[i] = 255;
      iOrm.data[i + 1] = (0.9 + (0.3 + n2(x / 5, y / 5) * 0.2 - 0.9) * m) * 255; // ruvidezza
      iOrm.data[i + 2] = m * 255; // metallo
      iOrm.data[i + 3] = 255;
      alt[k] = f * (1 - m * 0.75) - m * 0.9;
      altLiscia[k] = f;
    }
  }
  cc.putImageData(iCol, 0, 0);
  co.putImageData(iOrm, 0, 0);
  ct.putImageData(iTela, 0, 0);

  /* ---- feltro ---- */
  const fw = leggero ? 256 : 512;
  const nf = rumore("feltro");
  const feltro = tela(fw, fw);
  const cf = feltro.getContext("2d")!;
  cf.fillStyle = "#1a212d";
  cf.fillRect(0, 0, fw, fw);
  const rf = seme("fibre");
  for (let i = 0; i < fw * 22; i++) {
    const x = rf() * fw, y = rf() * fw, a = rf() * Math.PI, l = 2 + rf() * 7;
    const chiaro = rf() > 0.45;
    cf.strokeStyle = chiaro ? `rgba(150,165,190,${0.04 + rf() * 0.08})` : `rgba(4,6,10,${0.08 + rf() * 0.14})`;
    cf.lineWidth = 0.6 + rf() * 0.8;
    cf.beginPath();
    cf.moveTo(x, y);
    cf.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    cf.stroke();
  }
  const fd = cf.getImageData(0, 0, fw, fw).data;
  const altF = new Float32Array(fw * fw);
  for (let y = 0; y < fw; y++) for (let x = 0; x < fw; x++) altF[y * fw + x] = fd[(y * fw + x) * 4 + 1] / 255 + nf(x / 2.2, y / 2.2) * 0.22;

  /* ---- bordo del blocco di pagine: righe sottili ---- */
  const bordo = tela(4, 64);
  const cb = bordo.getContext("2d")!;
  for (let y = 0; y < 64; y++) {
    const v = y % 4 === 0 ? 178 : 226 + ((y * 7) % 5) * 3;
    cb.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
    cb.fillRect(0, y, 4, 1);
  }

  /* ---- sagoma della pagina con gli angoli esterni arrotondati ---- */
  const sagoma = (specchio: boolean) => {
    const w = 256, h = Math.round(256 / rapportoPagina);
    const cv = tela(w, h);
    const c = cv.getContext("2d")!;
    c.fillStyle = "#000";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff";
    const r = w * 0.042;
    c.beginPath();
    if (specchio) {
      c.moveTo(w, 0); c.lineTo(r, 0); c.arcTo(0, 0, 0, r, r); c.lineTo(0, h - r); c.arcTo(0, h, r, h, r); c.lineTo(w, h);
    } else {
      c.moveTo(0, 0); c.lineTo(w - r, 0); c.arcTo(w, 0, w, r, r); c.lineTo(w, h - r); c.arcTo(w, h, w - r, h, r); c.lineTo(0, h);
    }
    c.closePath();
    c.fill();
    return daCanvas(cv, false);
  };

  /* ---- ombra nella cucitura e ombra d'appoggio ---- */
  const cucitura = tela(128, 4);
  const cu = cucitura.getContext("2d")!;
  const g = cu.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, "rgba(20,16,12,0)");
  g.addColorStop(0.36, "rgba(20,16,12,0.05)");
  g.addColorStop(0.5, "rgba(20,16,12,0.42)");
  g.addColorStop(0.64, "rgba(20,16,12,0.05)");
  g.addColorStop(1, "rgba(20,16,12,0)");
  cu.fillStyle = g;
  cu.fillRect(0, 0, 128, 4);

  const appoggio = tela(128, 128);
  const ca = appoggio.getContext("2d")!;
  const ga = ca.createRadialGradient(64, 64, 20, 64, 64, 64);
  ga.addColorStop(0, "rgba(0,0,0,0.75)");
  ga.addColorStop(0.55, "rgba(0,0,0,0.4)");
  ga.addColorStop(1, "rgba(0,0,0,0)");
  ca.fillStyle = ga;
  ca.fillRect(0, 0, 128, 128);

  const bianca = tela(4, 4);
  const cbi = bianca.getContext("2d")!;
  cbi.fillStyle = "#EFEBE2";
  cbi.fillRect(0, 0, 4, 4);

  const feltroColore = daCanvas(feltro, true, true);
  const feltroNormale = daCanvas(normali(altF, fw, fw, 2.4, true), false, true);
  feltroColore.repeat.set(9, 9);
  feltroNormale.repeat.set(9, 9);
  const bordoT = daCanvas(bordo, true, true);
  bordoT.magFilter = THREE.NearestFilter;

  return {
    copColore: daCanvas(colCop, true),
    copNormale: daCanvas(normali(alt, cw, ch, 1.5, false), false),
    copORM: daCanvas(orm, false),
    telaColore: daCanvas(colTela, true),
    telaNormale: daCanvas(normali(altLiscia, cw, ch, 1.5, false), false),
    feltroColore,
    feltroNormale,
    bordo: bordoT,
    alfaDx: sagoma(false),
    alfaSx: sagoma(true),
    cucitura: daCanvas(cucitura, true),
    appoggio: daCanvas(appoggio, true),
    bianca: daCanvas(bianca, true),
  };
}
