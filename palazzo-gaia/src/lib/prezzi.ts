import type { Camera } from "@data/camere";
import {
  EXTRA,
  FESTIVI_FISSI,
  FIERA,
  FIERE,
  MIN_NOTTI_FIERA,
  PREFESTIVO,
  STAGIONE,
  SUPPLEMENTI,
  TARIFFE,
  TASSA,
  WEEKEND,
  type IdExtra,
  type IdTariffa,
} from "@data/tariffe";
import { aggiungi, daISO, giornoSettimana, notti, pasqua, type ISO } from "./date";

export type Ospiti = { adulti: number; bambini: number[] /* età */ };

/** Persone che contano per la capienza (i bambini fino a 2 anni dormono in culla). */
export const persone = (o: Ospiti) => o.adulti + o.bambini.filter((e) => e >= 3).length;
export const servonoCulle = (o: Ospiti) => o.bambini.filter((e) => e < 3).length;

export const entra = (c: Camera, o: Ospiti) =>
  persone(o) <= c.capienza && (servonoCulle(o) === 0 || (c.culla && servonoCulle(o) <= 1));

const festivo = (s: ISO) => {
  if (FESTIVI_FISSI.includes(s.slice(5))) return true;
  const anno = Number(s.slice(0, 4));
  return s === aggiungi(pasqua(anno), 1) || s === pasqua(anno);
};

/** La fiera di quella notte, se c'è (solo notti di venerdì e sabato dentro l'intervallo). */
export const fieraDi = (notte: ISO) => {
  const g = giornoSettimana(notte);
  if (g !== 5 && g !== 6) return undefined;
  return FIERE.find((f) => notte >= f.da && notte < f.a);
};

export type TipoNotte = "normale" | "weekend" | "prefestivo" | "fiera";

const tipi = new Map<ISO, TipoNotte>();

const calcolaTipo = (notte: ISO): TipoNotte => {
  if (fieraDi(notte)) return "fiera";
  if (festivo(aggiungi(notte, 1)) || notte.endsWith("-12-31")) return "prefestivo";
  const g = giornoSettimana(notte);
  if (g === 5 || g === 6) return "weekend";
  return "normale";
};

/** Che notte è (con memoria: il calendario la chiede migliaia di volte). */
export const tipoNotte = (notte: ISO): TipoNotte => {
  let t = tipi.get(notte);
  if (!t) tipi.set(notte, (t = calcolaTipo(notte)));
  return t;
};

const K: Record<TipoNotte, number> = { normale: 1, weekend: WEEKEND, prefestivo: PREFESTIVO, fiera: FIERA };

/** Prezzo di una notte per la camera, con gli ospiti dati. Arrotondato all'euro. */
export const prezzoNotte = (c: Camera, notte: ISO, o: Ospiti = { adulti: 2, bambini: [] }) => {
  const mese = daISO(notte).getUTCMonth();
  const stagione = STAGIONE[mese].k;
  const camera = Math.round(c.base * stagione * K[tipoNotte(notte)]);
  const adultiExtra = Math.max(0, o.adulti - 2) + o.bambini.filter((e) => e >= 12).length;
  const bambini = o.bambini.filter((e) => e >= 3 && e < 12).length;
  // I due posti inclusi coprono prima gli adulti, poi i bambini più grandi.
  const postiLiberi = Math.max(0, 2 - o.adulti);
  const bambiniPaganti = Math.max(0, bambini - postiLiberi);
  return camera + adultiExtra * SUPPLEMENTI.adultoExtra + bambiniPaganti * SUPPLEMENTI.bambino;
};

/** Notti minime richieste da un soggiorno (2 se tocca un weekend di fiera). */
export const minimoNotti = (arrivo: ISO, partenza: ISO) =>
  notti(arrivo, partenza).some((n) => fieraDi(n)) ? MIN_NOTTI_FIERA : 1;

export type Preventivo = {
  notti: { data: ISO; prezzo: number; tipo: TipoNotte }[];
  soggiorno: number;
  sconto: number;
  extra: { id: IdExtra; nome: string; importo: number }[];
  totale: number;
  tassa: { importo: number; persone: number; notti: number };
};

export const preventivo = (
  c: Camera,
  arrivo: ISO,
  partenza: ISO,
  o: Ospiti,
  tariffa: IdTariffa = "flessibile",
  extra: Partial<Record<IdExtra, boolean>> = {},
): Preventivo => {
  const lista = notti(arrivo, partenza).map((data) => ({ data, prezzo: prezzoNotte(c, data, o), tipo: tipoNotte(data) }));
  const soggiorno = lista.reduce((s, n) => s + n.prezzo, 0);
  const t = TARIFFE.find((x) => x.id === tariffa)!;
  const sconto = Math.round(soggiorno * t.sconto);
  const n = lista.length;
  const p = o.adulti + o.bambini.length;
  const righe = EXTRA.filter((e) => extra[e.id]).map((e) => ({
    id: e.id,
    nome: e.nome,
    importo: e.per === "persona-notte" ? e.prezzo * p * n : e.per === "notte" ? e.prezzo * n : e.prezzo,
  }));
  const totale = soggiorno - sconto + righe.reduce((s, r) => s + r.importo, 0);
  const tassati = o.adulti + o.bambini.filter((e) => e >= TASSA.etaMinima).length;
  const nottiTassa = Math.min(n, TASSA.notteMassime);
  return {
    notti: lista,
    soggiorno,
    sconto,
    extra: righe,
    totale,
    tassa: { importo: Math.round(tassati * nottiTassa * TASSA.perNotte * 100) / 100, persone: tassati, notti: nottiTassa },
  };
};

export const euro = (n: number, decimali = false) =>
  new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: decimali ? 2 : 0,
    maximumFractionDigits: decimali ? 2 : 0,
  }).format(n);

/** Il prezzo più basso dell'anno per la camera (bassa stagione, notte feriale, due adulti). */
export const prezzoDa = (c: Camera) => Math.round(c.base * Math.min(...STAGIONE.map((s) => s.k)));
