// Date e ore sempre nel fuso di Alessandria (Europe/Rome).
const TZ = "Europe/Rome";

export type Giorno = { iso: string; dow: number; d: number; m: number; y: number };

export function oggiRoma(ora = new Date()): Giorno {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(ora);
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  const y = +get("year"), m = +get("month"), d = +get("day");
  return giornoDa(y, m, d);
}

export function giornoDa(y: number, m: number, d: number): Giorno {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return { iso: dt.toISOString().slice(0, 10), dow: dt.getUTCDay(), d: dt.getUTCDate(), m: dt.getUTCMonth() + 1, y: dt.getUTCFullYear() };
}

export function aggiungi(g: Giorno, n: number): Giorno {
  const dt = new Date(Date.UTC(g.y, g.m - 1, g.d + n));
  return giornoDa(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/** Offset di Roma in minuti per un istante (60 d'inverno, 120 d'estate). */
function offsetRoma(utcMs: number) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(utcMs));
  const g = (t: string) => +p.find((x) => x.type === t)!.value;
  const comeUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"));
  return Math.round((comeUtc - utcMs) / 60000);
}

/** Istante (ms) di un'ora "HH:MM" di Roma in un certo giorno. */
export function istante(g: Giorno, ora: string) {
  const [h, mi] = ora.split(":").map(Number);
  const guess = Date.UTC(g.y, g.m - 1, g.d, h, mi);
  return guess - offsetRoma(guess) * 60000;
}

const GG = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
const GG_LUNGO = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const MESI_LUNGO = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

export const nomeGiorno = (g: Giorno) => GG[g.dow];
export const nomeGiornoLungo = (g: Giorno) => GG_LUNGO[g.dow];
export const nomeMese = (g: Giorno) => MESI[g.m - 1];
export const dataLunga = (g: Giorno) => `${GG_LUNGO[g.dow]} ${g.d} ${MESI_LUNGO[g.m - 1]}`;
export const euro = (cent: number) => `${(cent / 100).toLocaleString("it-IT", { minimumFractionDigits: cent % 100 ? 2 : 0 })}\u00a0€`;
