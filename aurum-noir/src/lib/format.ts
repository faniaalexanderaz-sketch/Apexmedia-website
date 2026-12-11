const intero = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const decimali = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 29000 -> "290 €", 3450 -> "34,50 €" */
export function euro(centesimi: number): string {
  return (centesimi % 100 === 0 ? intero : decimali).format(centesimi / 100);
}

/** Prezzo al kg arrotondato all'euro: "9.667 €/kg" */
export function alKg(centesimi: number, grammi: number): string | null {
  if (!grammi) return null;
  const kg = Math.round((centesimi / grammi) * 1000);
  return `${intero.format(Math.round(kg / 100))}/kg`;
}

export function dataLunga(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d, 12)),
  );
}

export function dataBreve(ymd: string): { giorno: string; numero: string; mese: string } {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("it-IT", { ...o, timeZone: "UTC" }).format(dt);
  return { giorno: f({ weekday: "short" }).replace(".", ""), numero: f({ day: "numeric" }), mese: f({ month: "short" }).replace(".", "") };
}
