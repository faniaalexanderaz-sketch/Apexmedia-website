import { VETERINARI, type Veterinario } from "@data/veterinari";
import { isoDi } from "./eta";

export type Slot = { ora: string; libero: boolean; veterinario: string };

/** Hash stabile (FNV-1a): gli slot occupati non cambiano tra una visita e l'altra. */
export function hash(testo: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Pasqua (algoritmo di Gauss, calendario gregoriano). */
function pasqua(anno: number): Date {
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31);
  const giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anno, mese - 1, giorno);
}

const FESTE_FISSE = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "11-10", "12-08", "12-25", "12-26"];

/** Festività nazionali e patrono di Alessandria (San Baudolino, 10 novembre). */
export function festivo(d: Date): boolean {
  if (d.getDay() === 0) return true;
  if (FESTE_FISSE.includes(isoDi(d).slice(5))) return true;
  const p = pasqua(d.getFullYear());
  const lunedi = new Date(p.getFullYear(), p.getMonth(), p.getDate() + 1);
  return isoDi(d) === isoDi(lunedi);
}

/** I prossimi giorni di apertura, a partire da domani. */
export function giorniPrenotabili(oggi: Date, quanti = 12): Date[] {
  const giorni: Date[] = [];
  for (let i = 1; giorni.length < quanti && i < 60; i++) {
    const d = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + i);
    if (!festivo(d)) giorni.push(d);
  }
  return giorni;
}

const MATTINO = ["8:30", "9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "12:00"];
const POMERIGGIO = ["15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00"];

function occupato(vet: string, giorno: string, ora: string): boolean {
  const soglia = 34 + (hash(`${vet}|${giorno}`) % 32);
  return hash(`${vet}|${giorno}|${ora}`) % 100 < soglia;
}

/** Slot di un veterinario in un giorno. Il sabato si lavora solo al mattino. */
export function slotDi(vet: Veterinario, giorno: Date, presi: string[] = []): Slot[] {
  const turni = vet.agenda[giorno.getDay()] ?? [];
  const iso = isoDi(giorno);
  const ore = [...(turni.includes("m") ? MATTINO : []), ...(turni.includes("p") && giorno.getDay() !== 6 ? POMERIGGIO : [])];
  return ore.map((ora) => ({
    ora,
    veterinario: vet.id,
    libero: !occupato(vet.id, iso, ora) && !presi.includes(`${vet.id}|${iso}|${ora}`),
  }));
}

/**
 * "Primo disponibile": per ogni orario il primo veterinario libero.
 * Se nessuno è libero lo slot compare come occupato.
 */
export function slotPrimoDisponibile(giorno: Date, presi: string[] = []): Slot[] {
  const perOra = new Map<string, Slot>();
  for (const vet of VETERINARI) {
    for (const s of slotDi(vet, giorno, presi)) {
      const gia = perOra.get(s.ora);
      if (!gia || (!gia.libero && s.libero)) perOra.set(s.ora, s);
    }
  }
  const ordine = [...MATTINO, ...POMERIGGIO];
  return [...perOra.values()].sort((a, b) => ordine.indexOf(a.ora) - ordine.indexOf(b.ora));
}

export function slotPer(vetId: string, giorno: Date, presi: string[] = []): Slot[] {
  const vet = VETERINARI.find((v) => v.id === vetId);
  return vet ? slotDi(vet, giorno, presi) : slotPrimoDisponibile(giorno, presi);
}

/** Codice di prenotazione: ROS- e sei caratteri senza lettere ambigue. */
export function codicePrenotazione(seme: string): string {
  const alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let h = hash(seme);
  let codice = "";
  for (let i = 0; i < 6; i++) {
    codice += alfabeto[h % alfabeto.length];
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  }
  return `ROS-${codice}`;
}
