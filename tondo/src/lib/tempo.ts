import { CAPIENZA_FORNO, DURATA_FASCIA, NOMI_GIORNI, ORARI, ULTIMA_FASCIA_PRIMA_DI_CHIUSURA } from "@/data/locale";

/** L'ora di Alessandria, qualunque sia il fuso di chi guarda. */
export interface Ora {
  anno: number;
  mese: number;
  giorno: number;
  /** 0 = domenica … 6 = sabato */
  settimana: number;
  /** Minuti dalla mezzanotte. */
  minuti: number;
}

const FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
  weekday: "short",
});
const SETTIMANA: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function oraRoma(d: Date = new Date()): Ora {
  const p = Object.fromEntries(FMT.formatToParts(d).map((x) => [x.type, x.value]));
  return {
    anno: Number(p.year),
    mese: Number(p.month),
    giorno: Number(p.day),
    settimana: SETTIMANA[p.weekday] ?? 0,
    minuti: Number(p.hour) * 60 + Number(p.minute),
  };
}

export function hhmm(minuti: number): string {
  const h = Math.floor(minuti / 60) % 24;
  return `${String(h).padStart(2, "0")}:${String(minuti % 60).padStart(2, "0")}`;
}

function chiaveGiorno(o: Ora, offset: number): string {
  const d = new Date(Date.UTC(o.anno, o.mese - 1, o.giorno + offset));
  return d.toISOString().slice(0, 10);
}

export function etichettaGiorno(offset: number, settimana: number): string {
  if (offset === 0) return "stasera";
  if (offset === 1) return "domani";
  return NOMI_GIORNI[settimana];
}

export interface Apertura {
  offset: number;
  settimana: number;
  apre: number;
  chiude: number;
  chiave: string;
  etichetta: string;
}

/** Il primo servizio in cui si può ancora ordinare (oggi, se c'è tempo, altrimenti il prossimo). */
export function prossimoServizio(o: Ora): Apertura {
  for (let k = 0; k < 8; k++) {
    const s = (o.settimana + k) % 7;
    const orario = ORARI[s];
    if (!orario) continue;
    if (k === 0 && o.minuti > orario.chiude - ULTIMA_FASCIA_PRIMA_DI_CHIUSURA - DURATA_FASCIA) continue;
    return { offset: k, settimana: s, apre: orario.apre, chiude: orario.chiude, chiave: chiaveGiorno(o, k), etichetta: etichettaGiorno(k, s) };
  }
  throw new Error("Nessun giorno di apertura configurato");
}

export function aperto(o: Ora): boolean {
  const orario = ORARI[o.settimana];
  return !!orario && o.minuti >= orario.apre && o.minuti < orario.chiude;
}

/** Il badge dell'header. */
export function statoLocale(o: Ora): { aperto: boolean; testo: string } {
  if (aperto(o)) return { aperto: true, testo: "Forno acceso · consegna in 35–45 min" };
  // Prossima apertura (anche se oggi non si può più ordinare, conta l'orario d'apertura)
  for (let k = 0; k < 8; k++) {
    const s = (o.settimana + k) % 7;
    const orario = ORARI[s];
    if (!orario) continue;
    if (k === 0 && o.minuti >= orario.apre) continue;
    const quando = k === 0 ? "stasera" : k === 1 ? "domani" : NOMI_GIORNI[s];
    return { aperto: false, testo: `Chiusi · riapriamo ${quando} alle ${hhmm(orario.apre)}` };
  }
  return { aperto: false, testo: "Chiusi" };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Quante pizze sono già "prenotate" nel forno in una fascia (finto ma stabile:
 * dipende solo da giorno e ora). Le 20:30 sono sempre piene, nel weekend anche le 20:15 e le 21:00.
 */
export function occupazione(chiave: string, minuti: number, settimana: number): number {
  const weekend = settimana === 5 || settimana === 6;
  if (minuti === 20 * 60 + 30) return CAPIENZA_FORNO;
  if (weekend && (minuti === 20 * 60 + 15 || minuti === 21 * 60)) return CAPIENZA_FORNO;
  let base = 3;
  if (minuti < 19 * 60 + 30) base = 2;
  else if (minuti < 20 * 60) base = 6;
  else if (minuti < 21 * 60) base = 8;
  else if (minuti < 21 * 60 + 45) base = 5;
  if (weekend) base += 2;
  else if (settimana === 0) base += 1;
  return Math.min(CAPIENZA_FORNO, base + (hash(`${chiave}@${minuti}`) % 4));
}

export interface Fascia {
  minuti: number;
  etichetta: string;
  libere: number;
  piena: boolean;
}

export interface Fasce {
  servizio: Apertura;
  fasce: Fascia[];
  /** Indice della prima fascia utile ("Prima possibile"), -1 se nessuna. */
  primaPossibile: number;
}

/**
 * Fasce da 15 minuti per il ritiro o l'arrivo a casa.
 * `anticipo` = minuti minimi tra adesso e la consegna (preparazione + strada).
 * Una fascia è piena se il forno non ha posto per tutte le pizze dell'ordine.
 */
export function calcolaFasce(o: Ora, anticipo: number, pizzeOrdine: number): Fasce {
  const servizio = prossimoServizio(o);
  const da = servizio.offset === 0 ? Math.max(servizio.apre, o.minuti) + anticipo : servizio.apre + anticipo;
  const primo = Math.ceil(da / DURATA_FASCIA) * DURATA_FASCIA;
  const ultimo = servizio.chiude - ULTIMA_FASCIA_PRIMA_DI_CHIUSURA;
  const fasce: Fascia[] = [];
  for (let m = primo; m <= ultimo; m += DURATA_FASCIA) {
    const libere = Math.max(0, CAPIENZA_FORNO - occupazione(servizio.chiave, m, servizio.settimana));
    fasce.push({ minuti: m, etichetta: hhmm(m), libere, piena: libere === 0 || libere < Math.max(1, pizzeOrdine) });
  }
  return { servizio, fasce, primaPossibile: fasce.findIndex((f) => !f.piena) };
}
