// Date in ora locale (il negozio è ad Alessandria: il browser della cassa è sull'ora italiana).

const due = (n: number) => String(n).padStart(2, "0");

export function isoData(d: Date): string {
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}

export function oggi(): string {
  return isoData(new Date());
}

export function daIso(s: string): Date {
  const [a, m, g] = s.slice(0, 10).split("-").map(Number);
  return new Date(a, m - 1, g, 12, 0, 0);
}

export function piuGiorni(s: string, n: number): string {
  const d = daIso(s);
  d.setDate(d.getDate() + n);
  return isoData(d);
}

export function fineMese(s: string): string {
  const d = daIso(s);
  return isoData(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
}

/** Scadenza "a N giorni data fattura fine mese" (es. 30 gg d.f.f.m.). */
export function scadenzaFineMese(data: string, giorni: number): string {
  return fineMese(piuGiorni(data, giorni));
}

export function giorniTra(da: string, a: string): number {
  return Math.round((daIso(a).getTime() - daIso(da).getTime()) / 86400000);
}

export function dataBreve(s: string): string {
  return daIso(s).toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function dataLunga(s: string): string {
  return daIso(s).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function dataGiornoMese(s: string): string {
  return daIso(s).toLocaleDateString("it-IT", { day: "numeric", month: "short" });
}

export function ora(iso: string): string {
  return new Date(iso).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}

export function meseAnno(ym: string): string {
  const [a, m] = ym.split("-").map(Number);
  const t = new Date(a, m - 1, 1).toLocaleDateString("it-IT", { month: "long", year: "numeric" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Giorno della settimana con lunedì = 0. */
export function giornoSettimana(s: string): number {
  return (daIso(s).getDay() + 6) % 7;
}

export const GIORNI_BREVI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
