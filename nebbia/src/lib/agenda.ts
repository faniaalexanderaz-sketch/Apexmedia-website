// Calendario delle prove in bottega: martedì–sabato, mezz'ora, alcuni orari già presi (finti ma stabili).
export type Giorno = { iso: string; data: Date; festa?: boolean; orari: { ora: string; libero: boolean }[] };

const ORARI_FERIALI = ["10:30", "11:30", "12:30", "16:00", "17:00", "18:30"];
const ORARI_SABATO = ["10:00", "11:00", "12:00", "15:00", "16:30", "18:00"];

function occupato(iso: string, ora: string) {
  let h = 0;
  for (const c of iso + ora) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3 === 0;
}

export function isoLocale(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Restituisce le prossime `settimane` settimane a partire dal martedì della settimana corrente.
// festività nazionali a data fissa: la bottega è chiusa (Pasquetta cade di lunedì, già chiuso)
const FESTE = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];

export function calendario(oggi: Date, settimane = 3): (Giorno | null)[] {
  const inizio = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  const dow = inizio.getDay(); // 0 dom … 6 sab
  const martedi = new Date(inizio);
  martedi.setDate(inizio.getDate() - ((dow + 5) % 7));
  const celle: (Giorno | null)[] = [];
  for (let s = 0; s < settimane; s++) {
    for (let g = 0; g < 5; g++) {
      const d = new Date(martedi);
      d.setDate(martedi.getDate() + s * 7 + g);
      if (d <= inizio) {
        celle.push(null);
        continue;
      }
      const iso = isoLocale(d);
      const base = d.getDay() === 6 ? ORARI_SABATO : ORARI_FERIALI;
      const festa = FESTE.includes(iso.slice(5));
      celle.push({ iso, data: d, festa, orari: base.map((ora) => ({ ora, libero: !festa && !occupato(iso, ora) })) });
    }
  }
  return celle;
}

const due = (n: number) => String(n).padStart(2, "0");

// File .ics vero (ora locale di Roma), 30 minuti.
export function creaIcs(o: { codice: string; iso: string; ora: string; nome: string; via: string }) {
  const [a, m, g] = o.iso.split("-").map(Number);
  const [hh, mm] = o.ora.split(":").map(Number);
  const fine = new Date(a, m - 1, g, hh, mm + 30);
  const inizio = `${a}${due(m)}${due(g)}T${due(hh)}${due(mm)}00`;
  const fineS = `${fine.getFullYear()}${due(fine.getMonth() + 1)}${due(fine.getDate())}T${due(fine.getHours())}${due(fine.getMinutes())}00`;
  const adesso = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nebbia Profumi (demo Apex Media)//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${o.codice}@nebbia.example`,
    `DTSTAMP:${adesso}`,
    `DTSTART;TZID=Europe/Rome:${inizio}`,
    `DTEND;TZID=Europe/Rome:${fineS}`,
    `SUMMARY:Prova dei profumi da Nebbia (${o.codice})`,
    `LOCATION:${o.via}\\, Alessandria`,
    `DESCRIPTION:Prova in bottega per ${o.nome}. Mezz'ora\\, gratuita. Demo Apex Media: attività non reale.`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Prova in bottega da Nebbia",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
