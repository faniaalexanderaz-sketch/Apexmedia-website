import { CANTINA, INDIRIZZO } from "@data/cantina";
import { romaToUtc, type Giorno } from "./date";

const stampa = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const pulisci = (s: string) => s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");

/** File .ics vero (orari in UTC, calcolati dall'ora di Roma). */
export function fileCalendario(p: { titolo: string; data: Giorno; ora: string; durata: number; codice: string; dettagli: string; adesso?: Date }) {
  const inizio = romaToUtc(p.data, p.ora);
  const fine = new Date(inizio.getTime() + p.durata * 60000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cascina Valbrina//Demo Apex Media//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}@cascinavalbrina.demo`,
    `DTSTAMP:${stampa(p.adesso ?? new Date())}`,
    `DTSTART:${stampa(inizio)}`,
    `DTEND:${stampa(fine)}`,
    `SUMMARY:${pulisci(`${p.titolo} · ${CANTINA.nome}`)}`,
    `LOCATION:${pulisci(INDIRIZZO)}`,
    `GEO:${CANTINA.lat};${CANTINA.lng}`,
    `DESCRIPTION:${pulisci(`${p.dettagli}\nCodice ${p.codice}.\nDemo Apex Media: nessuna prenotazione è stata inviata.`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${pulisci(p.titolo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function scarica(nome: string, contenuto: string, tipo = "text/calendar;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([contenuto], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Codice leggibile, senza lettere ambigue. */
export function codice(prefisso: string) {
  const A = "ACDEFGHJKLMNPQRTUVWXY34679";
  let s = "";
  const r = crypto.getRandomValues(new Uint8Array(5));
  for (const b of r) s += A[b % A.length];
  return `${prefisso}-${s}`;
}
