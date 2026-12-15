import { BARBIERI, type Barbiere } from "@data/barbieri";
import { LOCALE } from "@data/locale";
import { CHIUSURE, GIORNI, ORARI, PASSO, PREAVVISO } from "@data/orari";
import { aggiungiGiorni, giornoDi, hhmm, minuti, oraParlata, quando, romaToUtc, type Ora } from "./tempo";

// Agenda finta ma stabile: niente server, gli appuntamenti "già presi" vengono da un hash
// di barbiere + giorno + orario, quindi sono sempre gli stessi per tutti e a ogni visita.

export type IdBarbiere = Barbiere["id"];
export type Scelta = IdBarbiere | "primo";

export type Prenotazione = {
  codice: string;
  barbiere: IdBarbiere;
  data: string;
  inizio: number; // minuti dalla mezzanotte
  durata: number;
  servizi: string[];
  totale: number;
  nome: string;
};

type Blocco = { da: number; a: number };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const chiusoIl = (data: string) => CHIUSURE.includes(data) || !ORARI[giornoDi(data)];

function turni(b: Barbiere, data: string): Blocco[] {
  if (chiusoIl(data)) return [];
  return (b.turni[giornoDi(data)] ?? []).map((f) => ({ da: minuti(f.da), a: minuti(f.a) }));
}

const cache = new Map<string, Blocco[]>();

/** Gli appuntamenti già presi (finti, stabili) di un barbiere in un giorno. */
function giaPresi(b: Barbiere, data: string): Blocco[] {
  const chiave = `${b.id}|${data}`;
  const c = cache.get(chiave);
  if (c) return c;
  const pienezza = b.pienezza[giornoDi(data)] ?? 40;
  const durate = [30, 50, 35, 25, 30, 20];
  const presi: Blocco[] = [];
  for (const t of turni(b, data)) {
    let m = t.da;
    while (m < t.a) {
      const h = hash(`${chiave}|${m}`);
      const d = durate[h % durate.length];
      if (h % 100 < pienezza && m + d <= t.a) {
        presi.push({ da: m, a: m + d });
        // tra un cliente e l'altro a volte resta un buco di un quarto d'ora
        m += d + ((h >> 8) % 3 === 0 ? PASSO : 0);
      } else m += PASSO;
    }
  }
  cache.set(chiave, presi);
  return presi;
}

const sovrapposti = (a: Blocco, b: Blocco) => a.da < b.a && b.da < a.a;

/** Orari d'inizio liberi per un barbiere, data la durata totale dei servizi. */
export function liberi(b: Barbiere, data: string, durata: number, mie: Prenotazione[], ora: Ora): number[] {
  const occupati = [
    ...giaPresi(b, data),
    ...mie.filter((p) => p.barbiere === b.id && p.data === data).map((p) => ({ da: p.inizio, a: p.inizio + p.durata })),
  ];
  const minimo = data === ora.data ? ora.minuti + PREAVVISO : -1;
  const out: number[] = [];
  for (const t of turni(b, data)) {
    for (let m = t.da; m + durata <= t.a; m += PASSO) {
      if (m < minimo) continue;
      const blocco = { da: m, a: m + durata };
      if (!occupati.some((o) => sovrapposti(o, blocco))) out.push(m);
    }
  }
  return out;
}

export type Slot = { inizio: number; barbieri: IdBarbiere[] };

/** Slot liberi per la scelta fatta: un barbiere, oppure l'unione dei due ("il primo libero"). */
export function slot(scelta: Scelta, data: string, durata: number, mie: Prenotazione[], ora: Ora): Slot[] {
  const mappa = new Map<number, IdBarbiere[]>();
  for (const b of BARBIERI) {
    if (scelta !== "primo" && scelta !== b.id) continue;
    for (const m of liberi(b, data, durata, mie, ora)) mappa.set(m, [...(mappa.get(m) ?? []), b.id]);
  }
  return [...mappa.entries()].sort((a, b) => a[0] - b[0]).map(([inizio, barbieri]) => ({ inizio, barbieri }));
}

export type Giorno = { data: string; giorno: number; chiuso: boolean };

export function prossimiGiorni(ora: Ora, n = 14): Giorno[] {
  return Array.from({ length: n }, (_, i) => {
    const data = aggiungiGiorni(ora.data, i);
    return { data, giorno: giornoDi(data), chiuso: chiusoIl(data) };
  });
}

/** Il primo posto libero da adesso (entro 14 giorni). */
export function prossimoPosto(scelta: Scelta, durata: number, mie: Prenotazione[], ora: Ora) {
  for (const g of prossimiGiorni(ora)) {
    if (g.chiuso) continue;
    const s = slot(scelta, g.data, durata, mie, ora)[0];
    if (s) return { data: g.data, inizio: s.inizio, testo: `${quando(g.data, ora.data)} ${hhmm(s.inizio)}` };
  }
  return null;
}

export type StatoBottega = { aperto: boolean; testo: string };

/** "Aperti · prossimo posto libero 16:00" oppure "Chiusi · riapriamo martedì alle 9". */
export function statoBottega(ora: Ora, mie: Prenotazione[], durata: number): StatoBottega {
  const oggi = chiusoIl(ora.data) ? null : ORARI[ora.giorno];
  const aperto = !!oggi && ora.minuti >= minuti(oggi.da) && ora.minuti < minuti(oggi.a);
  if (aperto) {
    const p = prossimoPosto("primo", durata, mie, ora);
    if (!p) return { aperto, testo: "Aperti · agenda piena per due settimane" };
    return { aperto, testo: p.data === ora.data ? `Aperti · prossimo posto libero ${hhmm(p.inizio)}` : `Aperti · oggi pieni, primo posto ${p.testo}` };
  }
  if (oggi && ora.minuti < minuti(oggi.da)) return { aperto, testo: `Chiusi · apriamo alle ${oraParlata(minuti(oggi.da))}` };
  for (let i = 1; i <= 14; i++) {
    const data = aggiungiGiorni(ora.data, i);
    if (chiusoIl(data)) continue;
    const f = ORARI[giornoDi(data)]!;
    const giorno = i === 1 ? "domani" : GIORNI[giornoDi(data)];
    return { aperto, testo: `Chiusi · riapriamo ${giorno} alle ${oraParlata(minuti(f.da))}` };
  }
  return { aperto, testo: "Chiusi" };
}

export function codice(seme: string) {
  const alfabeto = "ACDEFHJKLMNPRTUVWXY3479";
  let h = hash(seme);
  let s = "";
  for (let i = 0; i < 4; i++) {
    s += alfabeto[h % alfabeto.length];
    h = Math.floor(h / alfabeto.length) + i * 7919;
  }
  return `T36-${s}`;
}

const ics = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const testoIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** File .ics vero: inizio e fine calcolati dalla durata dei servizi scelti. */
export function fileCalendario(p: Prenotazione, cosa: string, chi: string) {
  const inizio = romaToUtc(p.data, p.inizio);
  const fine = new Date(inizio.getTime() + p.durata * 60_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Barberia Trentasei//Prenotazioni demo//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}-${p.data}@barberia-trentasei.demo`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(inizio)}`,
    `DTEND:${ics(fine)}`,
    `SUMMARY:${testoIcs(`${cosa} con ${chi} · ${LOCALE.nome}`)}`,
    `LOCATION:${testoIcs(`${LOCALE.via}, ${LOCALE.cap} ${LOCALE.citta}`)}`,
    `DESCRIPTION:${testoIcs(`Appuntamento ${p.codice}, ${p.durata} minuti, ${p.totale} €.\nSe arrivi con più di 10 minuti di ritardo accorciamo il servizio. Per spostarlo chiama il ${LOCALE.telefono}.\nDemo: nessuna prenotazione è stata inviata.`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tra un'ora dal barbiere",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
