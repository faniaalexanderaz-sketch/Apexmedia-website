import { teloPassa, type Transizione } from "./tipi";

/** Una tendina di carta attraversa di lato, copre tutto e prosegue scoprendo la scena nuova. */
export default {
  id: "tendina", nome: "Tendina di lato", uso: "carta",
  calcola: (p) => ({ telo: { tipo: "laterale", posizione: teloPassa(p), opacita: 1, tinta: "carta" } }),
} satisfies Transizione;
