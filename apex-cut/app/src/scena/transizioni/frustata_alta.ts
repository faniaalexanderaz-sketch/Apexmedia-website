import { esce, resta, type Transizione } from "./tipi";

/** La camera scatta verso l'alto e scende sulla scena nuova. */
export default {
  id: "frustata_alta", nome: "Frustata in alto", uso: "movimento",
  calcola: (p) => ({ elevazione: p < 0 ? esce(p) * 0.85 : -resta(p) * 0.5, yMondo: p < 0 ? -esce(p) * 9 : resta(p) * 9 }),
} satisfies Transizione;
