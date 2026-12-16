// Agende finte ma coerenti: ogni avvocato riceve in giorni e orari suoi, una parte degli orari
// risulta già presa (sempre la stessa per tutti, da un seme fisso) e le prenotazioni fatte
// nel browser occupano davvero l'orario.
import type { Avvocato } from "@data/avvocati";

export type Slot = { data: string; ora: string };

const due = (n: number) => String(n).padStart(2, "0");
export const isoGiorno = (d: Date) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
export const daIso = (s: string) => {
  const [y, m, g] = s.split("-").map(Number);
  return new Date(y, m - 1, g);
};

/** Domenica di Pasqua (algoritmo di Gauss/Meeus). */
function pasqua(anno: number) {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31);
  const giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anno, mese - 1, giorno);
}

/** Festività nazionali più il patrono di Alessandria (San Baudolino, 10 novembre). */
export function festivo(d: Date) {
  const md = `${due(d.getMonth() + 1)}-${due(d.getDate())}`;
  const fisse = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "11-10", "12-08", "12-25", "12-26"];
  if (fisse.includes(md)) return true;
  const p = pasqua(d.getFullYear());
  const pasquetta = new Date(p.getFullYear(), p.getMonth(), p.getDate() + 1);
  return isoGiorno(pasquetta) === isoGiorno(d);
}

/** I prossimi `quanti` giorni in cui l'avvocato riceve, a partire da domani. */
export function giorniDisponibili(av: Avvocato, oggi: Date, quanti = 8): string[] {
  const out: string[] = [];
  const d = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  for (let i = 0; i < 60 && out.length < quanti; i++) {
    d.setDate(d.getDate() + 1);
    const gs = d.getDay(); // 0 domenica
    if (gs === 0 || gs === 6 || festivo(d)) continue;
    if (av.giorni.includes(gs)) out.push(isoGiorno(d));
  }
  return out;
}

/** Hash FNV-1a: stesso input, stesso risultato, su ogni browser. */
function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Orari già occupati "da altri clienti": circa uno su tre. */
export const occupatoDaAltri = (av: Avvocato, data: string, ora: string) => hash(`${av.id}|${data}|${ora}`) % 100 < 34;

export type Prenotata = Slot & { avvocato: string };

export function orariLiberi(av: Avvocato, data: string, prenotate: Prenotata[]): { ora: string; libero: boolean }[] {
  return av.orari.map((ora) => ({
    ora,
    libero: !occupatoDaAltri(av, data, ora) && !prenotate.some((p) => p.avvocato === av.id && p.data === data && p.ora === ora),
  }));
}

/** Il primo orario libero dell'avvocato, per suggerirlo quando c'è urgenza. */
export function primoLibero(av: Avvocato, oggi: Date, prenotate: Prenotata[]): Slot | null {
  for (const data of giorniDisponibili(av, oggi, 12)) {
    const o = orariLiberi(av, data, prenotate).find((x) => x.libero);
    if (o) return { data, ora: o.ora };
  }
  return null;
}

const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const giornoLungo = (iso: string) => {
  const d = daIso(iso);
  return `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
};
export const giornoCorto = (iso: string) => {
  const d = daIso(iso);
  return { sett: GIORNI[d.getDay()].slice(0, 3), num: d.getDate(), mese: MESI[d.getMonth()].slice(0, 3) };
};
