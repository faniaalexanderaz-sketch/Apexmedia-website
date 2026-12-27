import { culmine, esce, resta, type Transizione } from "./tipi";

/** Rosso, verde e blu si separano mentre la camera si avvicina; sul taglio l'immagine e' tutta scomposta. */
export default {
  id: "scomposizione", nome: "Colori che si separano", uso: "digitale",
  calcola: (p) => ({
    distanza: p < 0 ? 1 - esce(p) * 0.3 : 1 + resta(p) * 0.3,
    filtro: { tipo: "colori", forza: culmine(p, 1.8) },
  }),
} satisfies Transizione;
