import { esce, resta, type Transizione } from "./tipi";

/** La camera scappa di lato e arriva di lato sulla scena nuova, nello stesso verso. */
export default {
  id: "frustata", nome: "Frustata di lato", uso: "movimento",
  calcola: (p, verso) => ({ azimut: p < 0 ? verso * esce(p) * 1.05 : -verso * resta(p) * 1.05 }),
} satisfies Transizione;
