/* File .ics vero per l'appuntamento. Orari in ora locale di Roma. */

export type Evento = { codice: string; titolo: string; descrizione: string; luogo: string; data: string; inizio: string; fine: string };

const pulisci = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const compatta = (data: string, ora: string) => `${data.replace(/-/g, "")}T${ora.replace(":", "")}00`;

/* Le righe oltre 75 caratteri vanno spezzate (RFC 5545). */
function piega(riga: string): string {
  if (riga.length <= 75) return riga;
  const parti: string[] = [riga.slice(0, 75)];
  for (let i = 75; i < riga.length; i += 74) parti.push(" " + riga.slice(i, i + 74));
  return parti.join("\r\n");
}

export function creaICS(e: Evento, creato: Date = new Date()): string {
  const timbro = creato.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ghilardi Viaggi//Sito dimostrativo//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Europe/Rome",
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${e.codice.toLowerCase()}@ghilardiviaggi.example`,
    `DTSTAMP:${timbro}`,
    `DTSTART;TZID=Europe/Rome:${compatta(e.data, e.inizio)}`,
    `DTEND;TZID=Europe/Rome:${compatta(e.data, e.fine)}`,
    `SUMMARY:${pulisci(e.titolo)}`,
    `DESCRIPTION:${pulisci(e.descrizione)}`,
    `LOCATION:${pulisci(e.luogo)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Appuntamento Ghilardi Viaggi",
    "TRIGGER:-PT2H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.map(piega).join("\r\n") + "\r\n";
}

export function scaricaICS(e: Evento) {
  const blob = new Blob([creaICS(e)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `appuntamento-${e.codice}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
