import { esce, resta, type Transizione } from "./tipi";

/** Tutto il set gira come una porta girevole: esce di taglio, entra di taglio. */
export default {
  id: "girata", nome: "Girata del set", uso: "profondita",
  calcola: (p, verso) => ({ rotMondo: p < 0 ? -verso * esce(p) * (Math.PI / 2) : verso * resta(p) * (Math.PI / 2) }),
} satisfies Transizione;
