/** Parametri indicativi del calcolatore. Esempio a scopo illustrativo, non costituisce offerta. */
export const TASSI = {
  fisso: { tan: 3.2, nota: "Resta uguale per tutta la durata." },
  variabile: { tan: 2.85, nota: "Segue l'Euribor a 3 mesi (2,05%) più uno spread dello 0,80%: la rata può cambiare." },
} as const;

export const COSTI = {
  istruttoriaPerc: 0.5,
  istruttoriaMin: 500,
  istruttoriaMax: 1500,
  perizia: 300,
  incassoRata: 1.5,
};

/** Mutuo Primo Passo: sotto i 36 anni, prima casa. */
export const PRIMO_PASSO = { sconto: 0.3, etaMax: 35 };

export const LIMITI = {
  importoMin: 30000,
  importoMax: 600000,
  anniMin: 10,
  anniMax: 30,
  ltvMax: 80,
};

export const GLOSSARIO: { termine: string; spiegazione: string }[] = [
  { termine: "TAN", spiegazione: "Tasso annuo nominale: il prezzo del denaro prestato, senza le spese. Serve a calcolare gli interessi della rata." },
  { termine: "TAEG", spiegazione: "Tasso annuo effettivo globale: il costo totale del mutuo in un anno, spese comprese (istruttoria, perizia, incasso rata). È il numero giusto per confrontare due offerte." },
  { termine: "Spread", spiegazione: "La parte del tasso variabile decisa dalla banca. Si somma all'Euribor e non cambia nel tempo." },
  { termine: "LTV", spiegazione: "Loan to value: quanta parte del valore della casa chiedi in prestito. Con un LTV fino all'80% di solito si ottengono condizioni migliori." },
  { termine: "Istruttoria", spiegazione: "Il lavoro della banca per valutare la richiesta: si paga una volta sola, all'inizio." },
];
