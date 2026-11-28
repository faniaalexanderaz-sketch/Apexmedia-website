/* Tipi condivisi tra server e client dello Studio Apex. */

export type StatoLavoro = "in_coda" | "in_lavorazione" | "da_guardare" | "fatto";
export type Ricorrenza = "mensile" | "una_tantum";

/** Dati del cliente che finiscono sulla fattura. */
export type DatiFatturazione = { ragioneSociale?: string; piva?: string; cf?: string; indirizzo?: string; cap?: string; citta?: string; provincia?: string; email?: string; pec?: string; sdi?: string };
export type Cliente = { id: number; nome: string; settore: string; colore: string; sito: string | null; attivo: boolean; note: string; fatturazione: DatiFatturazione };
/** Il tuo modello di fattura: intestazione Apex Media, regime fiscale, pagamento. */
export type ModelloFattura = {
  intestazione: string; titolare: string; indirizzo: string; piva: string; cf: string; email: string; telefono: string; sito: string;
  iban: string; intestatarioConto: string;
  regime: "forfettario" | "ordinario"; aliquota: number; bolloACliente: boolean;
  giorniScadenza: number; nota: string;
  /** "ricevuta" (prestazione occasionale, senza partita IVA) o "fattura" */
  tipo: "ricevuta" | "fattura";
  /** chi firma, separati da virgola (es. "Alexander Fania, Federico Delfino") */
  firme: string;
  /** la frase legale in fondo */
  dicitura: string;
  /** città nel piè di pagina */
  citta: string;
  /** da che numero parte la numerazione (per continuare quelle già date a mano) */
  primoNumero: number;
};
export const MODELLO_VUOTO: ModelloFattura = {
  intestazione: "Apex Media", titolare: "", indirizzo: "", piva: "", cf: "", email: "", telefono: "", sito: "infoapex.eu",
  iban: "", intestatarioConto: "", regime: "forfettario", aliquota: 22, bolloACliente: true, giorniScadenza: 15, nota: "Grazie per la fiducia!",
  tipo: "ricevuta", firme: "", dicitura: "Operazione fuori campo IVA (art. 5 D.P.R. 633/72).", citta: "", primoNumero: 1,
};
export type Servizio = { id: number; clienteId: number; nome: string; importo: number; ricorrenza: Ricorrenza; dal: string; al: string | null };
/** Una voce della ricevuta: "Sito web" con i suoi punti e il prezzo. */
export type RigaRicevuta = { titolo: string; punti: string[]; importo: number };
export type Fattura = {
  id: number; clienteId: number; servizioId: number | null; mese: string | null;
  /** l'oggetto in alto (es. "Sito web Bagnarino Coworking e dominio") */
  descrizione: string; importo: number; emessaIl: string; scadenza: string; pagataIl: string | null;
  /** "33" (o "12/2026" per le vecchie); si mette da solo */
  numero: string | null;
  /** la riga piccola sotto l'oggetto (es. "Sito consegnato e funzionante.") */
  sottotitolo: string | null;
  /** le voci; vuoto = una sola voce con descrizione e importo */
  righe: RigaRicevuta[];
};

/** I tuoi pacchetti, pronti da toccare quando fai una ricevuta. `importo: null` = il prezzo lo scegli tu all'ultimo. */
export type Pacchetto = { id: string; nome: string; sotto: string; importo: number | null; mensile: boolean; punti: string[] };
export const PACCHETTI: Pacchetto[] = [
  { id: "g300", nome: "Gestione social", sotto: "Contenuti", importo: 300, mensile: true, punti: ["Piano editoriale e contenuti per i social", "Pubblicazione e gestione dei profili"] },
  { id: "g500", nome: "Gestione social + funnel", sotto: "Contenuti e funnel", importo: 500, mensile: true, punti: ["Contenuti e gestione dei profili social", "Funnel per trasformare i contatti in clienti"] },
  { id: "g700", nome: "Gestione completa", sotto: "Contenuti, funnel e strategia", importo: 700, mensile: true, punti: ["Contenuti e gestione dei profili social", "Funnel per trasformare i contatti in clienti", "Strategia e analisi dei risultati ogni mese"] },
  { id: "sito", nome: "Sito web", sotto: "Prezzo che decidi tu", importo: null, mensile: false, punti: ["Progettazione e realizzazione del sito", "Pubblicazione online e prime modifiche"] },
  { id: "dominio", nome: "Dominio", sotto: "Primo anno", importo: 50, mensile: false, punti: ["Registrazione e gestione del dominio per il primo anno"] },
];
/** `auto: true` = riga calcolata dal tracciamento del sito (click, prenotazioni, spesa), non modificabile qui. */
export type Campagna = { id: number; clienteId: number; mese: string; canale: string; spesa: number; contatti: number; ricavo: number | null; auto?: boolean };
export type Lavoro = {
  id: number; agente: string; clienteId: number | null; titolo: string; brief: string;
  stato: StatoLavoro; risultato: string | null; revisione: string | null; creatoIl: string; aggiornatoIl: string;
  /** YYYY-MM-DD; se c'è, l'agente te la ricorda quando si avvicina */
  scadenza: string | null;
};
export type Regola = { id: number; testo: string; agente: string | null; creatoIl: string };

export type Dati = {
  /** true = nessun database collegato: dati di esempio che spariscono al riavvio */
  demo: boolean;
  /** true = ANTHROPIC_API_KEY o GEMINI_API_KEY presente: gli agenti scrivono davvero */
  ai: boolean;
  oggi: string; // YYYY-MM-DD, fuso Europe/Rome
  ora: number; // 0-23, per il saluto
  obiettivoMese: number;
  modelloFattura: ModelloFattura;
  /** cosa trasmette la TV del relax: il gioco, una tua immagine o un tuo video (link) */
  tv: SchermoTv;
  clienti: Cliente[];
  servizi: Servizio[];
  fatture: Fattura[];
  campagne: Campagna[];
  lavori: Lavoro[];
  regole: Regola[];
};

export type Risposta = { ok: true; dati: Dati; nuovoId?: number } | { ok: false; errore: string };

export const CANALI = ["Google Ads", "Meta Ads", "TikTok Ads", "Altro"] as const;
export const COLORI_CLIENTE = ["#5b2eff", "#2f6bff", "#17b26a", "#ff8a3d", "#e5484d", "#0fb5ae", "#d6409f", "#8a6d1f"] as const;
export const SERVIZI_SUGGERITI = ["Gestione social", "Google Ads", "Meta Ads", "Sito web", "Manutenzione sito", "Video e reel", "Shooting foto"] as const;

export type SchermoTv = { tipo: "gioco" } | { tipo: "immagine"; versione: string } | { tipo: "video"; src: string };
