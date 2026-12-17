import { TAPPE } from "@data/tappe";

/** Data locale da "AAAA-MM-GG", senza passare dal fuso UTC. */
export function dataDa(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d : null;
}

export function isoDi(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Mesi compiuti tra la nascita e oggi. */
export function mesiCompiuti(nascita: Date, oggi: Date): number {
  let mesi = (oggi.getFullYear() - nascita.getFullYear()) * 12 + (oggi.getMonth() - nascita.getMonth());
  if (oggi.getDate() < nascita.getDate()) mesi -= 1;
  return Math.max(0, mesi);
}

export function etaTesto(mesi: number): string {
  if (mesi < 1) return "meno di un mese";
  const anni = Math.floor(mesi / 12);
  const resto = mesi % 12;
  const m = resto === 1 ? "1 mese" : `${resto} mesi`;
  if (anni === 0) return m;
  const a = anni === 1 ? "1 anno" : `${anni} anni`;
  return resto === 0 ? a : `${a} e ${m}`;
}

/** Indice della tappa in cui cade un'età. */
export function tappaDi(mesi: number): number {
  const i = TAPPE.findIndex((t) => mesi >= t.daMesi && mesi < t.aMesi);
  return i === -1 ? TAPPE.length - 1 : i;
}

/** Fine convenzionale del righello: 18 anni. */
const FINE_MESI = 216;

/**
 * Posizione sul righello in "larghezze di tappa": la tappa i occupa [i, i+1].
 * La scala è lineare dentro ogni tappa, non tra una tappa e l'altra.
 */
export function posizioneRighello(mesi: number): number {
  const m = Math.max(0, Math.min(mesi, FINE_MESI));
  const i = tappaDi(m);
  const t = TAPPE[i];
  const fine = i === TAPPE.length - 1 ? FINE_MESI : t.aMesi;
  return i + (m - t.daMesi) / (fine - t.daMesi);
}

export type Eta = { mesi: number; testo: string; tappa: number; posizione: number };

export function etaDi(nascitaIso: string, oggi: Date): Eta | null {
  const n = dataDa(nascitaIso);
  if (!n || n > oggi) return null;
  const mesi = mesiCompiuti(n, oggi);
  return { mesi, testo: etaTesto(mesi), tappa: tappaDi(mesi), posizione: posizioneRighello(mesi) };
}

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];

export const dataLunga = (d: Date) => `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
export const dataMedia = (d: Date) => `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
export const giornoBreve = (d: Date) => GIORNI[d.getDay()].slice(0, 3);
export const meseBreve = (d: Date) => MESI[d.getMonth()].slice(0, 3);
/** "12.03.2021", come si incide su una medaglietta. */
export const dataPunti = (d: Date) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
