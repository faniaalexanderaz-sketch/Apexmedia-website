import { esce, resta, type Transizione } from "./tipi";

/** Il set viene spinto fuori di lato e quello nuovo entra dall'altra parte. */
export default {
  id: "spinta_laterale", nome: "Spinta di lato", uso: "movimento",
  calcola: (p, verso) => ({ xMondo: p < 0 ? -verso * esce(p) * 26 : verso * resta(p) * 26 }),
} satisfies Transizione;
