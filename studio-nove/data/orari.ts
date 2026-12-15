// Orari del salone. Giorni: 0 = domenica … 6 = sabato.

export type Fascia = { da: string; a: string };

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** Apertura del salone (null = chiuso). */
export const ORARI: Record<number, Fascia | null> = {
  0: null,
  1: null,
  2: { da: "09:00", a: "19:00" },
  3: { da: "09:00", a: "19:00" },
  4: { da: "09:00", a: "21:00" },
  5: { da: "09:00", a: "19:00" },
  6: { da: "09:00", a: "19:00" },
};

export const ORARI_CARTELLO = [
  { giorni: "Martedì, mercoledì", ore: "9 – 19" },
  { giorni: "Giovedì", ore: "9 – 21", nota: "sera lunga" },
  { giorni: "Venerdì, sabato", ore: "9 – 19" },
  { giorni: "Domenica, lunedì", ore: "chiuso" },
];

/** Chiusure straordinarie (YYYY-MM-DD). */
export const CHIUSURE: string[] = ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"];

/** Passo dell'agenda in minuti. */
export const PASSO = 15;
/** Oggi si prenota da adesso + questo margine. */
export const PREAVVISO = 60;
/** Il test di sensibilità va fatto almeno 48 ore prima del colore. */
export const ORE_TEST = 48;
/** Si sposta o si cancella gratis fino a 24 ore prima. */
export const ORE_CANCELLAZIONE = 24;
