import { esce, resta, type Transizione } from "./tipi";

/** Il set viene lanciato in alto fuori dall'inquadratura e quello nuovo sale da sotto. */
export default {
  id: "lancio", nome: "Lancio in alto", uso: "movimento",
  calcola: (p) => ({ yMondo: p < 0 ? esce(p) * 30 : -resta(p) * 30 }),
} satisfies Transizione;
