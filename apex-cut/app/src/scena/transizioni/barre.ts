import { teloPassa, type Transizione } from "./tipi";

/** Fasce orizzontali entrano alternate dai due lati, si chiudono e ripartono dall'altra parte. */
export default {
  id: "barre", nome: "Barre", uso: "forme",
  calcola: (p) => ({ telo: { tipo: "barre", posizione: teloPassa(p), opacita: 1, tinta: "parola" } }),
} satisfies Transizione;
