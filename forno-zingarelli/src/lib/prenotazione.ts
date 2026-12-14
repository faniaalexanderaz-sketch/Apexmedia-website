import { LOCALE, orariDel } from "./dati";
import { aggiungiGiorni, giornoDi, hhmm, minuti, oraRoma, romaToUtc, type Ora } from "./tempo";

// Prenotazione e asporto finti: niente server, tutto calcolato qui.

export const SLOT_CENA = ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"];

export type Giorno = { data: string; giorno: number; chiuso: boolean };

export function prossimiGiorni(n = 14, o: Ora = oraRoma()): Giorno[] {
  return Array.from({ length: n }, (_, i) => {
    const data = aggiungiGiorni(o.data, i);
    const giorno = giornoDi(data);
    return { data, giorno, chiuso: orariDel(data, giorno).length === 0 };
  });
}

// Hash stabile: lo stesso giorno e la stessa ora danno sempre lo stesso risultato.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100;
}

// Quanto si riempie ogni sera (percentuale di slot pieni), il sabato su tutti.
const PIENEZZA: Record<number, number> = { 0: 25, 2: 8, 3: 10, 4: 16, 5: 30, 6: 42 };

export type StatoSlot = "libero" | "pieno" | "passato";

export function statoSlot(data: string, ora: string, persone: number, o: Ora = oraRoma()): StatoSlot {
  if (data === o.data && minuti(ora) < o.minuti + 45) return "passato";
  const g = giornoDi(data);
  let soglia = PIENEZZA[g] ?? 20;
  // 20:30 e 21:00 sono le ore più chieste; i tavoli grandi sono pochi
  if (ora === "20:30" || ora === "21:00") soglia += 15;
  if (persone >= 7) soglia += 15;
  return hash(`${data}|${ora}`) < soglia ? "pieno" : "libero";
}

/** Il primo tavolo libero dopo una data piena: lo proponiamo con un tasto, invece di un vicolo cieco. */
export function primoLibero(giorni: Giorno[], dopo: string, persone: number) {
  for (const g of giorni) {
    if (g.chiuso || g.data <= dopo) continue;
    const ora = SLOT_CENA.find((o) => statoSlot(g.data, o, persone) === "libero");
    if (ora) return { data: g.data, ora };
  }
  return null;
}

export function codice(seme: string) {
  const alfabeto = "ACDEFHJKLMNPRTUVWXY3479";
  let h = 0;
  for (let i = 0; i < seme.length; i++) h = (Math.imul(h, 31) + seme.charCodeAt(i)) >>> 0;
  let s = "";
  for (let i = 0; i < 4; i++) {
    s += alfabeto[h % alfabeto.length];
    h = Math.floor(h / alfabeto.length) + i * 7919;
  }
  return s;
}

function ics(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** File .ics vero, si apre con Calendario, Google Calendar, Outlook. */
export function fileCalendario(p: { data: string; ora: string; persone: number; codice: string; dove: string }) {
  const inizio = romaToUtc(p.data, p.ora);
  const fine = new Date(inizio.getTime() + 2 * 60 * 60 * 1000);
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Forno Zingarelli//Prenotazioni demo//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}-${p.data}@forno-zingarelli.demo`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(inizio)}`,
    `DTEND:${ics(fine)}`,
    `SUMMARY:Pizza da ${LOCALE.nome} (${p.persone} ${p.persone === 1 ? "persona" : "persone"})`,
    `LOCATION:${LOCALE.via}\\, ${LOCALE.citta}`,
    `DESCRIPTION:Prenotazione ${p.codice}\\, tavolo ${p.dove}. Se fai tardi chiama il ${LOCALE.telefono}: teniamo il tavolo 15 minuti.\\nDemo: nessuna prenotazione è stata inviata.`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Stasera pizza",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.join("\r\n");
}

/** Orari di ritiro per l'asporto: ogni 15 minuti, almeno 30 minuti da adesso. */
export function orariRitiro(o: Ora = oraRoma()): { data: string; oggi: boolean; orari: string[] } {
  for (let i = 0; i < 8; i++) {
    const data = aggiungiGiorni(o.data, i);
    const g = giornoDi(data);
    const orari: string[] = [];
    for (const f of orariDel(data, g)) {
      for (let m = minuti(f.da) + 15; m <= minuti(f.a) - 15; m += 15) {
        if (i === 0 && m < o.minuti + 30) continue;
        orari.push(hhmm(m));
      }
    }
    if (orari.length) return { data, oggi: i === 0, orari };
  }
  return { data: o.data, oggi: true, orari: [] };
}
