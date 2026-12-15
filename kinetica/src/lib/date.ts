// Date in formato locale YYYY-MM-DD: la demo lavora sull'ora del telefono di chi la apre.

const due = (n: number) => String(n).padStart(2, "0");

export function isoGiorno(d: Date): string {
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}
export function oggi(): string {
  return isoGiorno(new Date());
}
export function daIso(s: string): Date {
  const [y, m, g] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, g);
}
export function piuGiorni(s: string, n: number): string {
  const d = daIso(s);
  d.setDate(d.getDate() + n);
  return isoGiorno(d);
}
export function giorniTra(a: string, b: string): number {
  return Math.round((daIso(b).getTime() - daIso(a).getTime()) / 86400000);
}
/** 1 = lunedì … 7 = domenica */
export function giornoSettimana(s: string): number {
  const g = daIso(s).getDay();
  return g === 0 ? 7 : g;
}
export function lunediDi(s: string): string {
  return piuGiorni(s, 1 - giornoSettimana(s));
}
export function dataOra(data: string, ora: string): Date {
  const d = daIso(data);
  const [h, m] = ora.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}
export function mese(s: string): string {
  return s.slice(0, 7);
}
export function mesePrecedente(m: string, n = 1): string {
  const [y, mm] = m.split("-").map(Number);
  const d = new Date(y, mm - 1 - n, 1);
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}`;
}

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("it-IT", o);
const fGiorno = fmt({ weekday: "short", day: "numeric", month: "short" });
const fGiornoLungo = fmt({ weekday: "long", day: "numeric", month: "long" });
const fMese = fmt({ month: "long" });
const fMeseBreve = fmt({ month: "short" });
const fData = fmt({ day: "numeric", month: "short", year: "numeric" });

export const giornoBreve = (s: string) => fGiorno.format(daIso(s));
export const giornoLungo = (s: string) => fGiornoLungo.format(daIso(s));
export const nomeMese = (m: string) => fMese.format(daIso(m + "-01"));
export const meseBreve = (m: string) => fMeseBreve.format(daIso(m + "-01")).replace(".", "");
export const dataBreve = (s: string) => fData.format(daIso(s));

export function quando(iso: string): string {
  const d = new Date(iso);
  const g = isoGiorno(d);
  const t = `${due(d.getHours())}:${due(d.getMinutes())}`;
  const diff = giorniTra(g, oggi());
  if (diff === 0) return `oggi, ${t}`;
  if (diff === 1) return `ieri, ${t}`;
  return `${giornoBreve(g)}, ${t}`;
}

export const NOMI_GIORNI = ["", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
export const NOMI_GIORNI_BREVI = ["", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

export function finisce(ora: string, minuti: number): string {
  const [h, m] = ora.split(":").map(Number);
  const t = h * 60 + m + minuti;
  return `${due(Math.floor(t / 60))}:${due(t % 60)}`;
}

export const euro = (n: number, dec = 0) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
export const numero = (n: number, dec = 0) =>
  new Intl.NumberFormat("it-IT", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
