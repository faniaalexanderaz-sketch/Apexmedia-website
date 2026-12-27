import { esce, resta, type Transizione } from "./tipi";

/** La camera si allontana di colpo e la scena nuova le viene addosso. */
export default {
  id: "risucchio", nome: "Risucchio indietro", uso: "profondita",
  calcola: (p, verso) => ({
    distanza: p < 0 ? 1 + esce(p) * 1.6 : 1 - resta(p) * 0.8,
    rollio: p < 0 ? verso * esce(p) * 0.35 : -verso * resta(p) * 0.35,
  }),
} satisfies Transizione;
