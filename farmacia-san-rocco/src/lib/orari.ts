import { FESTIVI, ORARI, SOLO_MATTINA, type Fascia, type Giorno } from "./dati";

/** Una data "di calendario" senza fuso: la usiamo per non impazzire con l'ora legale. */
export type Data = { y: number; m: number; d: number };

const FUSO = "Europe/Rome";

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** Ora attuale ad Alessandria, qualunque sia il fuso del visitatore. */
export function adesso(now = new Date()): { data: Data; minuti: number } {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: FUSO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const v = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { data: { y: v("year"), m: v("month"), d: v("day") }, minuti: v("hour") * 60 + v("minute") };
}

export const min = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const hhmm = (minuti: number) => `${Math.floor(minuti / 60)}:${String(minuti % 60).padStart(2, "0")}`;

const utc = (x: Data) => Date.UTC(x.y, x.m - 1, x.d);
export const giornoSettimana = (x: Data) => new Date(utc(x)).getUTCDay() as Giorno;
export function piuGiorni(x: Data, n: number): Data {
  const t = new Date(utc(x) + n * 86400000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
const mmdd = (x: Data) => `${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`;
export const chiave = (x: Data) => `${x.y}-${mmdd(x)}`;

/** Una domenica ogni quattro: turno festivo a rotazione con le farmacie del centro. */
export function diTurno(x: Data) {
  if (giornoSettimana(x) !== 0) return false;
  const settimane = Math.floor(utc(x) / 86400000 / 7);
  return settimane % 4 === 1;
}

export const ORARI_TURNO: Fascia[] = [{ da: "8:30", a: "12:30" }, { da: "15:30", a: "19:30" }];

export function festivo(x: Data) {
  return FESTIVI.includes(mmdd(x));
}

/** Fasce di apertura di un giorno preciso, con festivi, vigilie e turni. */
export function fasceDi(x: Data): Fascia[] {
  if (diTurno(x)) return ORARI_TURNO;
  if (festivo(x)) return [];
  const base = ORARI[giornoSettimana(x)];
  if (SOLO_MATTINA.includes(mmdd(x))) return base.slice(0, 1);
  return base;
}

export function nomeData(x: Data, oggi?: Data) {
  if (oggi && chiave(x) === chiave(oggi)) return "oggi";
  if (oggi && chiave(x) === chiave(piuGiorni(oggi, 1))) return "domani";
  return `${GIORNI[giornoSettimana(x)]} ${x.d} ${MESI[x.m - 1]}`;
}

export type Stato = { aperta: boolean; titolo: string; dettaglio: string };

/** "Aperta ora · Chiude alle 19:30" e varianti, calcolato sull'ora di Alessandria. */
export function statoApertura(now = new Date()): Stato {
  const { data, minuti } = adesso(now);
  const fasce = fasceDi(data);
  for (const f of fasce) {
    if (minuti >= min(f.da) && minuti < min(f.a)) {
      const manca = min(f.a) - minuti;
      return {
        aperta: true,
        titolo: diTurno(data) ? "Di turno oggi" : "Aperta ora",
        dettaglio: manca <= 30 ? `Chiude tra ${manca} min` : `Chiude alle ${f.a}`,
      };
    }
  }
  const dopo = fasce.find((f) => minuti < min(f.da));
  if (dopo) {
    const pausa = fasce.length > 1 && minuti >= min(fasce[0].a);
    return { aperta: false, titolo: pausa ? "Pausa pranzo" : "Chiusa ora", dettaglio: `Riapre alle ${dopo.da}` };
  }
  for (let i = 1; i <= 10; i++) {
    const g = piuGiorni(data, i);
    const f = fasceDi(g);
    if (f.length) {
      const quando = i === 1 ? "domani" : GIORNI[giornoSettimana(g)];
      return { aperta: false, titolo: "Chiusa ora", dettaglio: `Apre ${quando} alle ${f[0].da}` };
    }
  }
  return { aperta: false, titolo: "Chiusa ora", dettaglio: "Chiama per i turni" };
}

/** Le prossime domeniche di turno, da oggi in avanti. */
export function prossimiTurni(n = 3, now = new Date()): Data[] {
  const { data } = adesso(now);
  const out: Data[] = [];
  for (let i = 0; out.length < n && i < 120; i++) {
    const g = piuGiorni(data, i);
    if (diTurno(g)) out.push(g);
  }
  return out;
}
