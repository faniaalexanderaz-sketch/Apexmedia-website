import { SALONE } from "@data/salone";
import { NOMI_FASE, servizio } from "@data/servizi";
import { stylist } from "@data/stylist";
import type { Prenotazione } from "./agenda";
import { hhmm, romaToUtc } from "./tempo";

const stampa = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const pulisci = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

function evento(uid: string, data: string, inizio: number, durata: number, titolo: string, descr: string) {
  const da = romaToUtc(data, inizio);
  const a = new Date(da.getTime() + durata * 60000);
  return [
    "BEGIN:VEVENT",
    `UID:${uid}@studio-nove`,
    `DTSTAMP:${stampa(new Date())}`,
    `DTSTART:${stampa(da)}`,
    `DTEND:${stampa(a)}`,
    `SUMMARY:${pulisci(titolo)}`,
    `LOCATION:${pulisci(`${SALONE.nome}, ${SALONE.via}, ${SALONE.cap} ${SALONE.citta}`)}`,
    `DESCRIPTION:${pulisci(descr)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${pulisci(titolo)}`,
    "END:VALARM",
    "END:VEVENT",
  ];
}

/** File .ics vero: durata = somma delle fasi; se c'è, anche il test di sensibilità. */
export function ics(p: Prenotazione) {
  const durata = p.fasi.reduce((t, f) => t + f.min, 0);
  let m = p.inizio;
  const scaletta = p.fasi
    .map((f) => {
      const r = `${hhmm(m)}–${hhmm(m + f.min)} ${NOMI_FASE[f.tipo]}`;
      m += f.min;
      return r;
    })
    .join("\n");
  const nomi = p.servizi.map((id) => servizio(id).nome).join(" + ");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Studio N9//Prenotazioni demo//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...evento(
      p.codice,
      p.data,
      p.inizio,
      durata,
      `${nomi} · ${SALONE.nome}`,
      `Codice ${p.codice}. Con ${stylist(p.stylist)?.nome.split(" ")[0]}.\n${scaletta}\nSposti o cancelli gratis fino a 24 ore prima.\n(Demo Apex Media: prenotazione non inviata.)`,
    ),
  ];
  if (p.test) righe.push(...evento(`${p.codice}-test`, p.test.data, p.test.inizio, 10, `Test di sensibilità · ${SALONE.nome}`, `Dieci minuti, gratis. Serve almeno 48 ore prima del colore (${p.codice}).`));
  righe.push("END:VCALENDAR");
  return righe.join("\r\n");
}

export function scaricaIcs(p: Prenotazione) {
  const blob = new Blob([ics(p)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `studio-n9-${p.codice}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
