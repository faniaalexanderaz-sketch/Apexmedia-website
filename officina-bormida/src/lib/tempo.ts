import { FESTIVI, GIORNI, ORARI } from "@/data/officina";

// Tutto ragiona sull'ora di Alessandria (Europe/Rome), qualunque sia il fuso di chi guarda.

const TZ = "Europe/Rome";

export type Ora = { data: string; giorno: number; minuti: number };

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function parti(d: Date) {
  const p: Record<string, string> = {};
  for (const x of fmt.formatToParts(d)) p[x.type] = x.value;
  return p;
}

export function oraRoma(d = new Date()): Ora {
  const p = parti(d);
  const data = `${p.year}-${p.month}-${p.day}`;
  return { data, giorno: giornoDi(data), minuti: Number(p.hour) * 60 + Number(p.minute) };
}

export function giornoDi(data: string) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g)).getUTCDay();
}

export function aggiungiGiorni(data: string, n: number) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g + n)).toISOString().slice(0, 10);
}

export function minuti(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** "08:00" → "8", "18:30" → "18:30" */
export function oraBreve(hhmm: string) {
  const [h, m] = hhmm.split(":");
  return m === "00" ? String(Number(h)) : `${Number(h)}:${m}`;
}

export function fasceDel(data: string) {
  if (FESTIVI.includes(data.slice(5))) return [];
  return ORARI[giornoDi(data)] ?? [];
}

/** Converte data + ora di Roma in un istante UTC (gestisce l'ora legale). */
export function romaToUtc(data: string, ora: string): Date {
  const [y, m, g] = data.split("-").map(Number);
  const [h, mi] = ora.split(":").map(Number);
  const ipotesi = Date.UTC(y, m - 1, g, h, mi);
  const p = parti(new Date(ipotesi));
  const vista = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  return new Date(ipotesi - (vista - ipotesi));
}

export type Apertura = { aperto: boolean; testo: string; sotto: string };

/** Il badge dell'header: "Aperti · chiudiamo alle 18:30" o "Chiusi · riapriamo domani alle 8". */
export function apertura(o: Ora = oraRoma()): Apertura {
  const oggi = fasceDel(o.data);
  for (const f of oggi) {
    if (o.minuti >= minuti(f.da) && o.minuti < minuti(f.a)) {
      return { aperto: true, testo: "Aperti", sotto: `chiudiamo alle ${oraBreve(f.a)}` };
    }
  }
  const dopo = oggi.find((f) => minuti(f.da) > o.minuti);
  if (dopo) {
    const pausa = oggi.some((f) => minuti(f.a) <= o.minuti);
    return { aperto: false, testo: pausa ? "In pausa" : "Chiusi", sotto: `riapriamo alle ${oraBreve(dopo.da)}` };
  }
  for (let i = 1; i <= 10; i++) {
    const data = aggiungiGiorni(o.data, i);
    const fasce = fasceDel(data);
    if (fasce.length) {
      const quando = i === 1 ? "domani" : GIORNI[giornoDi(data)];
      return { aperto: false, testo: "Chiusi", sotto: `riapriamo ${quando} alle ${oraBreve(fasce[0].da)}` };
    }
  }
  return { aperto: false, testo: "Chiusi", sotto: "" };
}
