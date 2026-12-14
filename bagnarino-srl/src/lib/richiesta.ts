/**
 * Regole del modulo "Richiamami", condivise tra pagina (controlli subito, senza
 * librerie) e server (zod, in api/richiamami). Messaggi in italiano chiaro.
 */
import { FASCE_ORARIE, TIPI_RICHIESTA } from "@/config/site";

export type TipoRichiesta = (typeof TIPI_RICHIESTA)[number]["id"];
export type FasciaOraria = (typeof FASCE_ORARIE)[number]["id"];

export const ID_TIPI = TIPI_RICHIESTA.map((t) => t.id) as [TipoRichiesta, ...TipoRichiesta[]];
export const ID_FASCE = FASCE_ORARIE.map((f) => f.id) as [FasciaOraria, ...FasciaOraria[]];

export const LIMITI = { nome: 80, attivita: 120, messaggio: 600, modello: 120 } as const;

/**
 * Messaggi di base: sul sito valgono quelli scelti dalla titolare (src/content/modello.ts,
 * sezione "avvisi di errore"), che arrivano qui come `MessaggiModulo`. Questi restano
 * il ripiego e servono alle email.
 */
export const MESSAGGI = {
  tipo: "Scegli di cosa hai bisogno.",
  nome: "Scrivi il tuo nome.",
  telefonoVuoto: "Scrivi il numero a cui richiamarti.",
  telefono: "Controlla il numero: deve essere un cellulare o un fisso italiano, ad esempio 347 123 4567.",
  privacy: "Per essere richiamato serve il tuo consenso al trattamento dei dati.",
  generico: "Non siamo riusciti a inviare la richiesta. Riprova tra un momento.",
  troppe: "Hai già inviato più richieste in pochi minuti. Se è urgente, chiamaci.",
} as const;
export type MessaggiModulo = Record<keyof typeof MESSAGGI, string>;

/** Toglie spazi, punti, trattini e il prefisso italiano: "+39 347 123 4567" → "3471234567" */
export function normalizzaTelefono(v: string): string {
  return v
    .replace(/[\s.\-/()]/g, "")
    .replace(/^(\+39|0039)/, "");
}

/** Cellulare (3xx, 9 o 10 cifre) o fisso (0 + da 5 a 10 cifre) italiano */
export function telefonoValido(v: string): boolean {
  const n = normalizzaTelefono(v);
  return /^3\d{8,9}$/.test(n) || /^0\d{5,10}$/.test(n);
}

/** Per leggerlo bene nell'email e sullo scontrino: 347 123 4567 */
const PREFISSI_TRE = new Set("010 011 015 019 030 031 035 039 040 041 045 049 050 051 055 059 070 071 075 079 080 081 085 089 090 091 095 099".split(" "));

export function formattaTelefono(v: string): string {
  const n = normalizzaTelefono(v);
  if (/^3\d{8,9}$/.test(n)) return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  if (/^0\d{5,10}$/.test(n)) {
    // Fissi: prefisso di 2 cifre (Milano, Roma), di 3 nelle grandi città, altrimenti di 4 (0131 Alessandria)
    const lungo = /^0[26]/.test(n) ? 2 : PREFISSI_TRE.has(n.slice(0, 3)) ? 3 : 4;
    return `${n.slice(0, lungo)} ${n.slice(lungo)}`;
  }
  return n;
}

export type CampiModulo = {
  tipo: string;
  nome: string;
  telefono: string;
  attivita: string;
  fascia_oraria: string;
  messaggio: string;
  privacy: boolean;
};

export type ErroriModulo = Partial<Record<"tipo" | "nome" | "telefono" | "privacy", string>>;

export function controlla(c: CampiModulo, m: MessaggiModulo = MESSAGGI): ErroriModulo {
  const e: ErroriModulo = {};
  if (!ID_TIPI.includes(c.tipo as TipoRichiesta)) e.tipo = m.tipo;
  if (c.nome.trim().length < 2) e.nome = m.nome;
  if (!c.telefono.trim()) e.telefono = m.telefonoVuoto;
  else if (!telefonoValido(c.telefono)) e.telefono = m.telefono;
  if (!c.privacy) e.privacy = m.privacy;
  return e;
}

export const etichettaTipo = (id: string) => TIPI_RICHIESTA.find((t) => t.id === id)?.etichetta ?? id;
export const etichettaFascia = (id: string | null) => FASCE_ORARIE.find((f) => f.id === id)?.etichetta ?? null;
