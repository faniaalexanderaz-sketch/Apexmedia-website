import { type Transizione } from "./tipi";

/** Un lampo del colore della parola copre il taglio, con una piccola spinta in avanti. */
export default {
  id: "lampo_colore", nome: "Lampo di colore", uso: "luce",
  calcola: (p) => ({
    distanza: p < 0 ? 1 - Math.pow(1 + p, 3) * 0.2 : 1 + Math.pow(1 - p, 3) * 0.2,
    telo: { tipo: "pieno", posizione: 0, opacita: p < 0 ? Math.pow(1 + p, 3) : Math.pow(1 - p, 2), tinta: "parola" },
  }),
} satisfies Transizione;
