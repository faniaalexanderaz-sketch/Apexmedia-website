import { CLINICA } from "@data/clinica";

export type Appuntamento = {
  codice: string;
  /** AAAA-MM-GG */
  giorno: string;
  /** H:MM */
  ora: string;
  minuti: number;
  motivo: string;
  veterinario: string;
  animale: string;
  portare: string[];
};

const due = (n: number) => String(n).padStart(2, "0");

function locale(giorno: string, ora: string, piuMinuti = 0): string {
  const [a, m, g] = giorno.split("-").map(Number);
  const [h, min] = ora.split(":").map(Number);
  const d = new Date(a, m - 1, g, h, min + piuMinuti);
  return `${d.getFullYear()}${due(d.getMonth() + 1)}${due(d.getDate())}T${due(d.getHours())}${due(d.getMinutes())}00`;
}

const pulisci = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** File .ics valido, con fuso Europe/Rome e promemoria il giorno prima. */
export function creaIcs(a: Appuntamento, adesso: Date = new Date()): string {
  const timbro = `${adesso.getUTCFullYear()}${due(adesso.getUTCMonth() + 1)}${due(adesso.getUTCDate())}T${due(adesso.getUTCHours())}${due(adesso.getUTCMinutes())}${due(adesso.getUTCSeconds())}Z`;
  const descrizione = [
    `Codice ${a.codice}.`,
    `${a.motivo} con ${a.veterinario}.`,
    `Da portare: ${a.portare.join("; ")}.`,
    `Per spostare o annullare: ${CLINICA.telefono}.`,
    "Prenotazione dimostrativa: nessun dato è stato inviato.",
  ].join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Clinica Veterinaria Rossetti//Prenotazioni demo//IT",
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
    `UID:${a.codice}@clinica-rossetti.demo`,
    `DTSTAMP:${timbro}`,
    `DTSTART;TZID=Europe/Rome:${locale(a.giorno, a.ora)}`,
    `DTEND;TZID=Europe/Rome:${locale(a.giorno, a.ora, a.minuti)}`,
    `SUMMARY:${pulisci(`${a.motivo} per ${a.animale} · Clinica Rossetti`)}`,
    `LOCATION:${pulisci(`${CLINICA.nome}, ${CLINICA.via}, ${CLINICA.cap} ${CLINICA.citta}`)}`,
    `DESCRIPTION:${pulisci(descrizione)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${pulisci(`Domani: ${a.motivo} per ${a.animale}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function scaricaIcs(a: Appuntamento) {
  const blob = new Blob([creaIcs(a)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `visita-${a.codice}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
