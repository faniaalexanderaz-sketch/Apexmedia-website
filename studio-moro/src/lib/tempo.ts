import { GIORNI, MESI } from "@data/studio";

// Tutto ragiona sull'ora di Alessandria (Europe/Rome), qualunque sia il fuso di chi guarda.

const TZ = "Europe/Rome";

export type Ora = { data: string; giorno: number; minuti: number };

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function parti(d: Date) {
  const p: Record<string, string> = {};
  for (const x of fmt.formatToParts(d)) p[x.type] = x.value;
  return p;
}

export function oraRoma(d = new Date()): Ora {
  const p = parti(d);
  const data = `${p.year}-${p.month}-${p.day}`;
  return { data, giorno: giornoDi(data), minuti: Number(p.hour) * 60 + Number(p.minute) };
}

export function giornoDi(data: string) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g)).getUTCDay();
}

export function aggiungiGiorni(data: string, n: number) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g + n)).toISOString().slice(0, 10);
}

export const minuti = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

/** "9" invece di "9:00", "9:30" resta "9:30": come si dice a voce. */
export const oraParlata = (min: number) => (min % 60 === 0 ? String(min / 60) : hhmm(min));

/** "martedì 15 dicembre" */
export function dataLunga(data: string) {
  const [, m, g] = data.split("-").map(Number);
  return `${GIORNI[giornoDi(data)]} ${g} ${MESI[m - 1]}`;
}

/** "oggi", "domani" oppure "mercoledì" (entro la settimana) o "mer 23 dic". */
export function quando(data: string, oggi: string) {
  if (data === oggi) return "oggi";
  if (data === aggiungiGiorni(oggi, 1)) return "domani";
  for (let i = 2; i < 7; i++) if (data === aggiungiGiorni(oggi, i)) return GIORNI[giornoDi(data)];
  const [, m, g] = data.split("-").map(Number);
  return `${GIORNI[giornoDi(data)].slice(0, 3)} ${g} ${MESI[m - 1].slice(0, 3)}`;
}

/** Converte data + ora di Roma in un istante UTC (gestisce l'ora legale). */
export function romaToUtc(data: string, min: number): Date {
  const [y, m, g] = data.split("-").map(Number);
  const ipotesi = Date.UTC(y, m - 1, g, Math.floor(min / 60), min % 60);
  const p = parti(new Date(ipotesi));
  const vista = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  return new Date(ipotesi - (vista - ipotesi));
}

/** "domani alle 9:30", "giovedì alle 15:00" */
export const quandoBreve = (data: string, min: number, oggi: string) => `${quando(data, oggi)} alle ${hhmm(min)}`;
