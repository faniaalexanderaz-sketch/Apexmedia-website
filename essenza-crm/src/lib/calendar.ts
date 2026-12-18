/* Date di calendario come stringhe "YYYY-MM-DD" (giorni di Roma), senza fusi orari di mezzo. */

const pad = (n: number) => String(n).padStart(2, "0");
const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const fmt = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export function isIsoDay(s: string | undefined | null): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parse(s).getTime());
}

export function addDaysIso(iso: string, n: number): string {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return fmt(d);
}

export function addMonthsIso(iso: string, n: number): string {
  const d = parse(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return fmt(d);
}

/** Lunedì della settimana */
export function weekStartIso(iso: string): string {
  const dow = (parse(iso).getUTCDay() + 6) % 7; // 0 = lunedì
  return addDaysIso(iso, -dow);
}

export function monthStartIso(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

/** 0 = lunedì … 6 = domenica */
export function weekdayIndex(iso: string): number {
  return (parse(iso).getUTCDay() + 6) % 7;
}

export function daysInMonth(iso: string): number {
  const d = parse(iso);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
}
