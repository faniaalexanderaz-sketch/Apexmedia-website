// Regole di prezzo di Palazzo Gaia (inventate per la demo). Importi in euro interi.

/** Moltiplicatore per mese (0 = gennaio). Alta stagione: primavera e settembre-ottobre. */
export const STAGIONE: { mese: number; k: number; nome: string }[] = [
  { mese: 0, k: 0.85, nome: "Bassa" },
  { mese: 1, k: 0.85, nome: "Bassa" },
  { mese: 2, k: 0.95, nome: "Media" },
  { mese: 3, k: 1.1, nome: "Alta" },
  { mese: 4, k: 1.15, nome: "Alta" },
  { mese: 5, k: 1.1, nome: "Alta" },
  { mese: 6, k: 1.0, nome: "Media" },
  { mese: 7, k: 0.9, nome: "Bassa" },
  { mese: 8, k: 1.15, nome: "Alta" },
  { mese: 9, k: 1.1, nome: "Alta" },
  { mese: 10, k: 0.9, nome: "Bassa" },
  { mese: 11, k: 1.0, nome: "Media" },
];

/** Notti di venerdì e sabato. */
export const WEEKEND = 1.18;
/** Notte che precede un festivo (e notte di Capodanno). */
export const PREFESTIVO = 1.22;
/** Notti di un weekend di fiera: prezzo più alto e minimo di notti. */
export const FIERA = 1.3;
export const MIN_NOTTI_FIERA = 2;

/** Weekend di fiera: venerdì → domenica (le notti di venerdì e sabato). */
export const FIERE: { nome: string; da: string; a: string }[] = [
  { nome: "Mercatino di Natale in Piazza della Libertà", da: "2026-12-18", a: "2026-12-20" },
  { nome: "Fiera d'inverno dell'antiquariato", da: "2027-01-29", a: "2027-01-31" },
  { nome: "Fiera di San Giorgio", da: "2027-04-23", a: "2027-04-25" },
  { nome: "Fiera di maggio", da: "2027-05-14", a: "2027-05-16" },
  { nome: "Vendemmia in Monferrato", da: "2027-09-24", a: "2027-09-26" },
  { nome: "Festa di San Baudolino", da: "2027-11-05", a: "2027-11-07" },
  { nome: "Mercatino di Natale in Piazza della Libertà", da: "2027-12-17", a: "2027-12-19" },
];

/** Festivi nazionali fissi (MM-GG). Pasquetta si calcola. */
export const FESTIVI_FISSI = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];

/** Ospiti oltre i due adulti inclusi nel prezzo, a notte. */
export const SUPPLEMENTI = {
  adultoExtra: 45, // dai 12 anni
  bambino: 25, // da 3 a 11 anni, letto aggiunto
  piccolo: 0, // fino a 2 anni, culla gratuita
};

export type IdTariffa = "flessibile" | "nonrimborsabile";

export const TARIFFE: { id: IdTariffa; nome: string; sconto: number; riga: string; dettagli: string[] }[] = [
  {
    id: "flessibile",
    nome: "Flessibile",
    sconto: 0,
    riga: "Cancelli gratis fino a 48 ore prima. Paghi in hotel.",
    dettagli: [
      "Cancellazione gratuita fino a 48 ore prima dell'arrivo",
      "Dopo, o se non arrivi, paghi la prima notte",
      "Il conto si salda in hotel, alla partenza",
    ],
  },
  {
    id: "nonrimborsabile",
    nome: "Non rimborsabile",
    sconto: 0.12,
    riga: "12% in meno. Paghi subito, non si cancella.",
    dettagli: [
      "12% in meno su tutte le notti",
      "Si paga al momento della prenotazione",
      "Date non modificabili, nessun rimborso",
    ],
  },
];

export type IdExtra = "colazioneCamera" | "parcheggio" | "arrivoTardivo" | "vino";

export const EXTRA: { id: IdExtra; nome: string; dettaglio: string; prezzo: number; per: "persona-notte" | "notte" | "soggiorno" }[] = [
  {
    id: "colazioneCamera",
    nome: "Colazione in camera",
    dettaglio: "Al posto del cortile, sul vassoio, all'ora che ci dici la sera prima.",
    prezzo: 9,
    per: "persona-notte",
  },
  {
    id: "parcheggio",
    nome: "Parcheggio convenzionato",
    dettaglio: "Autorimessa coperta a 200 metri, in Via Plana. Ti accompagniamo noi la prima volta.",
    prezzo: 16,
    per: "notte",
  },
  {
    id: "arrivoTardivo",
    nome: "Arrivo dopo le 23",
    dettaglio: "Il portiere di notte ti aspetta fino alle 2 con la chiave e una tisana.",
    prezzo: 20,
    per: "soggiorno",
  },
  {
    id: "vino",
    nome: "Una bottiglia di Barbera del Monferrato",
    dettaglio: "Di una piccola cantina di Vignale, in camera all'arrivo con due bicchieri.",
    prezzo: 26,
    per: "soggiorno",
  },
];

/** Tassa di soggiorno del Comune: a parte, si paga in hotel. */
export const TASSA = { perNotte: 2.5, etaMinima: 14, notteMassime: 7 };
