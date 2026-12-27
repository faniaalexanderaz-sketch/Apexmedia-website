// Una transizione = un solo file in questa cartella. Basta crearlo: entra da sola nell'elenco,
// nei test (test/transizioni.test.ts) e nel foglio dei campioni (strumenti/campioni-scena.cjs).
//
// p va da -1 a 0 sulla scena che esce e da 0 a 1 su quella che entra.
// Il cambio di scena cade esattamente a p = 0: li' il movimento deve essere al massimo
// oppure il telo deve coprire tutto, cosi' il taglio non si vede.

export interface Telo {
  /** "sale" = striscia che attraversa dal basso, "diagonale" = strappo di traverso, "pieno" = lampo. */
  tipo: "nessuno" | "sale" | "diagonale" | "pieno";
  /** -1 fuori da dove entra, 0 copre tutto, 1 fuori dall'altra parte. */
  posizione: number;
  opacita: number;
  /** Colore: quello della carta della scena o quello della parola. */
  tinta: "carta" | "parola" | "bianco";
}

export interface StatoTransizione {
  /** Rotazione in piu' della camera attorno alla scena (radianti). */
  azimut: number;
  elevazione: number;
  /** Moltiplicatore della distanza della camera. */
  distanza: number;
  rollio: number;
  /** Rotazione di tutto il set attorno all'asse verticale. */
  rotMondo: number;
  /** Spostamento di tutto il set. */
  xMondo: number;
  yMondo: number;
  /** Scala di tutto il set (1 = normale). */
  scalaMondo: number;
  telo: Telo;
}

export const USI = ["taglio", "movimento", "profondita", "carta", "luce"] as const;

export interface Transizione {
  /** Nome scritto nel documento: non cambiarlo dopo averla pubblicata. */
  id: string;
  /** Nome mostrato nell'app. */
  nome: string;
  uso: (typeof USI)[number];
  /** Solo i valori diversi dal riposo. verso = 1 oppure -1, scelto dal seme della scena. */
  calcola: (p: number, verso: 1 | -1) => Partial<StatoTransizione>;
}

export const RIPOSO: StatoTransizione = {
  azimut: 0, elevazione: 0, distanza: 1, rollio: 0, rotMondo: 0, xMondo: 0, yMondo: 0, scalaMondo: 1,
  telo: { tipo: "nessuno", posizione: -1, opacita: 0, tinta: "carta" },
};

/** Quanto e' uscita la scena vecchia: 0 → 1 accelerando (solo per p < 0). */
export const esce = (p: number): number => { const x = Math.min(1, Math.max(0, 1 + p)); return x * x * x; };
/** Quanto manca alla scena nuova per essere a posto: 1 → 0 frenando (solo per p >= 0). */
export const resta = (p: number): number => { const x = 1 - Math.min(1, Math.max(0, p)); return x * x * x; };
/** Corsa del telo: attraversa a passo quasi costante, cosi' copre tutto solo attorno al taglio (p = 0). */
export const teloPassa = (p: number): number => (p < 0 ? -Math.pow(-p, 1.3) : Math.pow(p, 1.3));
