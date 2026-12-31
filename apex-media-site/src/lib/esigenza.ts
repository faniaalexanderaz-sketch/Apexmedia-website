import type { EsigenzaId } from "@/data/videocall";

/** Servizi e test dicono al modulo di prenotazione di cosa c'è bisogno (lo ascolta components/prenota/Prenota.tsx). */
export const EVENTO_ESIGENZA = "apex-esigenza";
export type DettaglioEsigenza = { esigenze: EsigenzaId[]; nota?: string };

export function segnaEsigenze(esigenze: EsigenzaId[], nota = "") {
  window.dispatchEvent(new CustomEvent<DettaglioEsigenza>(EVENTO_ESIGENZA, { detail: { esigenze, nota } }));
}
