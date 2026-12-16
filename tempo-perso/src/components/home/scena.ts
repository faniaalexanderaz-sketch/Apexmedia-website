// La scena della home: livelli del movimento e percorso della camera.
// Coordinate del "mondo" in pixel di progetto (tela 1600 × 1000, centro 0,0).
// D = distanza dalla camera: più è grande, più il livello è lontano.
export type ChiaveRuota = "bariletto" | "centro" | "quarta" | "scappamento" | "bilanciere" | null;

export type Livello = {
  id: string;
  src: string;
  sfocata?: string;
  x: number;
  y: number;
  w: number;
  h?: number; // per le foto non quadrate
  D: number;
  ruota: ChiaveRuota;
  specchio?: boolean;
  ombra?: boolean;
};

export const LIVELLI: Livello[] = [
  { id: "piastra", src: "/img/foto/movimento.webp", sfocata: "/img/foto/movimento-sfocato.webp", x: 0, y: 0, w: 3400, h: 1902, D: 11, ruota: null },
  { id: "bariletto", src: "/img/parti/bariletto.webp", sfocata: "/img/parti/bariletto-sfocata.webp", x: -470, y: 190, w: 560, D: 8.2, ruota: "bariletto", ombra: true },
  { id: "centro", src: "/img/parti/ruota-centro.webp", sfocata: "/img/parti/ruota-centro-sfocata.webp", x: -40, y: -150, w: 470, D: 7.6, ruota: "centro", ombra: true },
  { id: "quarta", src: "/img/parti/ruota-centro.webp", sfocata: "/img/parti/ruota-centro-sfocata.webp", x: 360, y: -310, w: 300, D: 7.0, ruota: "quarta", specchio: true, ombra: true },
  { id: "scappamento", src: "/img/parti/ruota-scappamento.webp", sfocata: "/img/parti/ruota-scappamento-sfocata.webp", x: 520, y: 70, w: 260, D: 6.5, ruota: "scappamento", ombra: true },
  { id: "bilanciere", src: "/img/parti/bilanciere.webp", sfocata: "/img/parti/bilanciere-sfocata.webp", x: 200, y: 360, w: 500, D: 5.9, ruota: "bilanciere", ombra: true },
  { id: "orologio", src: "/img/orologi/nebbia-fronte.webp", x: 0, y: 0, w: 760, h: 878, D: 3.4, ruota: null },
];

export const F = 7; // focale

export type Fermata = {
  id: string; // capitolo o "intro"/"insieme"
  livello: string; // livello inquadrato
  p: [number, number]; // tratto di scroll in cui la camera sta ferma
  // dove mettere il livello sullo schermo (frazioni di vw/vh) e quanto grande (frazione del lato corto)
  desk: { ox: number; oy: number; size: number };
  mob: { ox: number; oy: number; size: number };
  camZ?: number; // forza la profondità (intro)
};

export const FERMATE: Fermata[] = [
  { id: "intro", livello: "orologio", p: [0, 0.02], desk: { ox: 0.195, oy: 0.03, size: 0.74 }, mob: { ox: 0.02, oy: -0.2, size: 0.74 } },
  { id: "insieme", livello: "centro", p: [0.1, 0.11], desk: { ox: 0.02, oy: 0.02, size: 0.34 }, mob: { ox: 0.04, oy: -0.04, size: 0.42 } },
  { id: "bottega", livello: "centro", p: [0.2, 0.25], desk: { ox: 0.2, oy: 0.0, size: 0.84 }, mob: { ox: 0, oy: -0.2, size: 0.92 } },
  { id: "metodo", livello: "bilanciere", p: [0.37, 0.42], desk: { ox: -0.23, oy: 0.02, size: 0.8 }, mob: { ox: 0, oy: -0.2, size: 0.92 } },
  { id: "collezione", livello: "quarta", p: [0.54, 0.59], desk: { ox: 0.24, oy: -0.02, size: 0.6 }, mob: { ox: 0, oy: -0.24, size: 0.62 } },
  { id: "revisione", livello: "bariletto", p: [0.71, 0.76], desk: { ox: -0.24, oy: 0.03, size: 0.8 }, mob: { ox: 0, oy: -0.2, size: 0.9 } },
  { id: "contatti", livello: "scappamento", p: [0.88, 1], desk: { ox: 0.22, oy: 0, size: 0.66 }, mob: { ox: 0, oy: -0.22, size: 0.66 } },
];

export const liscio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
