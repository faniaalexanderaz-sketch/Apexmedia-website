/* Data di arrivo stimata: la spedizione impiega 48/72 ore lavorative dall'ordine.
   Si contano i giorni dal lunedì al venerdì, saltando le feste nazionali. È una stima, non una promessa. */

function pasqua(anno: number): Date {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(anno, mese - 1, giorno));
}
const FISSE = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];

function festivo(d: Date): boolean {
  const g = d.getUTCDay();
  if (g === 0 || g === 6) return true;
  const chiave = d.toISOString().slice(5, 10);
  if (FISSE.includes(chiave)) return true;
  const lunedi = new Date(pasqua(d.getUTCFullYear()).getTime() + 86400000);
  return lunedi.toISOString().slice(0, 10) === d.toISOString().slice(0, 10);
}
function piuLavorativi(da: Date, n: number): Date {
  const d = new Date(da.getTime());
  while (n > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (!festivo(d)) n--;
  }
  return d;
}

/** Intervallo di arrivo stimato per un ordine fatto adesso (giorni di calendario italiani). */
export function arrivoStimato(ora = new Date()): { dal: Date; al: Date } {
  const oggi = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(ora);
  const partenza = new Date(oggi + "T12:00:00Z");
  return { dal: piuLavorativi(partenza, 2), al: piuLavorativi(partenza, 3) };
}
