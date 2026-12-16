const pad = (n: number) => String(n).padStart(2, "0");
const utc = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};
const esc = (s: string) => s.replace(/[\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");

export function creaIcs(o: { uid: string; inizio: number; minuti: number; titolo: string; luogo: string; descrizione: string }) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cinema Moderno (demo)//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${o.uid}@cinema-moderno.demo`,
    `DTSTAMP:${utc(Date.now())}`,
    `DTSTART:${utc(o.inizio)}`,
    `DTEND:${utc(o.inizio + o.minuti * 60000)}`,
    `SUMMARY:${esc(o.titolo)}`,
    `LOCATION:${esc(o.luogo)}`,
    `DESCRIPTION:${esc(o.descrizione)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT45M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tra 45 minuti al Cinema Moderno",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function scarica(nome: string, testo: string, tipo = "text/calendar;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([testo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
