import { LOCALE } from "@data/locale";
import { aggiungiGiorni, minuti, romaToUtc } from "./tempo";

const ics = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const pulisci = (s: string) => s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");

/** File .ics vero: si apre con Calendario, Google Calendar, Outlook. Gli orari dopo mezzanotte vanno al giorno dopo. */
export function fileCalendario(p: { titolo: string; data: string; inizio: string; fine: string; codice: string; dettagli: string }) {
  const dataInizio = minuti(p.inizio) < 360 ? aggiungiGiorni(p.data, 1) : p.data;
  const inizio = romaToUtc(dataInizio, p.inizio);
  let fine = romaToUtc(minuti(p.fine) < minuti(p.inizio) ? aggiungiGiorni(dataInizio, 1) : dataInizio, p.fine);
  if (fine <= inizio) fine = new Date(inizio.getTime() + 3 * 3600000);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Vetro Bar & Club//Demo//IT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}@vetro.demo`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(inizio)}`,
    `DTEND:${ics(fine)}`,
    `SUMMARY:${pulisci(p.titolo)}`,
    `LOCATION:${pulisci(`${LOCALE.nome} ${LOCALE.sottotitolo}, ${LOCALE.via}, ${LOCALE.cap} ${LOCALE.citta}`)}`,
    `DESCRIPTION:${pulisci(`${p.dettagli}\nCodice ${p.codice}.\nDemo: nessuna prenotazione è stata inviata.`)}`,
    "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", `DESCRIPTION:${pulisci(p.titolo)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function scarica(nome: string, contenuto: Blob | string, tipo = "text/calendar;charset=utf-8") {
  const blob = typeof contenuto === "string" ? new Blob([contenuto], { type: tipo }) : contenuto;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
