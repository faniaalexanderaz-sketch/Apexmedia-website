import { esce, resta, type Transizione } from "./tipi";

/** La camera si avvita mentre entra: la scena nuova si raddrizza arrivando. */
export default {
  id: "avvitamento", nome: "Avvitamento", uso: "profondita",
  calcola: (p, verso) => ({
    rollio: p < 0 ? verso * esce(p) * 1.4 : -verso * resta(p) * 1.4,
    distanza: p < 0 ? 1 - esce(p) * 0.6 : 1 + resta(p) * 0.6,
  }),
} satisfies Transizione;
