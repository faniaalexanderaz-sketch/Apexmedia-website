/**
 * PROMEMORIA VERIFICAZIONE (piano Plus) — regole condivise tra pagina e server.
 * La scadenza è la data dell'ultima verifica + INTERVALLO_VERIFICA_MESI (site.ts).
 */
import { INTERVALLO_VERIFICA_MESI } from "@/config/site";
import { MESSAGGI as BASE, telefonoValido } from "@/lib/richiesta";

export const LIMITI_PROMEMORIA = { nome: 80, attivita: 120 } as const;
/** Una verifica più vecchia di così è quasi certamente un errore di battitura */
const ANNI_INDIETRO = 15;

export const MESSAGGI_PROMEMORIA = {
  nome: BASE.nome,
  telefonoVuoto: "Scrivi il numero a cui avvisarti.",
  telefono: BASE.telefono,
  attivita: "Scrivi il nome dell’attività.",
  dataVuota: "Scegli la data dell’ultima verifica.",
  dataFutura: "La data non può essere nel futuro.",
  dataVecchia: "Controlla l’anno: questa data è troppo lontana.",
  privacy: "Per avvisarti serve il tuo consenso al trattamento dei dati.",
  generico: "Non siamo riusciti a salvare il promemoria. Riprova tra un momento.",
  troppe: BASE.troppe,
} as const;
/** Sul sito valgono le frasi scelte dalla titolare (modello dei contenuti); queste sono il ripiego */
export type MessaggiPromemoria = Record<keyof typeof MESSAGGI_PROMEMORIA, string>;

export type CampiPromemoria = { nome: string; telefono: string; attivita: string; ultima_verifica: string; privacy: boolean };
export type ErroriPromemoria = Partial<Record<"nome" | "telefono" | "attivita" | "ultima_verifica" | "privacy", string>>;

const DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "2025-03-31" → data a mezzogiorno UTC (così il fuso orario non sposta mai il giorno) */
export function leggiData(v: string): Date | null {
  const m = DATA.exec(v);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
}

export const scriviData = (d: Date) => d.toISOString().slice(0, 10);
export const oggi = () => scriviData(new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 12)));

/** Ultima verifica + N mesi. Il 31 agosto + 6 mesi fa 28 (o 29) febbraio, non 3 marzo. */
export function prossimaScadenza(ultima: string, mesi: number = INTERVALLO_VERIFICA_MESI): string | null {
  const d = leggiData(ultima);
  if (!d) return null;
  const giorno = d.getUTCDate();
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + mesi, 1, 12));
  const ultimoDelMese = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0, 12)).getUTCDate();
  r.setUTCDate(Math.min(giorno, ultimoDelMese));
  return scriviData(r);
}

/** 14 dicembre 2028 */
export function dataInChiaro(v: string): string {
  const d = leggiData(v);
  return d ? new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d) : v;
}

export function erroreData(v: string, m: MessaggiPromemoria = MESSAGGI_PROMEMORIA): string | undefined {
  if (!v) return m.dataVuota;
  const d = leggiData(v);
  if (!d) return m.dataVuota;
  const adesso = leggiData(oggi())!;
  if (d > adesso) return m.dataFutura;
  if (d.getUTCFullYear() < adesso.getUTCFullYear() - ANNI_INDIETRO) return m.dataVecchia;
  return undefined;
}

export function controllaPromemoria(c: CampiPromemoria, m: MessaggiPromemoria = MESSAGGI_PROMEMORIA): ErroriPromemoria {
  const e: ErroriPromemoria = {};
  if (c.nome.trim().length < 2) e.nome = m.nome;
  if (!c.telefono.trim()) e.telefono = m.telefonoVuoto;
  else if (!telefonoValido(c.telefono)) e.telefono = m.telefono;
  if (c.attivita.trim().length < 2) e.attivita = m.attivita;
  const d = erroreData(c.ultima_verifica, m);
  if (d) e.ultima_verifica = d;
  if (!c.privacy) e.privacy = m.privacy;
  return e;
}
