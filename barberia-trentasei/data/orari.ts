// Orari della bottega e turni dei barbieri. Giorni: 0 = domenica … 6 = sabato.

export type Fascia = { da: string; a: string };

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** Apertura della bottega (null = chiuso). */
export const ORARI: Record<number, Fascia | null> = {
  0: null,
  1: null,
  2: { da: "09:00", a: "19:30" },
  3: { da: "09:00", a: "19:30" },
  4: { da: "09:00", a: "21:00" },
  5: { da: "09:00", a: "19:30" },
  6: { da: "09:00", a: "19:30" },
};

/** Righe per la tabella degli orari (raggruppate come sul cartello in vetrina). */
export const ORARI_CARTELLO = [
  { giorni: "Martedì e mercoledì", ore: "9:00 – 19:30" },
  { giorni: "Giovedì", ore: "9:00 – 21:00", nota: "la sera lunga" },
  { giorni: "Venerdì e sabato", ore: "9:00 – 19:30" },
  { giorni: "Domenica e lunedì", ore: "chiuso" },
];

/** Giorni di chiusura straordinaria (YYYY-MM-DD). */
export const CHIUSURE: string[] = ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"];

/** Passo del calendario in minuti. */
export const PASSO = 15;
/** Oggi si può prenotare solo da adesso + questo margine. */
export const PREAVVISO = 30;
