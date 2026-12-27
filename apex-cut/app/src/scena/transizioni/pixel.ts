import { culmine, type Transizione } from "./tipi";

/** L'immagine si sgrana in tessere sempre piu' grandi, cambia scena e torna nitida. */
export default {
  id: "pixel", nome: "Mosaico", uso: "digitale",
  calcola: (p) => ({ filtro: { tipo: "pixel", forza: culmine(p, 1.6) } }),
} satisfies Transizione;
