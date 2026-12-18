import { fromLocalInput } from "@/lib/format";

const TZ = "Europe/Rome";

/** Anno, mese (1-12) e giorno di oggi a Roma */
export function romeToday(): { y: number; m: number; d: number } {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: g("year"), m: g("month"), d: g("day") };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Inizio del mese (offset 0 = questo mese, -1 = mese scorso) a mezzanotte di Roma */
export function monthStart(offset = 0): Date {
  const { y, m } = romeToday();
  const total = y * 12 + (m - 1) + offset;
  const yy = Math.floor(total / 12);
  const mm = (total % 12) + 1;
  return fromLocalInput(`${yy}-${pad(mm)}-01T00:00`);
}

/** Mezzanotte di Roma del giorno "YYYY-MM-DD" */
export function dayStart(iso: string): Date {
  return fromLocalInput(`${iso}T00:00`);
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 86_400_000);
}

export function isoDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
}
