import { CAMERE, type Camera } from "@data/camere";
import { aggiungi, notti, type ISO } from "./date";
import { fieraDi, tipoNotte } from "./prezzi";

/** Una prenotazione che occupa la camera (quelle fatte nella demo, salvate in localStorage). */
export type Occupazione = { cameraId: string; arrivo: ISO; partenza: ISO };

const INIZIO = "2026-11-01";
const GIORNI = 520;

/** Generatore pseudo-casuale con seme: le stesse camere risultano occupate per tutti. */
const rng = (seme: number) => () => {
  seme = (seme * 1664525 + 1013904223) >>> 0;
  return seme / 4294967296;
};

const cache = new Map<string, Set<ISO>>();

/** Notti già vendute (prenotazioni "degli altri"), a blocchi come nella realtà. */
export const nottiVendute = (cameraId: string): Set<ISO> => {
  const c = cache.get(cameraId);
  if (c) return c;
  const r = rng(Number(cameraId) * 7919);
  const set = new Set<ISO>();
  let g = 0;
  while (g < GIORNI) {
    // Pausa libera: più corta nei weekend di fiera, più lunga d'inverno.
    const data = aggiungi(INIZIO, g);
    const affollato = tipoNotte(data) === "fiera";
    g += affollato ? Math.floor(r() * 2) : 1 + Math.floor(r() * 6);
    const durata = 1 + Math.floor(r() * (r() < 0.25 ? 4 : 2.4));
    for (let i = 0; i < durata && g < GIORNI; i++, g++) set.add(aggiungi(INIZIO, g));
  }
  // Nei weekend di fiera il palazzo è quasi pieno.
  for (let i = 0; i < GIORNI; i++) {
    const d = aggiungi(INIZIO, i);
    if (fieraDi(d) && r() < 0.6) set.add(d);
  }
  cache.set(cameraId, set);
  return set;
};

export const notteLibera = (cameraId: string, notte: ISO, extra: Occupazione[] = []) =>
  !nottiVendute(cameraId).has(notte) &&
  !extra.some((o) => o.cameraId === cameraId && notte >= o.arrivo && notte < o.partenza);

export const cameraLibera = (c: Camera, arrivo: ISO, partenza: ISO, extra: Occupazione[] = []) =>
  notti(arrivo, partenza).every((n) => notteLibera(c.id, n, extra));

export const camereLibere = (arrivo: ISO, partenza: ISO, extra: Occupazione[] = []) =>
  CAMERE.filter((c) => cameraLibera(c, arrivo, partenza, extra));
