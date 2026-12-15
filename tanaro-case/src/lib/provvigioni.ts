import type { Impostazioni, Immobile } from "./tipi";

/** Provvigione dell'agenzia su un valore, IVA esclusa: acquirente + venditore, o mensilità per gli affitti. */
export function provvigione(valore: number, contratto: Immobile["contratto"], imp: Impostazioni) {
  if (contratto === "affitto") return Math.round(valore * imp.mensilitaAffitto);
  return Math.round((valore * (imp.provvigioneAcquirente + imp.provvigioneVenditore)) / 100);
}

/** Solo lato acquirente (quello che si scrive nella proposta). */
export const provvigioneAcquirente = (valore: number, imp: Impostazioni) => Math.round((valore * imp.provvigioneAcquirente) / 100);
export const conIva = (n: number, imp: Impostazioni) => Math.round(n * (1 + imp.iva / 100));
