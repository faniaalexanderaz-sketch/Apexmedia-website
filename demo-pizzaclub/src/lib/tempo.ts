/* Tutte le date sono giorni italiani "AAAA-MM-GG"; gli istanti sono ISO in UTC. */

export function adesso(): Date {
  // Solo per le prove in locale: ORA_FINTA=2027-01-07T10:30:00+01:00
  if (process.env.ORA_FINTA && !process.env.VERCEL) return new Date(process.env.ORA_FINTA);
  return new Date();
}

const fmt = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});
const roma = (d: Date) => fmt.format(d); // "2026-12-31 23:05:10"

export const giornoDi = (d: Date) => roma(d).slice(0, 10);
export const oraDi = (d: Date) => roma(d).slice(11, 16);
export const oggi = () => giornoDi(adesso());

export function piuGiorni(g: string, n: number): string {
  const d = new Date(g + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const giorniTra = (a: string, b: string) =>
  Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);

const scarti = new Map<string, number>();
/** Giorno e ora italiani in istante ISO, ora legale compresa */
export function istante(g: string, ora: string): string {
  const base = Date.parse(`${g}T${ora.length === 5 ? ora : "00:00"}:00Z`);
  let s = scarti.get(g);
  if (s === undefined) {
    const mezzogiorno = Date.parse(`${g}T12:00:00Z`);
    s = Date.parse(roma(new Date(mezzogiorno)).replace(" ", "T") + "Z") - mezzogiorno;
    scarti.set(g, s);
  }
  return new Date(base - s).toISOString();
}

const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const nomeGiorno = (n: number) => GIORNI[n];
export const nomeMese = (m: number) => MESI[m - 1];
const dow = (g: string) => new Date(g + "T12:00:00Z").getUTCDay();
/** "giovedì 7 gennaio" */
export const giornoLungo = (g: string) => `${GIORNI[dow(g)]} ${Number(g.slice(8))} ${MESI[Number(g.slice(5, 7)) - 1]}`;
/** "7 gen" */
export const giornoCorto = (g: string) => `${Number(g.slice(8))} ${MESI[Number(g.slice(5, 7)) - 1].slice(0, 3)}`;
export const inizialeGiorno = (g: string) => GIORNI[dow(g)].slice(0, 3);

export const intero = (n: number) => new Intl.NumberFormat("it-IT", { useGrouping: "always" } as Intl.NumberFormatOptions).format(n);
export const euro = (cent: number) =>
  new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" } as Intl.NumberFormatOptions).format(cent / 100) + " €";
export const euroTondi = (cent: number) => intero(Math.round(cent / 100)) + " €";
export const percento = (x: number) => `${Math.round(x * 100)}%`;

export function quantoFa(iso: string, ora: Date): string {
  const m = Math.max(0, Math.round((ora.getTime() - Date.parse(iso)) / 60000));
  if (m < 1) return "adesso";
  if (m < 60) return `${m} min fa`;
  const g = giorniTra(giornoDi(new Date(iso)), giornoDi(ora));
  if (g === 0) return `oggi alle ${oraDi(new Date(iso))}`;
  if (g === 1) return "ieri";
  if (g < 45) return `${g} giorni fa`;
  return giornoCorto(giornoDi(new Date(iso)));
}
export function ultimaVisita(g: string | null, og: string): string {
  if (!g) return "Mai venuto";
  const n = giorniTra(g, og);
  return n <= 0 ? "Oggi" : n === 1 ? "Ieri" : `${n} giorni fa`;
}
