// File .ics vero (RFC 5545) scaricato nel browser.
const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const esc = (s: string) => s.replace(/[\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");

export function scaricaIcs(o: { titolo: string; inizio: Date; minuti: number; luogo: string; note: string; uid: string }) {
  const fine = new Date(o.inizio.getTime() + o.minuti * 60000);
  const testo = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tempo Perso//Demo Apex Media//IT",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${o.uid}@tempoperso.demo`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(o.inizio)}`,
    `DTEND:${fmt(fine)}`,
    `SUMMARY:${esc(o.titolo)}`,
    `LOCATION:${esc(o.luogo)}`,
    `DESCRIPTION:${esc(o.note)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([testo], { type: "text/calendar;charset=utf-8" }));
  a.download = `${o.uid}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function codice(prefisso: string) {
  const c = "ACDEFHJKLMNPRTUVWXY3479";
  let s = "";
  for (let i = 0; i < 4; i++) s += c[Math.floor(Math.random() * c.length)];
  return `${prefisso}-${s}`;
}

/** prossimi giorni lavorativi della bottega (mar–sab) */
export function giorniAperti(n: number, da = new Date()) {
  const out: Date[] = [];
  const d = new Date(da);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  while (out.length < n) {
    const g = d.getDay();
    if (g !== 0 && g !== 1) out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}
