import { CHIUSURE, GIORNI_BREVI, MESI, ORARI } from "@data/locale";

// Tutto ragiona sull'ora di Alessandria (Europe/Rome), qualunque sia il fuso di chi guarda.
const TZ = "Europe/Rome";

export type Ora = { data: string; giorno: number; minuti: number; secondi: number };

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

function parti(d: Date) {
  const p: Record<string, string> = {};
  for (const x of fmt.formatToParts(d)) p[x.type] = x.value;
  return p;
}

export function oraRoma(d = new Date()): Ora {
  const p = parti(d);
  const data = `${p.year}-${p.month}-${p.day}`;
  return { data, giorno: giornoDi(data), minuti: Number(p.hour) * 60 + Number(p.minute), secondi: Number(p.second) };
}

export function giornoDi(data: string) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g)).getUTCDay();
}

export function aggiungiGiorni(data: string, n: number) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g + n)).toISOString().slice(0, 10);
}

export const minuti = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const hhmm = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

/** Converte data + ora di Roma in un istante UTC (gestisce l'ora legale). */
export function romaToUtc(data: string, ora: string): Date {
  const [y, m, g] = data.split("-").map(Number);
  const [h, mi] = ora.split(":").map(Number);
  const ipotesi = Date.UTC(y, m - 1, g, h, mi);
  const p = parti(new Date(ipotesi));
  const vista = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  return new Date(ipotesi - (vista - ipotesi));
}

export const meseGiorno = (data: string) => data.slice(5);
export const chiuso = (data: string) => CHIUSURE.includes(meseGiorno(data));

export function dataBreve(data: string) {
  const [, m, g] = data.split("-").map(Number);
  return `${GIORNI_BREVI[giornoDi(data)]} ${g} ${MESI[m - 1]}`;
}

export function dataParti(data: string) {
  const [, m, g] = data.split("-").map(Number);
  return { giorno: GIORNI_BREVI[giornoDi(data)], numero: g, mese: MESI[m - 1] };
}

/** Fasce aperte che toccano "adesso", considerando la coda notturna del giorno prima. */
export type Stato = { aperto: boolean; testo: string; notte: boolean };

export function statoLocale(o: Ora, serataStasera: { inizio: string } | null): Stato {
  const ieri = aggiungiGiorni(o.data, -1);
  const fIeri = ORARI[giornoDi(ieri)];
  // coda della notte prima (es. sabato 1:30 dentro la fascia di venerdì 7–27)
  if (!chiuso(ieri) && minuti(fIeri.a) > 1440 && o.minuti < minuti(fIeri.a) - 1440) {
    return { aperto: true, notte: true, testo: `Aperto · si balla fino alle ${hhmm(minuti(fIeri.a))}` };
  }
  const f = ORARI[o.giorno];
  if (!chiuso(o.data)) {
    if (o.minuti < minuti(f.da)) return { aperto: false, notte: false, testo: `Chiuso · apriamo alle ${hhmm(minuti(f.da))}` };
    if (o.minuti < minuti(f.a)) {
      if (serataStasera) {
        if (o.minuti >= minuti("21:00") && o.minuti < minuti(serataStasera.inizio))
          return { aperto: true, notte: true, testo: `Stasera: DJ set dalle ${serataStasera.inizio}` };
        if (o.minuti >= minuti(serataStasera.inizio))
          return { aperto: true, notte: true, testo: `DJ set in corso · fino alle ${hhmm(minuti(f.a))}` };
        return { aperto: true, notte: false, testo: `Aperto · stasera DJ set dalle ${serataStasera.inizio}` };
      }
      return { aperto: true, notte: false, testo: `Aperto · chiude alle ${hhmm(minuti(f.a))}` };
    }
  }
  const domani = aggiungiGiorni(o.data, 1);
  const fd = ORARI[giornoDi(domani)];
  return { aperto: false, notte: false, testo: `Chiuso · domani apriamo alle ${hhmm(minuti(fd.da))}` };
}

/** Giorno o Notte secondo l'orologio: 7:00–20:59 Giorno, il resto Notte. */
export const modoDaOra = (o: Ora) => (o.minuti >= 420 && o.minuti < 1260 ? "giorno" : "notte");
