/** Ora di Alessandria (Europe/Rome), qualunque sia il fuso del browser o del server. */
export type OraRoma = { iso: string; anno: number; mese: number; giorno: number; dow: number; minuti: number; secondi: number };

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
  hourCycle: "h23",
});
const GG: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function oraRoma(d: Date = new Date()): OraRoma {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  const anno = +p.year, mese = +p.month, giorno = +p.day;
  return {
    iso: `${p.year}-${p.month}-${p.day}`,
    anno,
    mese,
    giorno,
    dow: GG[p.weekday],
    minuti: +p.hour * 60 + +p.minute,
    secondi: +p.second,
  };
}

/** "YYYY-MM-DD" → giorno della settimana (0 = domenica), senza fusi. */
export function dowISO(iso: string) {
  const [a, me, g] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, me - 1, g)).getUTCDay();
}

export function aggiungiGiorni(iso: string, n: number) {
  const [a, me, g] = iso.split("-").map(Number);
  const d = new Date(Date.UTC(a, me - 1, g + n));
  return d.toISOString().slice(0, 10);
}

/** Istante UTC di un orario locale di Roma (minuti dalla mezzanotte). */
export function romaAUtc(iso: string, minuti: number): Date {
  const [a, me, g] = iso.split("-").map(Number);
  const guess = Date.UTC(a, me - 1, g, Math.floor(minuti / 60), minuti % 60);
  // differenza tra l'orario che Roma mostra per "guess" e quello voluto
  const r = oraRoma(new Date(guess));
  const mostrato = Date.UTC(r.anno, r.mese - 1, r.giorno, Math.floor(r.minuti / 60), r.minuti % 60);
  return new Date(guess - (mostrato - guess));
}

export const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const nomeGiorno = (iso: string) => GIORNI[dowISO(iso)];
export function dataLunga(iso: string) {
  const [, me, g] = iso.split("-").map(Number);
  return `${nomeGiorno(iso)} ${g} ${MESI[me - 1]}`;
}
export function dataBreve(iso: string) {
  const [, me, g] = iso.split("-").map(Number);
  return `${g} ${MESI[me - 1].slice(0, 3)}`;
}
export const nomeMese = (m: number) => MESI[m - 1];

/** Millisecondi attuali: da usare nei gestori di eventi, non nel render. */
export const adesso = () => Date.now();
