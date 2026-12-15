/** Dati del locale (inventato). */
export const LOCALE = {
  nome: "Tondo",
  sottotitolo: "Pizza contemporanea",
  indirizzo: "Via dei Martiri 31",
  cap: "15121",
  citta: "Alessandria",
  telefono: "0131 000 231",
  telefonoHref: "tel:+390131000231",
  email: "ciao@tondo.example",
  /** Coordinate approssimative del centro di Alessandria (solo per schema.org). */
  geo: { lat: 44.9128, lng: 8.6147 },
};

/** Giorni: 0 = domenica … 6 = sabato. Orari in minuti dalla mezzanotte. null = chiuso. */
export const ORARI: Record<number, { apre: number; chiude: number } | null> = {
  0: { apre: 18 * 60 + 30, chiude: 23 * 60 },
  1: null,
  2: { apre: 18 * 60 + 30, chiude: 23 * 60 },
  3: { apre: 18 * 60 + 30, chiude: 23 * 60 },
  4: { apre: 18 * 60 + 30, chiude: 23 * 60 },
  5: { apre: 18 * 60 + 30, chiude: 23 * 60 + 30 },
  6: { apre: 18 * 60 + 30, chiude: 23 * 60 + 30 },
};

export const NOMI_GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];

/** Capienza del forno: pizze ogni fascia da 15 minuti. */
export const CAPIENZA_FORNO = 12;
export const DURATA_FASCIA = 15;
/** Ultimo ordine accettato: la fascia deve iniziare almeno così prima della chiusura. */
export const ULTIMA_FASCIA_PRIMA_DI_CHIUSURA = 15;

export const FAQ = [
  {
    d: "Fate pizze senza glutine?",
    r: "No. Usiamo una sola farina e la cucina non è certificata per celiaci: con la farina che vola non possiamo garantire niente, quindi preferiamo non provarci.",
  },
  {
    d: "Quanto ci mette la consegna?",
    r: "Dai 30 ai 55 minuti, dipende dalla zona: inserisci il CAP o il quartiere qui sopra e te lo diciamo. Il sabato tra le 20 e le 21 aggiungi un quarto d'ora, è l'ora di tutti.",
  },
  {
    d: "Posso ordinare per un orario preciso?",
    r: "Sì, a fasce di 15 minuti. Se una fascia è grigia vuol dire che il forno a quell'ora è già pieno: scegli quella dopo e arriva calda lo stesso.",
  },
  {
    d: "Come funzionano i timbri?",
    r: "Ogni pizza ordinata online vale un timbro. Al decimo ti diamo un codice per una pizza gratis, da usare alla cassa del sito. I fritti e le bibite non contano, le pizze gratis nemmeno.",
  },
  {
    d: "Si paga online?",
    r: "Puoi pagare in contanti o con carta alla consegna (il rider ha il POS). Il pagamento online arriverà, per ora no.",
  },
];
