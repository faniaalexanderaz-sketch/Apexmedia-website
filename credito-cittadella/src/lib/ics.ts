import { romaAUtc } from "./tempo";

const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** File .ics vero (RFC 5545), con orari convertiti in UTC dall'ora di Alessandria. */
export function creaIcs(o: { uid: string; giorno: string; inizio: number; durata: number; titolo: string; descrizione: string; luogo: string }) {
  const da = romaAUtc(o.giorno, o.inizio);
  const a = new Date(da.getTime() + o.durata * 60_000);
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Credito Cittadella (demo)//Prenotazioni//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${o.uid}@credito-cittadella.demo`,
    `DTSTAMP:${z(new Date())}`,
    `DTSTART:${z(da)}`,
    `DTEND:${z(a)}`,
    `SUMMARY:${esc(o.titolo)}`,
    `DESCRIPTION:${esc(o.descrizione)}`,
    `LOCATION:${esc(o.luogo)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Promemoria appuntamento (demo)",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.join("\r\n");
}

export function scarica(nome: string, contenuto: BlobPart, tipo: string) {
  const url = URL.createObjectURL(new Blob([contenuto], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
