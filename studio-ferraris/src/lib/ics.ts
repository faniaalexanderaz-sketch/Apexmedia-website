// File .ics vero, con fuso orario Europe/Rome.
import { STUDIO } from "@data/studio";

const due = (n: number) => String(n).padStart(2, "0");

export type Evento = { uid: string; data: string; ora: string; minuti: number; titolo: string; luogo: string; descrizione: string };

function piega(riga: string) {
  // RFC 5545: righe di massimo 75 ottetti, continuazione con uno spazio.
  const out: string[] = [];
  let r = riga;
  while (new TextEncoder().encode(r).length > 74) {
    let n = 74;
    while (new TextEncoder().encode(r.slice(0, n)).length > 74) n--;
    out.push(r.slice(0, n));
    r = " " + r.slice(n);
  }
  out.push(r);
  return out.join("\r\n");
}
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function creaIcs(e: Evento, adesso = new Date()) {
  const [y, m, g] = e.data.split("-").map(Number);
  const [hh, mm] = e.ora.split(":").map(Number);
  const inizio = new Date(y, m - 1, g, hh, mm);
  const fine = new Date(inizio.getTime() + e.minuti * 60000);
  const loc = (d: Date) => `${d.getFullYear()}${due(d.getMonth() + 1)}${due(d.getDate())}T${due(d.getHours())}${due(d.getMinutes())}00`;
  const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Apex Media//Demo Studio Ferraris & Bianchi//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Europe/Rome",
    "BEGIN:STANDARD",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "END:STANDARD",
    "BEGIN:DAYLIGHT",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "END:DAYLIGHT",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${e.uid}@ferraris-bianchi.demo`,
    `DTSTAMP:${utc(adesso)}`,
    `DTSTART;TZID=Europe/Rome:${loc(inizio)}`,
    `DTEND;TZID=Europe/Rome:${loc(fine)}`,
    `SUMMARY:${esc(e.titolo)}`,
    `LOCATION:${esc(e.luogo)}`,
    `DESCRIPTION:${esc(e.descrizione)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc("Domani: prima consulenza da " + STUDIO.ragione)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.map(piega).join("\r\n") + "\r\n";
}

export function scaricaIcs(nome: string, contenuto: string) {
  const blob = new Blob([contenuto], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
