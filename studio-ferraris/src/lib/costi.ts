import { ONERI } from "@data/costi";

/** Arrotonda al centesimo lavorando in centesimi interi. */
const cent = (euro: number) => Math.round(euro * 100);

export type Scomposizione = { compenso: number; speseGenerali: number; cassa: number; iva: number; totale: number };

/** Dal compenso alla cifra finale: spese generali 15%, poi CPA 4% su compenso+spese, poi IVA 22% su tutto. Valori in centesimi. */
export function conOneri(compensoEuro: number): Scomposizione {
  const compenso = cent(compensoEuro);
  const speseGenerali = Math.round(compenso * ONERI.speseGenerali);
  const cassa = Math.round((compenso + speseGenerali) * ONERI.cassa);
  const iva = Math.round((compenso + speseGenerali + cassa) * ONERI.iva);
  return { compenso, speseGenerali, cassa, iva, totale: compenso + speseGenerali + cassa + iva };
}

const fmt0 = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" });
const fmt2 = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

/** "1.459 €" (centesimi in ingresso). */
export const euro = (centesimi: number) => `${fmt0.format(Math.round(centesimi / 100))} €`;
/** "1.459,12 €" (centesimi in ingresso). */
export const euroEsatti = (centesimi: number) => `${fmt2.format(centesimi / 100)} €`;
/** Per gli importi interi in euro dei dati. */
export const euroInteri = (e: number) => `${fmt0.format(e)} €`;
