// Logica di spedizione. Vincoli:
// - refrigerato e surgelato partono solo lun–mer e arrivano il giorno dopo: mai nel weekend;
// - ambiente parte lun–ven e arriva il primo giorno lavorativo successivo;
// - niente partenze né consegne nei festivi nazionali;
// - un carrello misto si divide in una spedizione per tipo di conservazione.
import { SPEDIZIONE } from "./site";
import type { Conservazione } from "./catalog/types";

export const ETICHETTA_CONSERVAZIONE: Record<Conservazione, { nome: string; breve: string; temperatura: string; imballo: string }> = {
  refrigerato: { nome: "Refrigerato", breve: "Freddo 0–4 °C", temperatura: "0–4 °C", imballo: "Box isotermico con siberini, catena del freddo 0–4 °C" },
  surgelato: { nome: "Surgelato", breve: "Surgelato −18 °C", temperatura: "−18 °C", imballo: "Box isotermico con ghiaccio secco, −18 °C garantiti" },
  ambiente: { nome: "Ambiente", breve: "Temperatura ambiente", temperatura: "15–20 °C", imballo: "Confezione protetta, a temperatura ambiente" },
};

const ORDINE: Conservazione[] = ["refrigerato", "surgelato", "ambiente"];

// ---------- date in fuso Europe/Rome, come stringhe YYYY-MM-DD ----------
export function adessoRoma(now = new Date()): { ymd: string; ora: number } {
  const parti = new Intl.DateTimeFormat("en-CA", {
    timeZone: SPEDIZIONE.fuso,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const g = (t: string) => parti.find((p) => p.type === t)?.value ?? "00";
  return { ymd: `${g("year")}-${g("month")}-${g("day")}`, ora: Number(g("hour")) };
}

function utc(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}
function ymdDi(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function piuGiorni(ymd: string, n: number): string {
  const d = utc(ymd);
  d.setUTCDate(d.getUTCDate() + n);
  return ymdDi(d);
}
export function giornoSettimana(ymd: string): number {
  return utc(ymd).getUTCDay();
}

function pasqua(anno: number): string {
  // Algoritmo di Meeus/Jones/Butcher
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anno}-${String(mese).padStart(2, "0")}-${String(giorno).padStart(2, "0")}`;
}

const FISSI = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];
export function festivo(ymd: string): boolean {
  if (FISSI.includes(ymd.slice(5))) return true;
  const anno = Number(ymd.slice(0, 4));
  return ymd === piuGiorni(pasqua(anno), 1) || ymd === pasqua(anno);
}

function lavorativo(ymd: string): boolean {
  const g = giornoSettimana(ymd);
  return g >= 1 && g <= 5 && !festivo(ymd);
}

const GIORNI_PARTENZA: Record<Conservazione, number[]> = {
  refrigerato: [1, 2, 3],
  surgelato: [1, 2, 3],
  ambiente: [1, 2, 3, 4, 5],
};

/** Date di consegna possibili per un tipo di conservazione. */
export function dateConsegna(cons: Conservazione, opz: { preavvisoGiorni?: number; quante?: number; now?: Date } = {}): string[] {
  const { ymd, ora } = adessoRoma(opz.now);
  let partenza = ora < SPEDIZIONE.orarioLimite ? ymd : piuGiorni(ymd, 1);
  if (opz.preavvisoGiorni) partenza = piuGiorni(partenza, opz.preavvisoGiorni);
  const quante = opz.quante ?? 8;
  const out: string[] = [];
  for (let i = 0; i < 90 && out.length < quante; i++) {
    const d = piuGiorni(partenza, i);
    if (!GIORNI_PARTENZA[cons].includes(giornoSettimana(d)) || festivo(d)) continue;
    let arrivo = piuGiorni(d, 1);
    if (cons === "ambiente") {
      while (!lavorativo(arrivo)) arrivo = piuGiorni(arrivo, 1);
    } else if (!lavorativo(arrivo)) {
      continue; // il freddo non resta in transito: se domani non si consegna, non parte
    }
    if (!out.includes(arrivo)) out.push(arrivo);
  }
  return out;
}

export function primaConsegna(cons: Conservazione, preavvisoGiorni?: number, now?: Date): string {
  return dateConsegna(cons, { preavvisoGiorni, quante: 1, now })[0];
}

// ---------- divisione del carrello ----------
export interface RigaSpedibile {
  conservazione: Conservazione;
  prezzo: number;
  qta: number;
  preavvisoGiorni?: number;
}

export interface Spedizione<R extends RigaSpedibile = RigaSpedibile> {
  conservazione: Conservazione;
  righe: R[];
  subtotale: number;
  costo: number;
  preavvisoGiorni: number;
}

export function subtotale(righe: RigaSpedibile[]): number {
  return righe.reduce((s, r) => s + r.prezzo * r.qta, 0);
}

export function dividiSpedizioni<R extends RigaSpedibile>(righe: R[]): Spedizione<R>[] {
  const tot = subtotale(righe);
  const gratis = tot >= SPEDIZIONE.sogliaGratuita;
  return ORDINE.flatMap((cons) => {
    const r = righe.filter((x) => x.conservazione === cons);
    if (!r.length) return [];
    return [
      {
        conservazione: cons,
        righe: r,
        subtotale: subtotale(r),
        costo: gratis ? 0 : SPEDIZIONE.costi[cons],
        preavvisoGiorni: Math.max(0, ...r.map((x) => x.preavvisoGiorni ?? 0)),
      },
    ];
  });
}

export function mancaAllaSoglia(tot: number): number {
  return Math.max(0, SPEDIZIONE.sogliaGratuita - tot);
}
