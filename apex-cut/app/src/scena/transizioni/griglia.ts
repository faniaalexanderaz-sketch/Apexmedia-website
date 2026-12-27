import { teloPassa, type Transizione } from "./tipi";

/** Tessere di carta crescono in diagonale fino a coprire tutto, poi si ritirano nello stesso ordine. */
export default {
  id: "griglia", nome: "Griglia", uso: "forme",
  calcola: (p) => ({ telo: { tipo: "griglia", posizione: teloPassa(p), opacita: 1, tinta: "carta" } }),
} satisfies Transizione;
