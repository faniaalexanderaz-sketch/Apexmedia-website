// Spedizioni e sconti. Importi in centesimi.

export const SPEDIZIONE = {
  costo: 1200,
  gratisDa: 9000,
  /** giorni lavorativi minimi tra ordine e consegna */
  preavviso: 3,
  /** quante date di consegna proporre */
  date: 10,
  zona: "Italia",
} as const;

export const CASSA = {
  posti: 6,
  /** sconto in percentuale sulla cassa completa */
  sconto: 10,
} as const;

export const RITIRO = {
  testo: "In cantina, dal martedì alla domenica negli orari di apertura. Ti scriviamo quando è pronto.",
} as const;
