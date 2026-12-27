import { esce, resta, type Transizione } from "./tipi";

/** La camera si tuffa dentro la parola e la scena nuova arriva da lontano. */
export default {
  id: "tuffo", nome: "Tuffo in avanti", uso: "profondita",
  calcola: (p) => ({ distanza: p < 0 ? 1 - esce(p) * 0.84 : 1 + resta(p) * 0.9 }),
} satisfies Transizione;
