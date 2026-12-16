// Date come stringhe "AAAA-MM-GG" e calcoli in UTC: niente sorprese con i fusi orari.

export type ISO = string;

export const daISO = (s: ISO) => {
  const [a, m, g] = s.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, g));
};

export const aISO = (d: Date): ISO => d.toISOString().slice(0, 10);

export const aggiungi = (s: ISO, giorni: number): ISO => {
  const d = daISO(s);
  d.setUTCDate(d.getUTCDate() + giorni);
  return aISO(d);
};

export const differenza = (da: ISO, a: ISO) => Math.round((daISO(a).getTime() - daISO(da).getTime()) / 86400000);

/** Le notti di un soggiorno: dalla data di arrivo al giorno prima della partenza. */
export const notti = (arrivo: ISO, partenza: ISO): ISO[] => {
  const n = differenza(arrivo, partenza);
  return Array.from({ length: Math.max(0, n) }, (_, i) => aggiungi(arrivo, i));
};

/** 0 = domenica … 6 = sabato */
export const giornoSettimana = (s: ISO) => daISO(s).getUTCDay();

/** Oggi nel fuso di Alessandria. */
export const oggi = (): ISO => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return p;
};

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];

export const nomeMese = (m: number) => MESI[m];
export const giornoBreve = (g: number) => GIORNI_BREVI[g];

/** "ven 18 dicembre" */
export const dataBreve = (s: ISO) => {
  const d = daISO(s);
  return `${GIORNI_BREVI[d.getUTCDay()]} ${d.getUTCDate()} ${MESI[d.getUTCMonth()]}`;
};

/** "venerdì 18 dicembre 2026" */
export const dataLunga = (s: ISO) => {
  const d = daISO(s);
  return `${GIORNI[d.getUTCDay()]} ${d.getUTCDate()} ${MESI[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** Pasqua (algoritmo di Meeus/Jones/Butcher). */
export const pasqua = (anno: number): ISO => {
  const a = anno % 19;
  const b = Math.floor(anno / 100);
  const c = anno % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31);
  const giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return aISO(new Date(Date.UTC(anno, mese - 1, giorno)));
};
