import { CAPIENZA_TURNO, ESPERIENZE, GIORNI_CHIUSI, PAUSA, ULTIMI_POSTI, type Esperienza } from "@data/esperienze";
import { giornoSettimana, parti, type Giorno } from "./date";

export type PrenotazioneMinima = { esperienza: string; data: Giorno; ora: string; persone: number };

export type Stato = "chiuso" | "fuori-stagione" | "passato" | "pieno" | "ultimi" | "libero";

export function cantinaChiusa(d: Giorno) {
  const { m, g } = parti(d);
  if (giornoSettimana(d) === 1) return true;
  if (GIORNI_CHIUSI.includes(d.slice(5))) return true;
  if (m === PAUSA.mese && g >= PAUSA.dal && g <= PAUSA.al) return true;
  return false;
}

export function inStagione(e: Esperienza, d: Giorno) {
  return e.mesi.includes(parti(d).m) && e.giorni.includes(giornoSettimana(d));
}

/** Posti già presi "dagli altri ospiti": numero stabile per data e turno, più alto nel fine settimana. */
export function postiPresiDemo(esperienza: string, d: Giorno, ora: string) {
  let h = 2166136261;
  for (const c of `${esperienza}|${d}|${ora}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = (h % 1000) / 1000;
  const fine = [0, 6].includes(giornoSettimana(d));
  const base = fine ? 5 + r * 8 : r * 9;
  return Math.min(CAPIENZA_TURNO, Math.floor(base));
}

export function postiLiberi(esperienza: string, d: Giorno, ora: string, mie: PrenotazioneMinima[] = []) {
  const presi = postiPresiDemo(esperienza, d, ora);
  const miei = mie.filter((p) => p.esperienza === esperienza && p.data === d && p.ora === ora).reduce((s, p) => s + p.persone, 0);
  return Math.max(0, CAPIENZA_TURNO - presi - miei);
}

export function statoTurno(e: Esperienza, d: Giorno, ora: string, oggi: Giorno, mie: PrenotazioneMinima[] = []): Stato {
  if (d <= oggi) return "passato";
  if (cantinaChiusa(d)) return "chiuso";
  if (!inStagione(e, d)) return "fuori-stagione";
  const liberi = postiLiberi(e.slug, d, ora, mie);
  if (liberi === 0) return "pieno";
  if (liberi <= ULTIMI_POSTI) return "ultimi";
  return "libero";
}

/** Stato del giorno nel calendario: il migliore tra i suoi turni. */
export function statoGiorno(e: Esperienza, d: Giorno, oggi: Giorno, mie: PrenotazioneMinima[] = []): Stato {
  const stati = e.turni.map((t) => statoTurno(e, d, t, oggi, mie));
  for (const s of ["libero", "ultimi", "pieno", "fuori-stagione", "chiuso", "passato"] as Stato[]) if (stati.includes(s)) return s;
  return "chiuso";
}

/** Controllo finale prima di confermare. Restituisce un messaggio d'errore o null. */
export function verificaPrenotazione(p: PrenotazioneMinima, oggi: Giorno, mie: PrenotazioneMinima[] = []): string | null {
  const e = ESPERIENZE.find((x) => x.slug === p.esperienza);
  if (!e) return "Scegli un'esperienza.";
  if (!e.turni.includes(p.ora)) return "Scegli un orario tra quelli proposti.";
  const s = statoTurno(e, p.data, p.ora, oggi, mie);
  if (s === "passato") return "Questa data è già passata: scegline un'altra.";
  if (s === "chiuso") return "Quel giorno la cantina è chiusa.";
  if (s === "fuori-stagione") return `${e.nome}: quel giorno non si fa. ${e.nota}`;
  if (!Number.isInteger(p.persone) || p.persone < 1) return "Indica almeno una persona.";
  const liberi = postiLiberi(e.slug, p.data, p.ora, mie);
  if (p.persone > liberi) return liberi === 0 ? "Il turno è pieno: scegli un altro orario." : `Su questo turno restano ${liberi} posti: riduci le persone o scegli un altro orario.`;
  return null;
}
