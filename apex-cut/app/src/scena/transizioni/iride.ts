import { teloPassa, type Transizione } from "./tipi";

/** Un cerchio pieno cresce dal centro fino a coprire tutto, poi si apre un foro sulla scena nuova. */
export default {
  id: "iride", nome: "Cerchio", uso: "forme",
  calcola: (p) => ({ telo: { tipo: "iride", posizione: teloPassa(p), opacita: 1, tinta: "parola" } }),
} satisfies Transizione;
