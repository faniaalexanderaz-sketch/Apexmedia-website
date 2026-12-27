import { teloPassa, type Transizione } from "./tipi";

/** Una striscia di carta sale, copre tutto e prosegue scoprendo la scena nuova. */
export default {
  id: "sipario", nome: "Striscia di carta", uso: "carta",
  calcola: (p) => ({ telo: { tipo: "sale", posizione: teloPassa(p), opacita: 1, tinta: "carta" } }),
} satisfies Transizione;
