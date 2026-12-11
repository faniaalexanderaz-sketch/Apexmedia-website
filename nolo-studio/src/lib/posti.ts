// Posti del mese e scadenza. I posti si cambiano da Vercel (poi Redeploy):
// NEXT_PUBLIC_POSTI_LIBERI (es. 2) e NEXT_PUBLIC_POSTI_TOTALI (es. 5).
// La scadenza è vera: la fine del mese corrente (ora italiana), poi riparte da sola.

const n = (v: string | undefined, d: number) => {
  const x = Number.parseInt(v ?? "", 10);
  return Number.isFinite(x) && x >= 0 ? x : d;
};

export const POSTI_TOTALI = n(process.env.NEXT_PUBLIC_POSTI_TOTALI, 5);
export const POSTI_LIBERI = Math.min(n(process.env.NEXT_PUBLIC_POSTI_LIBERI, 2), POSTI_TOTALI);

/** Mezzanotte (ora di Roma) del primo giorno del mese prossimo, in millisecondi. */
export function fineMese(ora = Date.now()): number {
  const parti = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "numeric" })
    .formatToParts(new Date(ora));
  const anno = Number(parti.find((p) => p.type === "year")!.value);
  const mese = Number(parti.find((p) => p.type === "month")!.value); // 1-12
  // Mezzanotte UTC del primo del mese dopo, poi tolgo lo scarto di Roma in quel momento
  const utc = Date.UTC(anno, mese, 1, 0, 0, 0);
  const roma = new Date(new Date(utc).toLocaleString("en-US", { timeZone: "Europe/Rome" })).getTime();
  const locale = new Date(new Date(utc).toLocaleString("en-US", { timeZone: "UTC" })).getTime();
  return utc - (roma - locale);
}

export function mancano(ora = Date.now()) {
  const ms = Math.max(0, fineMese(ora) - ora);
  const giorni = Math.floor(ms / 86_400_000);
  const ore = Math.floor((ms % 86_400_000) / 3_600_000);
  const minuti = Math.floor((ms % 3_600_000) / 60_000);
  const secondi = Math.floor((ms % 60_000) / 1000);
  return { giorni, ore, minuti, secondi };
}

export const testoPosti = () =>
  POSTI_LIBERI === 0 ? "Posti del mese finiti" : `${POSTI_LIBERI} su ${POSTI_TOTALI} posti liberi`;
