import { GIORNI_BREVI, MESI_BREVI, OFFICINA } from "@/data/officina";
import { aggiungiGiorni, fasceDel, giornoDi, minuti, oraRoma, romaToUtc, type Ora } from "./tempo";

// Prenotazione finta: giorni, fasce e auto sostitutive calcolati qui, in modo stabile.

export const FASCE = [
  { id: "08-09", etichetta: "8:00 – 9:00", da: "08:00", a: "09:00" },
  { id: "09-10", etichetta: "9:00 – 10:00", da: "09:00", a: "10:00" },
  { id: "14-15", etichetta: "14:00 – 15:00", da: "14:00", a: "15:00" },
];

export type GiornoLavoro = { data: string; giorno: number; pieno: boolean; sostitutive: number };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100;
}

/** Prossimi n giorni lavorativi, da domani. Lunedì e sabato si riempiono prima. */
export function giorniLavorativi(n = 14, o: Ora = oraRoma()): GiornoLavoro[] {
  const out: GiornoLavoro[] = [];
  for (let i = 1; out.length < n && i < 40; i++) {
    const data = aggiungiGiorni(o.data, i);
    if (!fasceDel(data).length) continue;
    const g = giornoDi(data);
    const soglia = g === 1 || g === 6 ? 34 : 14;
    const pieno = hash(`giorno|${data}`) < soglia;
    const h = hash(`auto|${data}`);
    const sostitutive = h < 40 ? 0 : h < 75 ? 1 : 2;
    out.push({ data, giorno: g, pieno, sostitutive });
  }
  return out;
}

export type StatoFascia = "libera" | "piena" | "chiusa";

export function statoFascia(data: string, fascia: (typeof FASCE)[number]): StatoFascia {
  const aperto = fasceDel(data).some((f) => minuti(fascia.da) >= minuti(f.da) && minuti(fascia.a) <= minuti(f.a));
  if (!aperto) return "chiusa";
  return hash(`fascia|${data}|${fascia.id}`) < 22 ? "piena" : "libera";
}

export function dataBreve(data: string) {
  const [, m, g] = data.split("-").map(Number);
  return `${GIORNI_BREVI[giornoDi(data)]} ${g} ${MESI_BREVI[m - 1]}`;
}

export function dataLunga(data: string) {
  const [y, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, g)).toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** Numero di pratica nel formato dell'officina: OB-AAMM-NNNN. */
export function numeroPratica(seme: string, data: string) {
  let h = 0;
  for (let i = 0; i < seme.length; i++) h = (Math.imul(h, 31) + seme.charCodeAt(i)) >>> 0;
  return `OB-${data.slice(2, 4)}${data.slice(5, 7)}-${String(h % 10000).padStart(4, "0")}`;
}

/** Telefono italiano: cellulare (3xx) o fisso (0xx), 9–11 cifre, con o senza +39. */
export function telefonoValido(s: string) {
  const c = s.replace(/[\s./-]/g, "").replace(/^(\+39|0039)/, "");
  return /^(3\d{8,9}|0\d{5,10})$/.test(c);
}

function ics(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function piega(riga: string) {
  const out: string[] = [];
  let r = riga;
  while (r.length > 74) {
    out.push(r.slice(0, 74));
    r = " " + r.slice(74);
  }
  out.push(r);
  return out.join("\r\n");
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** File .ics vero: si apre con Calendario, Google Calendar e Outlook. */
export function fileCalendario(p: { numero: string; data: string; fascia: (typeof FASCE)[number]; targa: string; lavori: string }) {
  const inizio = romaToUtc(p.data, p.fascia.da);
  const fine = romaToUtc(p.data, p.fascia.a);
  const dove = `${OFFICINA.nome}, ${OFFICINA.indirizzo}, ${OFFICINA.cap} ${OFFICINA.citta}`;
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Officina Morandini//Prenotazioni demo//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${p.numero}@officinamorandini.example`,
    `DTSTAMP:${ics(new Date())}`,
    `DTSTART:${ics(inizio)}`,
    `DTEND:${ics(fine)}`,
    `SUMMARY:${esc(`Consegna auto ${p.targa} · ${OFFICINA.nome}`)}`,
    `LOCATION:${esc(dove)}`,
    `DESCRIPTION:${esc(`Pratica ${p.numero}\nLavori: ${p.lavori}\nPorta il libretto di circolazione.\nDemo Apex Media: nessuna prenotazione è stata inviata.`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT12H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc("Domani porti l'auto in officina")}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return righe.map(piega).join("\r\n");
}

export function scaricaTesto(nome: string, testo: string, tipo: string) {
  const blob = new Blob([testo], { type: tipo });
  scaricaBlob(nome, blob);
}

export function scaricaBlob(nome: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
