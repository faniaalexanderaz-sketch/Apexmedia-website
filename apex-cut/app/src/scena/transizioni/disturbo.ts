import { culmine, type Transizione } from "./tipi";

/** Righe che scappano di lato come un segnale disturbato: sul taglio l'immagine e' irriconoscibile. */
export default {
  id: "disturbo", nome: "Disturbo", uso: "digitale",
  calcola: (p) => ({ filtro: { tipo: "disturbo", forza: culmine(p, 1.4) } }),
} satisfies Transizione;
