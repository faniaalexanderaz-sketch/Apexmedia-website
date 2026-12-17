/* Agende dei tre consulenti. Colloqui da 45 minuti, in agenzia o in videochiamata. */
import type { IdConsulente } from "@data/agenzia";
import { aISO, daISO } from "./formati";
import { seme } from "./codice";

export type Modalita = "agenzia" | "video";
type Fascia = [string, string]; // [inizio, fine) "HH:MM"
type Settimana = Partial<Record<number, Fascia[]>>; // 1 = lunedì … 6 = sabato

export const DURATA = 45;

export const REGOLE: Record<IdConsulente, Record<Modalita, Settimana>> = {
  laura: {
    agenzia: { 2: [["09:30", "12:30"], ["15:00", "18:45"]], 3: [["09:30", "12:30"], ["15:00", "18:45"]], 4: [["09:30", "12:30"], ["15:00", "18:00"]], 5: [["09:30", "12:30"], ["15:00", "18:45"]] },
    video: { 4: [["18:30", "20:45"]] },
  },
  stefano: {
    agenzia: {
      1: [["09:00", "12:30"], ["15:00", "18:45"]], 2: [["09:00", "12:30"], ["15:00", "18:45"]], 3: [["09:00", "12:30"], ["15:00", "18:45"]],
      4: [["09:00", "12:30"], ["15:00", "18:45"]], 5: [["09:00", "12:30"], ["15:00", "18:45"]], 6: [["09:00", "12:30"]],
    },
    video: { 2: [["13:00", "14:30"]], 4: [["13:00", "14:30"]] },
  },
  martina: {
    agenzia: { 1: [["09:30", "12:30"], ["15:30", "18:45"]], 3: [["09:30", "12:30"], ["15:30", "18:45"]], 5: [["09:30", "12:30"], ["15:30", "18:45"]], 6: [["09:00", "12:30"]] },
    video: { 1: [["18:00", "20:15"]], 2: [["18:00", "20:15"]], 3: [["18:00", "20:15"]], 4: [["18:00", "20:15"]] },
  },
};

const minuti = (o: string) => Number(o.slice(0, 2)) * 60 + Number(o.slice(3));
const ora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/* Tutti gli orari di inizio previsti dalla regola per quel giorno. */
export function orariPrevisti(cons: IdConsulente, modo: Modalita, iso: string): string[] {
  const fasce = REGOLE[cons][modo][daISO(iso).getDay()] ?? [];
  const out: string[] = [];
  for (const [da, a] of fasce) for (let m = minuti(da); m + DURATA <= minuti(a); m += DURATA) out.push(ora(m));
  return out;
}

export type Orario = { ora: string; libero: boolean };

/* Orari del giorno: una parte risulta già presa (sempre la stessa per quel consulente e quel giorno),
   più quelli prenotati in questo browser e quelli già passati. */
export function orari(cons: IdConsulente, modo: Modalita, iso: string, prenotati: string[] = [], adesso: Date = new Date()): Orario[] {
  const oggi = aISO(adesso);
  const oraAdesso = adesso.getHours() * 60 + adesso.getMinutes();
  return orariPrevisti(cons, modo, iso).map((o) => {
    const preso = seme(`${cons}|${modo}|${iso}|${o}`)() < 0.38;
    const passato = iso < oggi || (iso === oggi && minuti(o) <= oraAdesso + 60);
    return { ora: o, libero: !preso && !passato && !prenotati.includes(o) };
  });
}

/* I prossimi giorni in cui il consulente riceve in quella modalità (da oggi, per `n` giorni utili). */
export function giorniUtili(cons: IdConsulente, modo: Modalita, adesso: Date = new Date(), n = 12): string[] {
  const out: string[] = [];
  const d = new Date(adesso.getFullYear(), adesso.getMonth(), adesso.getDate(), 12);
  for (let i = 0; i < 60 && out.length < n; i++) {
    const iso = aISO(d);
    if (orariPrevisti(cons, modo, iso).length > 0) out.push(iso);
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function fine(oraInizio: string): string {
  return ora(minuti(oraInizio) + DURATA);
}
