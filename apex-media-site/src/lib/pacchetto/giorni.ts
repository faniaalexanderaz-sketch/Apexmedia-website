import { festivo } from "@/lib/festivi";
import { CHIUSURE, GIORNI_AVANTI, ORARI } from "@/data/videocall";

/* Giorni e orari della videochiamata, uguali per la home e per /pacchetto-2027:
   da domani a GIORNI_AVANTI giorni, lunedì–sabato, festivi e chiusure esclusi, sempre ora di Roma.
   Sta fuori dai componenti perché serve anche al server, che ricontrolla tutto all'invio. */

export type Giorno = {
  /** 2027-01-12 */
  id: string;
  /** mar */
  giorno: string;
  numero: string;
  /** gen */
  mese: string;
  /** martedì 12 gennaio */
  lungo: string;
  /** martedì 12 gennaio 2027 */
  completo: string;
};

export const ORARI_VIDEOCALL: readonly string[] = ORARI;

const due = (n: number) => String(n).padStart(2, "0");
const chiave = (d: Date) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;

/** La data di oggi a Roma: "2027-01-12". */
export const oggiRoma = (adesso: Date = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(adesso);

/** "2027-01-12" → data a mezzanotte su cui fare i conti dei giorni. Null se non è scritta bene o non esiste. */
export function dataDa(id: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(id);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return chiave(d) === id ? d : null;
}

/** Sposta una data di n giorni: ("2027-01-31", 1) → "2027-02-01". */
export function piuGiorni(id: string, n: number): string {
  const d = dataDa(id)!;
  d.setDate(d.getDate() + n);
  return chiave(d);
}

function descrivi(d: Date): Giorno {
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("it-IT", o);
  return {
    id: chiave(d),
    giorno: f({ weekday: "short" }).replace(".", ""),
    numero: f({ day: "numeric" }),
    mese: f({ month: "short" }).replace(".", ""),
    lungo: f({ weekday: "long", day: "numeric", month: "long" }),
    completo: f({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  };
}

/** "2027-01-12" → i testi di quel giorno. Null se la data non è scritta bene. */
export function giornoDa(id: string): Giorno | null {
  const d = dataDa(id);
  return d ? descrivi(d) : null;
}

/** Perché un giorno non si può prenotare, oppure null se si può. */
export function motivoChiuso(id: string, oggi: string): "data" | "passato" | "lontano" | "domenica" | "festivo" | "chiuso" | null {
  const d = dataDa(id);
  if (!d) return "data";
  if (id <= oggi) return "passato";
  if (id > piuGiorni(oggi, GIORNI_AVANTI)) return "lontano";
  if (d.getDay() === 0) return "domenica";
  if (festivo(d)) return "festivo";
  if (CHIUSURE.includes(id)) return "chiuso";
  return null;
}

export const giornoPrenotabile = (id: string, oggi: string = oggiRoma()) => motivoChiuso(id, oggi) === null;

export const orarioValido = (ora: string) => ORARI_VIDEOCALL.includes(ora);

/** Gli orari ancora liberi di un giorno. `presi` arriva dal server: "2027-01-12|11:00". */
export const orariLiberi = (id: string, presi: ReadonlySet<string>) =>
  ORARI_VIDEOCALL.filter((o) => !presi.has(`${id}|${o}`) && !CHIUSURE.includes(`${id}|${o}`));

/** I giorni con almeno un orario libero, da domani in poi. */
export function giorniLiberi(oggi: string, presi: ReadonlySet<string> = new Set()): string[] {
  const out: string[] = [];
  for (let i = 1; i <= GIORNI_AVANTI; i++) {
    const id = piuGiorni(oggi, i);
    if (giornoPrenotabile(id, oggi) && orariLiberi(id, presi).length) out.push(id);
  }
  return out;
}

/** I primi giorni prenotabili: servono al modulo di riserva, quando JavaScript non parte. */
export const prossimiGiorni = (adesso: Date = new Date(), quanti = 12): Giorno[] =>
  giorniLiberi(oggiRoma(adesso)).slice(0, quanti).map((id) => giornoDa(id)!);

/** Le settimane di un mese ("2027-01"), da lunedì a domenica. null = casella vuota. */
export function settimane(mese: string): (string | null)[][] {
  const primo = dataDa(`${mese}-01`)!;
  const vuote = (primo.getDay() + 6) % 7;
  const quanti = new Date(primo.getFullYear(), primo.getMonth() + 1, 0).getDate();
  const caselle: (string | null)[] = [...Array<null>(vuote).fill(null), ...Array.from({ length: quanti }, (_, i) => `${mese}-${due(i + 1)}`)];
  while (caselle.length % 7) caselle.push(null);
  return Array.from({ length: caselle.length / 7 }, (_, i) => caselle.slice(i * 7, i * 7 + 7));
}

export const meseDi = (id: string) => id.slice(0, 7);
export function meseVicino(mese: string, passo: 1 | -1): string {
  const [a, m] = mese.split("-").map(Number);
  const d = new Date(a, m - 1 + passo, 1);
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}`;
}
/** "gennaio 2027" */
export const nomeMese = (mese: string) => dataDa(`${mese}-01`)!.toLocaleDateString("it-IT", { month: "long", year: "numeric" });

/** "9:30" → "09:30" */
export const oraPiena = (ora: string) => {
  const [h, m] = ora.split(":");
  return `${due(Number(h))}:${m}`;
};

export const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
