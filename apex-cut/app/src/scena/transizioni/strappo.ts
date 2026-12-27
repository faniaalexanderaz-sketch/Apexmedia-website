import { teloPassa, type Transizione } from "./tipi";

/** Un foglio colorato attraversa di traverso, come una pagina strappata. */
export default {
  id: "strappo", nome: "Strappo di traverso", uso: "carta",
  calcola: (p) => ({ telo: { tipo: "diagonale", posizione: teloPassa(p), opacita: 1, tinta: "parola" } }),
} satisfies Transizione;
