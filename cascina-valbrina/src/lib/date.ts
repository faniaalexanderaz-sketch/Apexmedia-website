// Date come stringhe "AAAA-MM-GG", sempre nel fuso di Roma.

export type Giorno = string;

const pad = (n: number) => String(n).padStart(2, "0");

export const fmt = (a: number, m: number, g: number): Giorno => `${a}-${pad(m)}-${pad(g)}`;

export function parti(d: Giorno) {
  const [a, m, g] = d.split("-").map(Number);
  return { a, m, g };
}

/** 0 = domenica */
export function giornoSettimana(d: Giorno) {
  const { a, m, g } = parti(d);
  return new Date(Date.UTC(a, m - 1, g)).getUTCDay();
}

export function aggiungiGiorni(d: Giorno, n: number): Giorno {
  const { a, m, g } = parti(d);
  const x = new Date(Date.UTC(a, m - 1, g + n));
  return fmt(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
}

export function oggiRoma(ora = new Date()): Giorno {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(ora);
  return p;
}

export const giorniNelMese = (a: number, m: number) => new Date(Date.UTC(a, m, 0)).getUTCDate();

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];

export const nomeMese = (m: number) => MESI[m - 1];
export const nomeGiorno = (d: Giorno) => GIORNI[giornoSettimana(d)];

/** "sabato 15 maggio 2027" */
export function dataLunga(d: Giorno, anno = true) {
  const { a, m, g } = parti(d);
  return `${nomeGiorno(d)} ${g} ${nomeMese(m)}${anno ? ` ${a}` : ""}`;
}

/** Converte un'ora di Roma in un istante UTC (tiene conto dell'ora legale). */
export function romaToUtc(d: Giorno, ora: string): Date {
  const { a, m, g } = parti(d);
  const [h, mi] = ora.split(":").map(Number);
  const ipotesi = Date.UTC(a, m - 1, g, h, mi);
  const scarto = (t: number) => {
    const f = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Rome", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(new Date(t));
    const v = (k: string) => Number(f.find((p) => p.type === k)!.value);
    return Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute")) - t;
  };
  let t = ipotesi - scarto(ipotesi);
  t = ipotesi - scarto(t);
  return new Date(t);
}

/** Prima lettera maiuscola: "Sabato 15 maggio" (il CSS capitalize farebbe "Maggio"). */
export const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
