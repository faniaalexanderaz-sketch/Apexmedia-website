import { festivo } from "@/lib/festivi";
import { ORARI } from "@/data/videocall";

/* Giorni e orari della videocall del Pacchetto Partenza 2027.
   Stessa regola della prenotazione in home (components/sections/Videocall.tsx):
   i prossimi 6 giorni lavorativi da domani, lunedì–sabato, festivi esclusi, ora di Roma.
   Sta qui, fuori dai componenti, perché serve anche al server (pagina senza JavaScript e controllo dei dati). */

export type Giorno = {
  /** 2027-01-12 */
  id: string;
  giorno: string;
  numero: string;
  mese: string;
  /** martedì 12 gennaio */
  lungo: string;
};

export const ORARI_VIDEOCALL: readonly string[] = ORARI;

const due = (n: number) => String(n).padStart(2, "0");
const chiave = (d: Date) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;

/** Mezzanotte di oggi a Roma, come data "locale" su cui fare i conti dei giorni. */
function oggiRoma(adesso: Date): Date {
  const [a, m, g] = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(adesso).split("-").map(Number);
  return new Date(a, m - 1, g);
}

function descrivi(d: Date): Giorno {
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("it-IT", o);
  return {
    id: chiave(d),
    giorno: f({ weekday: "short" }).replace(".", ""),
    numero: f({ day: "numeric" }),
    mese: f({ month: "short" }).replace(".", ""),
    lungo: f({ weekday: "long", day: "numeric", month: "long" }),
  };
}

export function prossimiGiorni(adesso: Date = new Date(), quanti = 6): Giorno[] {
  const out: Giorno[] = [];
  const d = oggiRoma(adesso);
  while (out.length < quanti) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || festivo(d)) continue;
    out.push(descrivi(d));
  }
  return out;
}

/** "2027-01-12" → i testi di quel giorno. Null se la data non è scritta bene. */
export function giornoDa(id: string): Giorno | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(id);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return chiave(d) === id ? descrivi(d) : null;
}

/** Il server accetta un giorno lavorativo da oggi ai prossimi 12 giorni
    (un po' più largo di quello che mostra la pagina, che può essere stata aperta ieri sera). */
export function giornoPrenotabile(id: string, adesso: Date = new Date()): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(id);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (chiave(d) !== id || d.getDay() === 0 || festivo(d)) return false;
  const distanza = Math.round((d.getTime() - oggiRoma(adesso).getTime()) / 86_400_000);
  return distanza >= 0 && distanza <= 12;
}

export const orarioValido = (ora: string) => ORARI_VIDEOCALL.includes(ora);

/** "9:30" → "09:30" */
export const oraPiena = (ora: string) => {
  const [h, m] = ora.split(":");
  return `${due(Number(h))}:${m}`;
};
