import { FARMACIA, type Servizio } from "./dati";
import { adesso, chiave, fasceDi, giornoSettimana, hhmm, min, piuGiorni, type Data } from "./orari";

export type Slot = { ora: string; libero: boolean };
export type GiornoPrenotabile = { data: Data; slot: Slot[]; motivo?: string };

/** Hash piccolo e stabile: lo stesso slot risulta sempre occupato o sempre libero. */
function hash(testo: string) {
  let h = 2166136261;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export function slotDelGiorno(s: Servizio, data: Data, now = new Date()): GiornoPrenotabile {
  const g = giornoSettimana(data);
  if (g === 0) return { data, slot: [], motivo: "Domenica chiuso" };
  const fasce = fasceDi(data);
  if (!fasce.length) return { data, slot: [], motivo: "Festivo" };
  if (!s.giorni.includes(g)) return { data, slot: [], motivo: "Servizio non disponibile" };

  const { data: oggi, minuti } = adesso(now);
  const eOggi = chiave(data) === chiave(oggi);
  const usate = s.soloMattina ? fasce.slice(0, 1) : fasce;
  const slot: Slot[] = [];
  for (const f of usate) {
    const fine = s.soloMattina ? Math.min(min(f.a), min("11:30") + s.durata) : min(f.a);
    for (let t = min(f.da) + 10; t + s.durata <= fine - 5; t += s.passo) {
      if (eOggi && t < minuti + 45) continue;
      const ora = hhmm(t);
      slot.push({ ora, libero: hash(`${chiave(data)}|${ora}|${s.id}`) > 0.36 });
    }
  }
  if (!slot.length) return { data, slot, motivo: "Orari finiti" };
  if (!slot.some((x) => x.libero)) return { data, slot, motivo: "Tutto pieno" };
  return { data, slot };
}

/** I prossimi 14 giorni, oggi compreso. */
export function prossimiGiorni(s: Servizio, now = new Date()) {
  const { data } = adesso(now);
  return Array.from({ length: 14 }, (_, i) => slotDelGiorno(s, piuGiorni(data, i), now));
}

/** Es. SR-1512-K7P: giorno e mese dell'appuntamento più tre caratteri facili da dettare al telefono. */
export function codicePrenotazione(data: Data) {
  const lettere = "ACDEFHKMNPRTVXY34679";
  let c = "";
  for (let i = 0; i < 3; i++) c += lettere[Math.floor(Math.random() * lettere.length)];
  return `SR-${String(data.d).padStart(2, "0")}${String(data.m).padStart(2, "0")}-${c}`;
}

/** Converte un'ora di Alessandria in un istante UTC (gestisce l'ora legale). */
function istanteRoma(data: Data, minuti: number) {
  const ipotesi = Date.UTC(data.y, data.m - 1, data.d, Math.floor(minuti / 60), minuti % 60);
  const visto = adesso(new Date(ipotesi));
  const diff = (Date.UTC(visto.data.y, visto.data.m - 1, visto.data.d) - Date.UTC(data.y, data.m - 1, data.d)) / 60000 + visto.minuti - minuti;
  return new Date(ipotesi - diff * 60000);
}

/** RFC 5545: righe oltre i 75 byte vanno spezzate e continuate con uno spazio. */
function piega(riga: string) {
  const enc = new TextEncoder();
  const out: string[] = [];
  let att = "";
  for (const ch of riga) {
    if (enc.encode(att + ch).length > (out.length ? 74 : 75)) {
      out.push(att);
      att = "";
    }
    att += ch;
  }
  out.push(att);
  return out.join("\r\n ");
}

const ics = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const escape = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function fileCalendario(p: { servizio: Servizio; data: Data; ora: string; codice: string; nome: string }) {
  const inizio = istanteRoma(p.data, min(p.ora));
  const fine = new Date(inizio.getTime() + p.servizio.durata * 60000);
  const testo = [
    `${p.servizio.nome} - ${p.servizio.prezzoTesto}, si paga in farmacia.`,
    `Cosa portare: ${p.servizio.portare}`,
    `Codice prenotazione: ${p.codice}`,
    `Per disdire chiama lo ${FARMACIA.telefono} fino a 2 ore prima.`,
    "Demo Apex Media: nessuna prenotazione è stata inviata.",
  ].join("\n");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Farmacia San Rocco//Prenotazioni//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}@farmaciasanrocco.demo`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(inizio)}`,
    `DTEND:${ics(fine)}`,
    `SUMMARY:${escape(`${p.servizio.nome} · ${FARMACIA.nome}`)}`,
    `LOCATION:${escape(`${FARMACIA.nome}, ${FARMACIA.via}, ${FARMACIA.cap}`)}`,
    `DESCRIPTION:${escape(testo)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(`Tra 2 ore: ${p.servizio.nome}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.map(piega).join("\r\n");
}

/** Telefono italiano: fisso o cellulare, con o senza +39 e spazi. */
export function controllaTelefono(v: string): string | null {
  const pulito = v.replace(/[\s./-]/g, "").replace(/^(\+39|0039)/, "");
  if (!pulito) return "Manca il numero: ci serve per avvisarti se l’orario cambia.";
  if (/[^\d]/.test(pulito)) return "Usa solo cifre, spazi o il prefisso +39.";
  if (!/^[03]/.test(pulito)) return "Il numero deve iniziare con 3 (cellulare) o 0 (fisso).";
  if (pulito.length < 9) return "Il numero sembra corto: controlla le cifre (es. 347 123 4567).";
  if (pulito.length > 11) return "Il numero sembra lungo: controlla di non aver ripetuto una cifra.";
  return null;
}

export function controllaNome(v: string): string | null {
  const t = v.trim();
  if (!t) return "Scrivi nome e cognome: li usiamo per chiamarti al banco.";
  if (t.split(/\s+/).length < 2) return "Aggiungi anche il cognome, così non ti confondiamo con un omonimo.";
  if (/\d/.test(t)) return "Nel nome ci sono dei numeri: controlla di aver scritto giusto.";
  return null;
}
