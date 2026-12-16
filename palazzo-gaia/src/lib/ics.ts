import { PALAZZO } from "@data/palazzo";
import type { Camera } from "@data/camere";
import type { Prenotazione } from "./store";

const pulisci = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

/** File .ics vero (evento di più giorni) per il soggiorno. */
export function creaIcs(p: Prenotazione, c: Camera) {
  const d = (s: string) => s.replaceAll("-", "");
  const ora = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Palazzo Gaia//Demo Apex Media//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}@palazzo-gaia.demo`,
    `DTSTAMP:${ora}`,
    `DTSTART;VALUE=DATE:${d(p.arrivo)}`,
    `DTEND;VALUE=DATE:${d(p.partenza)}`,
    `SUMMARY:${pulisci(`Palazzo Gaia · Camera ${c.id} ${c.nome}`)}`,
    `LOCATION:${pulisci(`${PALAZZO.nome}, ${PALAZZO.indirizzo}, ${PALAZZO.cap} ${PALAZZO.citta}`)}`,
    `DESCRIPTION:${pulisci(
      `Prenotazione ${p.codice}\nCheck-in ${PALAZZO.checkIn}, check-out ${PALAZZO.checkOut}.\nDEMO di Apex Media: attività non reale, nessuna camera è stata prenotata davvero.`,
    )}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.join("\r\n");
}

export function scaricaIcs(p: Prenotazione, c: Camera) {
  const blob = new Blob([creaIcs(p, c)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `palazzo-gaia-${p.codice}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
