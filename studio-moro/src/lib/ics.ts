import { STUDIO } from "@data/studio";
import { nomeCompleto, persona } from "@data/equipe";
import { motivo } from "@data/motivi";
import type { Prenotazione } from "./agenda";
import { romaToUtc } from "./tempo";

const stampa = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const pulisci = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** File .ics vero, con promemoria il giorno prima. */
export function ics(p: Prenotazione, adesso = new Date()) {
  const da = romaToUtc(p.data, p.inizio);
  const a = new Date(da.getTime() + p.durata * 60000);
  const chi = persona(p.persona);
  const titolo = `${motivo(p.motivo).nome} · ${STUDIO.breve}`;
  const descr = `Codice ${p.codice}. Con ${chi ? nomeCompleto(chi) : "lo studio"}.\nPorta tessera sanitaria, radiografie recenti ed elenco dei farmaci.\nPer spostare: ${STUDIO.telefono}.\n(Demo Apex Media: prenotazione non inviata.)`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Studio Dentistico Maffei//Prenotazioni demo//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.codice}@studio-maffei`,
    `DTSTAMP:${stampa(adesso)}`,
    `DTSTART:${stampa(da)}`,
    `DTEND:${stampa(a)}`,
    `SUMMARY:${pulisci(titolo)}`,
    `LOCATION:${pulisci(`${STUDIO.nome}, ${STUDIO.via}, ${STUDIO.cap} ${STUDIO.citta}`)}`,
    `DESCRIPTION:${pulisci(descr)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${pulisci(titolo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function scaricaIcs(p: Prenotazione) {
  const blob = new Blob([ics(p)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const el = document.createElement("a");
  el.href = url;
  el.download = `studio-maffei-${p.codice}.ics`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
