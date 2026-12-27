import { esce, resta, type Transizione } from "./tipi";

/** Il set scivola via in diagonale, inclinandosi, e quello nuovo arriva dall'angolo opposto. */
export default {
  id: "scivolata", nome: "Scivolata in diagonale", uso: "movimento",
  calcola: (p, verso) => ({
    xMondo: p < 0 ? -verso * esce(p) * 24 : verso * resta(p) * 24,
    yMondo: p < 0 ? -esce(p) * 16 : resta(p) * 16,
    rollio: p < 0 ? verso * esce(p) * 0.22 : -verso * resta(p) * 0.22,
  }),
} satisfies Transizione;
