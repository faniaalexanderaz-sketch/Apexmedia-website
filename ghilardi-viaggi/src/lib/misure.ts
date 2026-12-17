/* Misure del passaporto e inquadratura. Tutto ciò che allinea le pagine HTML alla scena 3D passa da qui. */
import { N_PAGINE } from "@data/pagine";

export type Modo = "doppia" | "singola";
export type Formato = "d" | "m";

/* W, H in unità di scena (centimetri); px = misura di progetto della pagina, usata anche per le istantanee. */
export const MISURE = {
  d: { W: 8.8, H: 8.8 * (740 / 560), px: [560, 740] as const },
  m: { W: 7.5, H: 12.5, px: [360, 600] as const },
};

export const FOV = 26;
export const COPERTINA = 0.11; // spessore di un piatto
export const SBORDO = 0.2; // quanto la copertina sporge dalle pagine
export const SPESSORE = { doppia: 0.02, singola: 0.011 }; // spessore di un foglio

export const nPosizioni = (modo: Modo) => (modo === "doppia" ? N_PAGINE / 2 : N_PAGINE);
export const nFogli = (modo: Modo) => nPosizioni(modo) - (modo === "doppia" ? 1 : 0);

/* Pagine (indici) visibili in una posizione: [sinistra, destra]. In pagina singola la sinistra non c'è. */
export function facce(modo: Modo, pos: number): [number | null, number] {
  return modo === "doppia" ? [pos * 2, pos * 2 + 1] : [null, pos];
}
export const posDiPagina = (modo: Modo, pagina: number) => (modo === "doppia" ? Math.floor(pagina / 2) : pagina);

/* Altezza del piano di lettura di sinistra e di destra per una posizione (anche frazionaria, durante il volo). */
export function altezze(modo: Modo, pos: number) {
  const th = SPESSORE[modo];
  const n = nFogli(modo);
  return { sx: COPERTINA + 0.004 + pos * th, dx: COPERTINA + 0.004 + (n - pos) * th, totale: COPERTINA * 2 + n * th };
}

export type Rett = { x: number; y: number; w: number; h: number };
export type Layout = {
  vw: number;
  vh: number;
  modo: Modo;
  formato: Formato;
  /* camera di lettura: sopra il passaporto, guarda in giù */
  cx: number;
  cz: number;
  D: number;
  sx: Rett | null;
  dx: Rett;
  /* camera della vista iniziale: bersaglio e posizione */
  eroe: { pos: [number, number, number]; mira: [number, number, number] };
};

export function scegliModo(vw: number, vh: number): { modo: Modo; formato: Formato } {
  const doppia = vw >= 1000 && vw / vh >= 1.18;
  return { modo: doppia ? "doppia" : "singola", formato: doppia || vw >= 700 ? "d" : "m" };
}

const tanMezzo = Math.tan((FOV * Math.PI) / 360);

export function calcolaLayout(vw: number, vh: number, pos: number): Layout {
  const { modo, formato } = scegliModo(vw, vh);
  const { W, H } = MISURE[formato];
  const sopra = modo === "doppia" ? 58 : 104;
  const sotto = modo === "doppia" ? 76 : 78;
  const lati = modo === "doppia" ? 124 : 10;
  const altoMax = Math.max(240, vh - sopra - sotto);
  const largoMax = modo === "doppia" ? (vw - lati * 2) / 2 : vw - lati * 2;
  const ph = Math.min(altoMax, (largoMax * H) / W, 980);
  const pw = (ph * W) / H;
  const centroY = sopra + altoMax / 2;
  const cucitura = modo === "doppia" ? vw / 2 : (vw - pw) / 2;

  // La camera è fissata sull'altezza media del blocco, così non si muove sfogliando.
  const rif = altezze(modo, nFogli(modo) / 2).dx;
  const k0 = ph / H;
  const D = rif + vh / (2 * tanMezzo * k0);
  const cx = (vw / 2 - cucitura) / k0;
  const cz = (vh / 2 - centroY) / k0;

  const k = (y: number) => vh / (2 * tanMezzo * (D - y));
  const rett = (x0: number, x1: number, y: number): Rett => {
    const kk = k(y);
    return { x: vw / 2 + (x0 - cx) * kk, y: vh / 2 + (-H / 2 - cz) * kk, w: (x1 - x0) * kk, h: H * kk };
  };
  const alt = altezze(modo, pos);

  // Vista iniziale: di tre quarti, dal basso a destra. Il passaporto chiuso sta al centro.
  const stretto = vw / vh < 0.9;
  const alzo = ((stretto ? 50 : 40) * Math.PI) / 180;
  const giro = ((stretto ? -14 : -24) * Math.PI) / 180;
  const pieno = stretto ? Math.min(vw * 0.5 * (H / W), vh * 0.4) : vh * 0.62;
  const dist = (vh * H) / (2 * tanMezzo * pieno);
  const mira: [number, number, number] = [W / 2 + (stretto ? 0.5 : 0.3), 0.2, stretto ? 0.4 : 0.4];
  const posCam: [number, number, number] = [
    mira[0] + dist * Math.sin(giro) * Math.cos(alzo),
    mira[1] + dist * Math.sin(alzo),
    mira[2] + dist * Math.cos(giro) * Math.cos(alzo),
  ];

  return {
    vw, vh, modo, formato, cx, cz, D,
    sx: modo === "doppia" ? rett(-W, 0, alt.sx) : null,
    dx: rett(0, W, alt.dx),
    eroe: { pos: posCam, mira },
  };
}
