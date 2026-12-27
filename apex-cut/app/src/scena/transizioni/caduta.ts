import { esce, resta, type Transizione } from "./tipi";

/** Il set cade sotto l'inquadratura e quello nuovo scende dall'alto. */
export default {
  id: "caduta", nome: "Caduta del set", uso: "movimento",
  calcola: (p) => ({ yMondo: p < 0 ? -esce(p) * 30 : resta(p) * 30 }),
} satisfies Transizione;
