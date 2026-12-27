import { culmine, type Transizione } from "./tipi";

/** Taglio netto dentro un attimo di negativo: i colori si ribaltano e tornano. */
export default {
  id: "inversione", nome: "Inversione", uso: "taglio",
  calcola: (p) => ({ filtro: { tipo: "inverti", forza: culmine(p, 3) } }),
} satisfies Transizione;
