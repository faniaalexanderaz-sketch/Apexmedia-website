/* Prenotazione della videochiamata: orari, giorni e scelte.
   Vale per la home e per /pacchetto-2027 (components/prenota/Prenota.tsx) e per il controllo sul server. */

import { scadenzaTesto } from "@content/pacchetto-2027";

/** Quanti giorni avanti si può prenotare, partendo da domani. */
export const GIORNI_AVANTI = 60;

/** Orari proposti, ora di Roma. Prima delle 13 stanno in "Mattina", dopo in "Pomeriggio". */
export const ORARI = ["9:30", "11:00", "12:30", "14:30", "16:00", "17:30", "18:30"] as const;

/**
 * Giorni o singoli orari in cui NON siete disponibili (ferie, altri impegni).
 * Un giorno intero: "2027-02-11". Un orario: "2027-02-11|16:00".
 * Domeniche e festivi nazionali sono già esclusi.
 */
export const CHIUSURE: readonly string[] = [];

export const DURATA_MINUTI = 20;

export const MEZZI = [
  { id: "meet", testo: "Google Meet", frase: "su Google Meet" },
  { id: "whatsapp", testo: "Videochiamata WhatsApp", frase: "in videochiamata WhatsApp" },
  { id: "telefono", testo: "Telefonata", frase: "al telefono" },
] as const;
export type MezzoId = (typeof MEZZI)[number]["id"];

/**
 * "Di cosa hai bisogno?": facoltativo, più scelte. In home è il primo passo della prenotazione.
 * `sotto` spiega i due pacchetti. `vecchia`: non si sceglie più, resta per leggere le prenotazioni già arrivate.
 */
export const ESIGENZE = [
  { id: "sito", testo: "Sito web" },
  { id: "app", testo: "Applicazione" },
  { id: "gestionale", testo: "Gestionale" },
  { id: "social", testo: "Gestione social" },
  { id: "performance", testo: "Pacchetto performance", sotto: "Pubblicità su Google e Meta" },
  { id: "completo", testo: "Pacchetto tutto insieme", sotto: "Sito, social e pubblicità" },
  { id: "offerta", testo: "Offerta sito + CRM" },
  { id: "consiglio", testo: "Non lo so ancora", sotto: "Lo capiamo insieme" },
  { id: "clienti", testo: "Più clienti", vecchia: true },
  { id: "pubblicita", testo: "Pubblicità", vecchia: true },
] as const satisfies readonly { id: string; testo: string; sotto?: string; vecchia?: true }[];
export type EsigenzaId = (typeof ESIGENZE)[number]["id"];

/** Quelle da mostrare: l'offerta solo finché è attiva. */
export const esigenzeDaMostrare = (offerta: boolean): { id: EsigenzaId; testo: string; sotto?: string }[] =>
  ESIGENZE.filter((e) => !("vecchia" in e) && (offerta || e.id !== "offerta")).map((e) => (e.id === "offerta" ? { ...e, sotto: `Fino al ${scadenzaTesto().breve}` } : e));

export const mezzoValido = (v: unknown): v is MezzoId => MEZZI.some((m) => m.id === v);
export const esigenzaValida = (v: unknown): v is EsigenzaId => ESIGENZE.some((e) => e.id === v);
export const testoMezzo = (id: string | null | undefined) => MEZZI.find((m) => m.id === id)?.testo ?? "";
export const testoEsigenze = (ids: readonly string[]) => ESIGENZE.filter((e) => ids.includes(e.id)).map((e) => e.testo).join(", ");
