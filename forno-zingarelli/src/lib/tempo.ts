import { GIORNI, orariDel } from "./dati";

// Tutto ragiona sull'ora di Alessandria (Europe/Rome), qualunque sia il fuso di chi guarda.

const TZ = "Europe/Rome";

export type Ora = {
  data: string; // YYYY-MM-DD
  giorno: number; // 0 = domenica
  minuti: number; // minuti dalla mezzanotte
};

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
  const d = new Date(Date.UTC(y, m - 1, g + n));
  return d.toISOString().slice(0, 10);
}

export function minuti(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function hhmm(min: number) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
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

export type StatoForno =
  | { tipo: "aperto"; testo: string; sotto: string }
  | { tipo: "scalda"; testo: string; sotto: string }
  | { tipo: "chiuso"; testo: string; sotto: string };

/** Il badge in alto: forno acceso, si sta scaldando o chiuso (con la prossima apertura). */
export function statoForno(o: Ora = oraRoma()): StatoForno {
  const oggi = orariDel(o.data, o.giorno);
  for (const f of oggi) {
    if (o.minuti >= minuti(f.da) && o.minuti < minuti(f.a)) {
      return { tipo: "aperto", testo: "Forno acceso", sotto: `fino alle ${f.a}` };
    }
  }
  const prossimaOggi = oggi.find((f) => minuti(f.da) > o.minuti);
  if (prossimaOggi) {
    const mancano = minuti(prossimaOggi.da) - o.minuti;
    if (mancano <= 90) return { tipo: "scalda", testo: "Il forno si sta scaldando", sotto: `apriamo alle ${prossimaOggi.da}` };
    return { tipo: "chiuso", testo: `Apriamo alle ${prossimaOggi.da}`, sotto: "" };
  }
  for (let i = 1; i <= 7; i++) {
    const g = (o.giorno + i) % 7;
    const fasce = orariDel(aggiungiGiorni(o.data, i), g);
    if (fasce.length) {
      const sotto = !oggi.length ? (o.giorno === 1 ? "oggi il forno riposa" : "oggi siamo chiusi") : "";
      return { tipo: "chiuso", testo: `Apriamo ${i === 1 ? "domani" : GIORNI[g]} alle ${fasce[0].da}`, sotto };
    }
  }
  return { tipo: "chiuso", testo: "Chiuso", sotto: "" };
}
