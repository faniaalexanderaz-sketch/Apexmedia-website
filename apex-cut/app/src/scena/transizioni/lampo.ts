import { type Transizione } from "./tipi";

/** Un lampo bianco copre il taglio e si spegne. */
export default {
  id: "lampo", nome: "Lampo", uso: "luce",
  calcola: (p) => ({
    distanza: p < 0 ? 1 - Math.pow(1 + p, 3) * 0.12 : 1 + Math.pow(1 - p, 3) * 0.12,
    telo: { tipo: "pieno", posizione: 0, opacita: p < 0 ? Math.pow(1 + p, 3) : Math.pow(1 - p, 2), tinta: "bianco" },
  }),
} satisfies Transizione;
