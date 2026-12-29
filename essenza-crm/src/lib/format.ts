import type { LangMode } from "./enums";

/* In doppia lingua date e importi si scrivono una volta sola, in formato cinese. */
const isIt = (mode: LangMode) => mode === "it";

const TZ = "Europe/Rome";

function toDate(d: Date | string | null | undefined): Date | null {
  if (!d) return null;
  if (d instanceof Date) return d;
  // "2026-12-18" (date senza ora): mezzogiorno per non scivolare di giorno col fuso
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return new Date(`${d}T12:00:00`);
  return new Date(d);
}

/** 2026年12月18日 · 18/12/2026 */
export function fmtDate(d: Date | string | null | undefined, mode: LangMode): string {
  const x = toDate(d);
  if (!x) return "";
  if (isIt(mode)) return new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "numeric", year: "numeric", timeZone: TZ }).format(x);
  return new Intl.DateTimeFormat("zh-CN", { day: "numeric", month: "numeric", year: "numeric", timeZone: TZ }).formatToParts(x).reduce((s, p) => {
    if (p.type === "year") return s + p.value + "年";
    if (p.type === "month") return s + p.value + "月";
    if (p.type === "day") return s + p.value + "日";
    return s;
  }, "");
}

/** 12月18日 · 18/12 */
export function fmtDayMonth(d: Date | string | null | undefined, mode: LangMode): string {
  const x = toDate(d);
  if (!x) return "";
  const parts = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "numeric", timeZone: TZ }).formatToParts(x);
  const day = parts.find((p) => p.type === "day")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  return isIt(mode) ? `${day}/${month}` : `${month}月${day}日`;
}

export function fmtTime(d: Date | string | null | undefined): string {
  const x = toDate(d);
  if (!x) return "";
  return new Intl.DateTimeFormat("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(x);
}

export function fmtDateTime(d: Date | string | null | undefined, mode: LangMode): string {
  const x = toDate(d);
  if (!x) return "";
  return `${fmtDate(x, mode)} ${fmtTime(x)}`;
}

/** € 45,00 (italiano) · €45.00 (cinese) */
const ALWAYS = "always" as unknown as boolean;

export function fmtMoney(cents: number | null | undefined, mode: LangMode, opts: { decimals?: boolean } = {}): string {
  const v = (cents ?? 0) / 100;
  const dec = opts.decimals === false ? 0 : 2;
  // "always": in italiano Intl non separa le migliaia sotto 10.000 (4415 → 4.415)
  if (isIt(mode)) return `€ ${new Intl.NumberFormat("it-IT", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: ALWAYS }).format(v)}`;
  return `€${new Intl.NumberFormat("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v)}`;
}

export function fmtNumber(n: number, mode: LangMode): string {
  return new Intl.NumberFormat(isIt(mode) ? "it-IT" : "en-US", { useGrouping: ALWAYS }).format(n);
}

export function fmtPercent(n: number, mode: LangMode): string {
  return `${new Intl.NumberFormat(isIt(mode) ? "it-IT" : "en-US", { maximumFractionDigits: 0 }).format(n)}%`;
}

/** Parse "45", "45,5", "45.50", "€ 45,00" → centesimi */
export function parseMoney(s: string): number | null {
  const t = s.replace(/[€\s]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

/** Data di oggi a Roma, "YYYY-MM-DD" */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

/** Valore per <input type="datetime-local"> nell'ora di Roma */
export function toLocalInput(d: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "00";
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
}

/** Da <input type="datetime-local"> (ora di Roma) a Date */
export function fromLocalInput(s: string): Date {
  const [d, t] = s.split("T");
  const guess = new Date(`${d}T${t}:00Z`);
  // differenza tra UTC e Roma in quel momento
  const rome = new Date(guess.toLocaleString("en-US", { timeZone: TZ }));
  const utc = new Date(guess.toLocaleString("en-US", { timeZone: "UTC" }));
  return new Date(guess.getTime() - (rome.getTime() - utc.getTime()));
}

export function daysBetween(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / 86_400_000);
}

/** 2026年12月 · dicembre 2026 */
export function fmtMonthYear(d: Date | string | null | undefined, mode: LangMode): string {
  const x = toDate(d);
  if (!x) return "";
  if (isIt(mode)) return new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric", timeZone: TZ }).format(x);
  return new Intl.DateTimeFormat("zh-CN", { month: "numeric", year: "numeric", timeZone: TZ }).formatToParts(x).reduce((s, p) => {
    if (p.type === "year") return s + p.value + "年";
    if (p.type === "month") return s + p.value + "月";
    return s;
  }, "");
}

/** 12月18日 周五 · ven 18/12 */
export function fmtDayLabel(d: Date | string | null | undefined, mode: LangMode): string {
  const x = toDate(d);
  if (!x) return "";
  if (isIt(mode)) return new Intl.DateTimeFormat("it-IT", { weekday: "short", day: "numeric", month: "numeric", timeZone: TZ }).format(x);
  return `${fmtDayMonth(x, mode)} ${new Intl.DateTimeFormat("zh-CN", { weekday: "short", timeZone: TZ }).format(x)}`;
}
