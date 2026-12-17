/**
 * Texture della medaglietta generate nel browser: acciaio satinato con micrograffi
 * e incisione laser. Dal testo si ricavano colore, ruvidità e normal map.
 */
export type Forma = "cane" | "gatto";

export type Dati = { nome: string; riga1: string; riga2: string; chip: string };

export const DATI_VUOTI: Dati = { nome: "", riga1: "", riga2: "", chip: "" };

export type Caratteri = { titoli: string; testi: string };

type Punto = { x: number; y: number };

/** Generatore casuale con seme: i graffi sono sempre gli stessi. */
function casuale(seme: number) {
  let s = seme >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROFONDITA = 3.4;

export class Faccia {
  readonly w: number;
  readonly h: number;
  readonly colore: HTMLCanvasElement;
  readonly ruvido: HTMLCanvasElement;
  readonly normale: HTMLCanvasElement;
  private maschera: HTMLCanvasElement;
  private baseAltezza: Float32Array;
  private baseRuvido: Float32Array;
  private baseTono: Float32Array;

  constructor(w: number, h: number, seme: number) {
    this.w = w;
    this.h = h;
    const tela = () => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };
    this.colore = tela();
    this.ruvido = tela();
    this.normale = tela();
    this.maschera = tela();
    this.baseAltezza = new Float32Array(w * h);
    this.baseRuvido = new Float32Array(w * h);
    this.baseTono = new Float32Array(w * h);
    this.creaBase(seme);
    this.aggiorna();
  }

  /** Satinatura orizzontale, micrograffi e qualche granello di polvere. */
  private creaBase(seme: number) {
    const { w, h } = this;
    const r = casuale(seme);
    const grana = new Float32Array(w * h);
    // Satinatura: rumore mediato lungo l'asse della spazzolatura.
    const finestra = Math.round(w * 0.05);
    for (let y = 0; y < h; y++) {
      const riga = new Float32Array(w + finestra * 2);
      for (let x = 0; x < riga.length; x++) riga[x] = r();
      let somma = 0;
      for (let x = 0; x < finestra * 2; x++) somma += riga[x];
      const fine = r() * 0.5 + 0.5;
      for (let x = 0; x < w; x++) {
        grana[y * w + x] = (somma / (finestra * 2)) * fine + riga[x + finestra] * (1 - fine) * 0.12;
        somma += riga[x + finestra * 2] - riga[x];
      }
    }
    let min = 1, max = 0;
    for (let i = 0; i < grana.length; i++) {
      if (grana[i] < min) min = grana[i];
      if (grana[i] > max) max = grana[i];
    }
    for (let i = 0; i < grana.length; i++) grana[i] = (grana[i] - min) / (max - min);

    // Micrograffi: linee sottili in direzioni diverse, disegnate su una tela e rilette.
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    g.lineCap = "round";
    const quanti = Math.round((w * h) / 9000);
    for (let i = 0; i < quanti; i++) {
      const x = r() * w, y = r() * h;
      const lungo = r() < 0.12 ? 120 + r() * w * 0.35 : 10 + r() * 70;
      const angolo = r() < 0.6 ? (r() - 0.5) * 0.5 : r() * Math.PI;
      g.strokeStyle = `rgba(255,255,255,${0.1 + r() * 0.4})`;
      g.lineWidth = 0.5 + r() * 0.8;
      g.beginPath();
      g.moveTo(x, y);
      const curva = (r() - 0.5) * 0.25;
      g.quadraticCurveTo(x + Math.cos(angolo + curva) * lungo * 0.5, y + Math.sin(angolo + curva) * lungo * 0.5, x + Math.cos(angolo) * lungo, y + Math.sin(angolo) * lungo);
      g.stroke();
    }
    // Polvere e piccoli segni d'uso.
    for (let i = 0; i < quanti * 0.5; i++) {
      g.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.2})`;
      g.beginPath();
      g.arc(r() * w, r() * h, 0.4 + r() * 1.1, 0, Math.PI * 2);
      g.fill();
    }
    const graffi = g.getImageData(0, 0, w, h).data;
    for (let i = 0; i < w * h; i++) {
      const s = graffi[i * 4] / 255;
      this.baseAltezza[i] = (grana[i] - 0.5) * 0.55 - s * 1.5;
      this.baseRuvido[i] = 0.34 + (grana[i] - 0.5) * 0.16 + s * 0.3;
      this.baseTono[i] = 0.94 + (grana[i] - 0.5) * 0.045 - s * 0.04;
    }
  }

  get ctxMaschera(): CanvasRenderingContext2D {
    return this.maschera.getContext("2d", { willReadFrequently: true })!;
  }

  /** Ricalcola colore, ruvidità e normale. Con y0/y1 solo in una fascia di righe. */
  aggiorna(y0 = 0, y1 = this.h) {
    const { w, h } = this;
    const a = Math.max(0, Math.floor(y0) - 3);
    const b = Math.min(h, Math.ceil(y1) + 3);
    if (b <= a) return;
    const da = Math.max(0, a - 1);
    const fino = Math.min(h, b + 1);
    const m = this.ctxMaschera.getImageData(0, da, w, fino - da).data;
    const righe = fino - da;
    const alt = new Float32Array(w * righe);
    for (let y = 0; y < righe; y++) {
      const base = (da + y) * w;
      for (let x = 0; x < w; x++) alt[y * w + x] = this.baseAltezza[base + x] - (m[(y * w + x) * 4] / 255) * PROFONDITA;
    }
    const alta = b - a;
    const col = new ImageData(w, alta);
    const ruv = new ImageData(w, alta);
    const nor = new ImageData(w, alta);
    for (let y = 0; y < alta; y++) {
      const yl = a + y - da;
      const su = Math.max(0, yl - 1), giu = Math.min(righe - 1, yl + 1);
      for (let x = 0; x < w; x++) {
        const sx = x > 0 ? x - 1 : x, dx = x < w - 1 ? x + 1 : x;
        const nx = alt[yl * w + sx] - alt[yl * w + dx];
        const ny = alt[giu * w + x] - alt[su * w + x];
        const lung = Math.sqrt(nx * nx + ny * ny + 1);
        const i = (y * w + x) * 4;
        nor.data[i] = (nx / lung) * 127.5 + 127.5;
        nor.data[i + 1] = (ny / lung) * 127.5 + 127.5;
        nor.data[i + 2] = (1 / lung) * 127.5 + 127.5;
        nor.data[i + 3] = 255;
        const inciso = m[(yl * w + x) * 4] / 255;
        const globale = (a + y) * w + x;
        // L'incisione laser è scura e opaca rispetto all'acciaio satinato.
        const tono = this.baseTono[globale] * (1 - inciso * 0.74);
        col.data[i] = 214 * tono;
        col.data[i + 1] = 218 * tono;
        col.data[i + 2] = 221 * tono;
        col.data[i + 3] = 255;
        const ruvidita = Math.min(1, this.baseRuvido[globale] + inciso * 0.42);
        ruv.data[i] = 255;
        ruv.data[i + 1] = ruvidita * 255;
        // Il fondo dell'incisione riflette meno: metallo ossidato dal laser.
        ruv.data[i + 2] = (1 - inciso * 0.55) * 255;
        ruv.data[i + 3] = 255;
      }
    }
    this.colore.getContext("2d")!.putImageData(col, 0, a);
    this.ruvido.getContext("2d")!.putImageData(ruv, 0, a);
    this.normale.getContext("2d")!.putImageData(nor, 0, a);
  }
}

function spazia(g: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in g) (g as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
}

/** Scrive una riga centrata che non supera la larghezza data. Restituisce dove finisce il testo. */
function riga(g: CanvasRenderingContext2D, testo: string, pieno: string, cx: number, y: number, corpo: number, font: string, largo: number, traccia: number): Punto {
  let dim = corpo;
  g.font = font.replace("%", String(dim));
  spazia(g, traccia);
  // La dimensione si calcola sul testo completo: durante l'incisione le lettere non si spostano.
  const misura = g.measureText(pieno || testo).width;
  if (misura > largo) {
    dim = Math.max(corpo * 0.42, (corpo * largo) / misura);
    g.font = font.replace("%", String(dim));
  }
  const totale = g.measureText(pieno || testo).width;
  const sinistra = cx - totale / 2;
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText(testo, sinistra, y);
  return { x: sinistra + g.measureText(testo).width, y };
}

/** Testo lungo un arco, per il microchip sulla medaglietta tonda. */
function arco(g: CanvasRenderingContext2D, testo: string, pieno: string, cx: number, cy: number, raggio: number, corpo: number, font: string): Punto {
  g.font = font.replace("%", String(corpo));
  spazia(g, 0);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const passo = (corpo * 0.78) / raggio;
  const inizio = Math.PI / 2 + ((pieno.length - 1) * passo) / 2;
  let ultimo: Punto = { x: cx, y: cy + raggio };
  for (let i = 0; i < testo.length; i++) {
    const ang = inizio - i * passo;
    const x = cx + Math.cos(ang) * raggio, y = cy + Math.sin(ang) * raggio;
    g.save();
    g.translate(x, y);
    g.rotate(ang - Math.PI / 2);
    g.fillText(testo[i], 0, 0);
    g.restore();
    ultimo = { x, y };
  }
  return ultimo;
}

export type Campo = keyof Dati;

/** Fasce verticali (0–1) in cui cade ogni campo: servono a ricalcolare solo le righe toccate. */
export const FASCE: Record<Forma, Record<Campo, [number, number]>> = {
  cane: { nome: [0.3, 0.6], riga1: [0.6, 0.73], riga2: [0.73, 0.84], chip: [0.84, 0.96] },
  gatto: { nome: [0.3, 0.56], riga1: [0.56, 0.67], riga2: [0.67, 0.76], chip: [0.5, 1] },
};

/**
 * Disegna il fronte nella maschera (bianco = inciso).
 * "visibili" è ciò che il laser ha già inciso, "pieni" il testo finale.
 */
export function disegnaFronte(f: Faccia, forma: Forma, visibili: Dati, pieni: Dati, car: Caratteri): Record<Campo, Punto> {
  const g = f.ctxMaschera;
  const { w, h } = f;
  g.save();
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff";
  g.shadowColor = "#fff";
  g.shadowBlur = w / 700;
  const titolo = `700 %px ${car.titoli}`;
  const testo = `500 %px ${car.testi}`;
  let fine: Record<Campo, Punto>;
  if (forma === "cane") {
    fine = {
      nome: riga(g, visibili.nome, pieni.nome, w / 2, h * 0.46, h * 0.235, titolo, w * 0.82, w * 0.012),
      riga1: riga(g, visibili.riga1, pieni.riga1, w / 2, h * 0.665, h * 0.074, testo, w * 0.82, w * 0.004),
      riga2: riga(g, visibili.riga2, pieni.riga2, w / 2, h * 0.785, h * 0.074, testo, w * 0.82, w * 0.004),
      chip: riga(g, visibili.chip, pieni.chip, w / 2, h * 0.9, h * 0.062, testo, w * 0.76, w * 0.006),
    };
  } else {
    fine = {
      nome: riga(g, visibili.nome, pieni.nome, w / 2, h * 0.445, h * 0.17, titolo, w * 0.74, w * 0.01),
      riga1: riga(g, visibili.riga1, pieni.riga1, w / 2, h * 0.615, h * 0.056, testo, w * 0.7, w * 0.003),
      riga2: riga(g, visibili.riga2, pieni.riga2, w / 2, h * 0.715, h * 0.056, testo, w * 0.6, w * 0.003),
      chip: arco(g, visibili.chip, pieni.chip, w / 2, h / 2, h * 0.405, h * 0.045, testo),
    };
  }
  g.restore();
  return fine;
}

/** Retro: nome della clinica e telefono. */
export function disegnaRetro(f: Faccia, forma: Forma, car: Caratteri, telefono: string) {
  const g = f.ctxMaschera;
  const { w, h } = f;
  g.save();
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff";
  g.shadowColor = "#fff";
  g.shadowBlur = w / 700;
  const titolo = `700 %px ${car.titoli}`;
  const testo = `500 %px ${car.testi}`;
  if (forma === "cane") {
    riga(g, "CLINICA VETERINARIA", "", w / 2, h * 0.42, h * 0.07, testo, w * 0.8, w * 0.012);
    riga(g, "ROSSETTI", "", w / 2, h * 0.6, h * 0.2, titolo, w * 0.8, w * 0.014);
    riga(g, `ALESSANDRIA · ${telefono}`, "", w / 2, h * 0.82, h * 0.066, testo, w * 0.8, w * 0.005);
  } else {
    riga(g, "CLINICA VETERINARIA", "", w / 2, h * 0.38, h * 0.05, testo, w * 0.66, w * 0.008);
    riga(g, "ROSSETTI", "", w / 2, h * 0.52, h * 0.14, titolo, w * 0.72, w * 0.01);
    riga(g, "ALESSANDRIA", "", w / 2, h * 0.66, h * 0.048, testo, w * 0.6, w * 0.006);
    riga(g, telefono, "", w / 2, h * 0.76, h * 0.056, testo, w * 0.5, w * 0.004);
  }
  g.restore();
  f.aggiorna();
}
