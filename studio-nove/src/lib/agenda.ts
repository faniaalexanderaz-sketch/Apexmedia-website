import { CHIUSURE, GIORNI, ORARI, PASSO, PREAVVISO } from "@data/orari";
import { SERVIZI, servizio, type Categoria, type Lunghezza, type TipoFase } from "@data/servizi";
import { STYLIST, type Stylist } from "@data/stylist";
import { aggiungiGiorni, giornoDi, hhmm, minuti, oraParlata, quando, type Ora } from "./tempo";

// L'agenda ragiona per fasi. Lo stylist è impegnato solo nelle fasi attive (lavorazione, lavaggio,
// piega): durante la posa del colore è libero e può fare una piega a un'altra persona.
// Gli appuntamenti "già presi" sono finti ma stabili (hash di stylist + giorno + ora).

export type Blocco = { da: number; a: number };
export type FaseComposta = { tipo: TipoFase; min: number };
export type Tratto = { tipo: TipoFase; da: number; a: number };

export type Composizione = {
  servizi: string[];
  fasi: FaseComposta[];
  /** Minuti dall'arrivo all'uscita. */
  totale: number;
  /** Minuti in cui lo stylist lavora su di te (tutto tranne la posa). */
  attivo: number;
  prezzo: number;
  /** Prezzo indicativo: i servizi colore si confermano dopo la consulenza. */
  daPreventivo: boolean;
};

const ORDINE: Record<Categoria, number> = { colore: 0, trattamento: 1, taglio: 2, piega: 3 };

/** Mette in fila i servizi scelti come si fanno davvero in salone e unisce le fasi doppie. */
export function componi(ids: string[], l: Lunghezza): Composizione {
  const scelti = [...new Set(ids)]
    .map((id) => servizio(id))
    .sort((a, b) => ORDINE[a.categoria] - ORDINE[b.categoria] || ids.indexOf(a.id) - ids.indexOf(b.id));
  const fasi: FaseComposta[] = [];
  let lavati = false;
  for (const s of scelti) {
    s.fasi.forEach((f, i) => {
      // I capelli sono già lavati: niente secondo lavaggio all'inizio del servizio successivo.
      if (i === 0 && f.tipo === "lavaggio" && lavati) return;
      const min = f.min[l];
      const prima = fasi[fasi.length - 1];
      if (prima && prima.tipo === f.tipo) {
        // Due lavaggi o due pieghe di fila valgono come uno (il più lungo); lavorazioni e pose si sommano.
        prima.min = f.tipo === "lavaggio" || f.tipo === "piega" ? Math.max(prima.min, min) : prima.min + min;
      } else fasi.push({ tipo: f.tipo, min });
      if (f.tipo === "lavaggio") lavati = true;
    });
  }
  const totale = fasi.reduce((t, f) => t + f.min, 0);
  const attivo = fasi.filter((f) => f.tipo !== "posa").reduce((t, f) => t + f.min, 0);
  return {
    servizi: scelti.map((s) => s.id),
    fasi,
    totale,
    attivo,
    prezzo: scelti.reduce((t, s) => t + s.prezzo[l], 0),
    daPreventivo: scelti.some((s) => s.daPreventivo),
  };
}

/** Le fasi messe sull'orologio a partire da `inizio`. */
export function tratti(fasi: FaseComposta[], inizio: number): Tratto[] {
  let m = inizio;
  return fasi.map((f) => {
    const t = { tipo: f.tipo, da: m, a: m + f.min };
    m += f.min;
    return t;
  });
}

/** Solo i pezzi in cui lo stylist ha le mani occupate. */
export const attivi = (t: Tratto[]): Blocco[] => t.filter((x) => x.tipo !== "posa").map(({ da, a }) => ({ da, a }));

export const sovrapposti = (a: Blocco, b: Blocco) => a.da < b.a && b.da < a.a;

/**
 * Orari d'inizio liberi. Funzione pura: impegni dello stylist (solo fasi attive), turni del giorno,
 * fasi del nuovo appuntamento. Ogni fase attiva deve stare dentro un turno e non toccare un impegno;
 * la posa può cadere ovunque (anche nella pausa dello stylist), ma tutto finisce entro la chiusura.
 */
export function liberi(impegni: Blocco[], turni: Blocco[], fasi: FaseComposta[], opz: { passo?: number; minimo?: number; chiusura?: number } = {}): number[] {
  const passo = opz.passo ?? PASSO;
  const minimo = opz.minimo ?? -1;
  if (!turni.length || !fasi.length) return [];
  const chiusura = opz.chiusura ?? Math.max(...turni.map((t) => t.a));
  const apertura = Math.min(...turni.map((t) => t.da));
  const totale = fasi.reduce((t, f) => t + f.min, 0);
  const out: number[] = [];
  for (let m = apertura; m + totale <= chiusura; m += passo) {
    if (m < minimo) continue;
    const mani = attivi(tratti(fasi, m));
    const dentro = mani.every((b) => turni.some((t) => b.da >= t.da && b.a <= t.a));
    if (dentro && !mani.some((b) => impegni.some((o) => sovrapposti(o, b)))) out.push(m);
  }
  return out;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const chiusoIl = (data: string) => CHIUSURE.includes(data) || !ORARI[giornoDi(data)];

export function turniDi(s: Stylist, data: string): Blocco[] {
  if (chiusoIl(data)) return [];
  return (s.turni[giornoDi(data)] ?? []).map((f) => ({ da: minuti(f.da), a: minuti(f.a) }));
}

export const chiusuraDi = (data: string) => {
  const o = ORARI[giornoDi(data)];
  return o ? minuti(o.a) : 0;
};

// Gli appuntamenti finti: un po' di pieghe, tagli e colori (con la loro posa).
const MODELLI: { servizi: string[]; l: Lunghezza }[] = [
  { servizi: ["piega"], l: "medi" },
  { servizi: ["taglio-donna"], l: "lunghi" },
  { servizi: ["colore", "piega"], l: "medi" },
  { servizi: ["taglio-uomo"], l: "corti" },
  { servizi: ["balayage", "piega"], l: "lunghi" },
  { servizi: ["piega"], l: "corti" },
  { servizi: ["colore"], l: "corti" },
];

const cache = new Map<string, Blocco[]>();

/** Le fasi attive degli appuntamenti già presi da uno stylist in un giorno. */
export function giaPresi(s: Stylist, data: string): Blocco[] {
  const chiave = `${s.id}|${data}`;
  const c = cache.get(chiave);
  if (c) return c;
  const pienezza = s.pienezza[giornoDi(data)] ?? 40;
  const turni = turniDi(s, data);
  const presi: Blocco[] = [];
  for (const t of turni) {
    for (let m = t.da; m < t.a; m += PASSO) {
      const h = hash(`${chiave}|${m}`);
      if (h % 100 >= pienezza / 5) continue;
      const mod = MODELLI[(h >>> 7) % MODELLI.length];
      const mani = attivi(tratti(componi(mod.servizi, mod.l).fasi, m));
      const ok = mani.every((b) => turni.some((x) => b.da >= x.da && b.a <= x.a)) && !mani.some((b) => presi.some((p) => sovrapposti(p, b)));
      if (ok) presi.push(...mani);
    }
  }
  cache.set(chiave, presi);
  return presi;
}

export type IdStylist = Stylist["id"];
export type Scelta = IdStylist | "primo";

export type Prenotazione = {
  codice: string;
  stylist: IdStylist;
  data: string;
  inizio: number;
  fasi: FaseComposta[];
  servizi: string[];
  lunghezza: Lunghezza;
  prezzo: number;
  nome: string;
  telefono: string;
  note?: string;
  creata: number;
  /** Il test di sensibilità, se prenotato insieme. */
  test?: { stylist: IdStylist; data: string; inizio: number };
};

/** Impegni di uno stylist: finti + quelli prenotati in questo browser (anche i test). */
export function impegniDi(s: Stylist, data: string, mie: Prenotazione[]): Blocco[] {
  const mieQui = mie.filter((p) => p.stylist === s.id && p.data === data).flatMap((p) => attivi(tratti(p.fasi, p.inizio)));
  const test = mie.filter((p) => p.test && p.test.stylist === s.id && p.test.data === data).map((p) => ({ da: p.test!.inizio, a: p.test!.inizio + 10 }));
  return [...giaPresi(s, data), ...mieQui, ...test];
}

export type Slot = { inizio: number; stylist: IdStylist[] };

export function slot(scelta: Scelta, data: string, fasi: FaseComposta[], mie: Prenotazione[], ora: Ora): Slot[] {
  const mappa = new Map<number, IdStylist[]>();
  const minimo = data === ora.data ? ora.minuti + PREAVVISO : data < ora.data ? Infinity : -1;
  for (const s of STYLIST) {
    if (scelta !== "primo" && scelta !== s.id) continue;
    for (const m of liberi(impegniDi(s, data, mie), turniDi(s, data), fasi, { minimo, chiusura: chiusuraDi(data) })) {
      mappa.set(m, [...(mappa.get(m) ?? []), s.id]);
    }
  }
  return [...mappa.entries()].sort((a, b) => a[0] - b[0]).map(([inizio, stylist]) => ({ inizio, stylist }));
}

export type Giorno = { data: string; giorno: number; chiuso: boolean };

export function prossimiGiorni(ora: Ora, n = 21): Giorno[] {
  return Array.from({ length: n }, (_, i) => {
    const data = aggiungiGiorni(ora.data, i);
    return { data, giorno: giornoDi(data), chiuso: chiusoIl(data) };
  });
}

export function prossimoPosto(scelta: Scelta, fasi: FaseComposta[], mie: Prenotazione[], ora: Ora) {
  for (const g of prossimiGiorni(ora)) {
    if (g.chiuso) continue;
    const s = slot(scelta, g.data, fasi, mie, ora)[0];
    if (s) return { data: g.data, inizio: s.inizio, stylist: s.stylist, testo: `${quando(g.data, ora.data)} ${hhmm(s.inizio)}` };
  }
  return null;
}

/** Minuti assoluti (giorni dal 1970 × 1440 + minuti): per confrontare date e ore di Alessandria. */
export function assoluto(data: string, min: number) {
  const [y, m, g] = data.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, g) / 60000) + min;
}

/** Ore che mancano a un appuntamento. */
export const oreA = (data: string, inizio: number, ora: Ora) => (assoluto(data, inizio) - assoluto(ora.data, ora.minuti)) / 60;

/** Testo del badge: "Prossimo posto libero · oggi 15:30" o "Chiusi · riapriamo martedì alle 9". */
export function statoSalone(ora: Ora, mie: Prenotazione[]) {
  const fasi = componi(["piega"], "medi").fasi;
  const oggi = chiusoIl(ora.data) ? null : ORARI[ora.giorno];
  const aperto = !!oggi && ora.minuti >= minuti(oggi.da) && ora.minuti < minuti(oggi.a);
  const p = prossimoPosto("primo", fasi, mie, ora);
  if (aperto) return { aperto, testo: p ? `Prossimo posto libero · ${p.testo}` : "Agenda piena per tre settimane" };
  let riapre = "";
  if (oggi && ora.minuti < minuti(oggi.da)) riapre = `apriamo alle ${oraParlata(minuti(oggi.da))}`;
  else
    for (let i = 1; i <= 14; i++) {
      const data = aggiungiGiorni(ora.data, i);
      if (chiusoIl(data)) continue;
      riapre = `riapriamo ${i === 1 ? "domani" : GIORNI[giornoDi(data)]} alle ${oraParlata(minuti(ORARI[giornoDi(data)]!.da))}`;
      break;
    }
  return { aperto, testo: p ? `Chiusi, ${riapre} · primo posto ${p.testo}` : `Chiusi, ${riapre}` };
}

export function codice(seme: string) {
  const alfabeto = "ACDEFHJKLMNPRTUVWXY3479";
  let h = hash(seme);
  let s = "";
  for (let i = 0; i < 5; i++) {
    s += alfabeto[h % alfabeto.length];
    h = Math.floor(h / alfabeto.length) + i * 7919;
  }
  return `N9-${s}`;
}

export const SERVIZI_PRENOTABILI = SERVIZI.filter((s) => !s.interno);
