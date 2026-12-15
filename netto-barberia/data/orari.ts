// Orari della bottega e regole dell'agenda. Giorni: 0 = domenica … 6 = sabato.

export type Fascia = { da: string; a: string };

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** Apertura della bottega (null = chiuso). */
export const ORARI: Record<number, Fascia | null> = {
  0: null,
  1: null,
  2: { da: "09:30", a: "19:30" },
  3: { da: "09:30", a: "19:30" },
  4: { da: "09:30", a: "19:30" },
  5: { da: "09:30", a: "19:30" },
  6: { da: "09:00", a: "18:00" },
};

/** Righe per la tabella degli orari. `giorni` = numeri dei giorni coperti dalla riga. */
export const ORARI_TABELLA = [
  { etichetta: "Martedì – venerdì", ore: "9:30 – 19:30", giorni: [2, 3, 4, 5] },
  { etichetta: "Sabato", ore: "9:00 – 18:00", giorni: [6] },
  { etichetta: "Domenica e lunedì", ore: "Chiuso", giorni: [0, 1] },
];

/** Chiusure straordinarie (YYYY-MM-DD). */
export const CHIUSURE: string[] = ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"];

/** Passo del calendario in minuti. */
export const PASSO = 15;
/** Oggi si può prenotare solo da adesso + questo margine. */
export const PREAVVISO = 30;
