// Modello dati del CRM. Ogni tabella del futuro database ha qui il suo tipo:
// i nomi dei campi sono quelli che diventeranno le colonne (vedi README).

export const ZONE = [
  "Centro",
  "Pista",
  "Pista Vecchia",
  "Cristo",
  "Orti",
  "Galimberti",
  "Spinetta",
  "Valle San Bartolomeo",
] as const;
export type Zona = (typeof ZONE)[number];

export const CLASSI = ["A4", "A3", "A2", "A1", "B", "C", "D", "E", "F", "G"] as const;
export type ClasseEnergetica = (typeof CLASSI)[number];

export type Contratto = "vendita" | "affitto";
export type Tipologia = "Appartamento" | "Attico" | "Casa indipendente" | "Villa a schiera" | "Loft";

export type IdAgente = "franco" | "chiara" | "marco" | "elena";
export type Agente = {
  id: IdAgente;
  nome: string;
  cognome: string;
  ruolo: string;
  telefono: string;
  /** Colore della persona nell'agenda e nei grafici (validato per daltonismo). */
  colore: string;
  foto: string;
};

/** Preferenza sul piano: "qualsiasi", niente piano terra, oppure solo piani alti (dal 3°). */
export type PreferenzaPiano = "qualsiasi" | "noTerra" | "alti";

/** Criteri di ricerca di un acquirente (o inquilino). null = "non importa". */
export type Criteri = {
  contratto: Contratto;
  zone: Zona[];
  budgetMax: number;
  mqMin: number;
  localiMin: number;
  piano: PreferenzaPiano;
  ascensore: boolean;
  box: boolean;
  giardino: boolean;
  classeMin: ClasseEnergetica | null;
};

export type StatoImmobile = "disponibile" | "inTrattativa" | "venduto" | "ritirato";

export type Mandato = {
  tipo: "esclusiva" | "non esclusiva";
  inizio: string; // yyyy-mm-dd
  scadenza: string;
};

export type Immobile = {
  id: string;
  rif: string; // TC-0412
  contratto: Contratto;
  tipologia: Tipologia;
  indirizzo: string; // "Via Milano 41"
  zona: Zona;
  prezzo: number; // € (affitto: canone mensile)
  storicoPrezzi: { data: string; prezzo: number }[];
  mq: number;
  locali: number;
  bagni: number;
  piano: number; // 0 = terra
  pianiEdificio: number;
  ascensore: boolean;
  box: boolean;
  giardino: boolean;
  balcone: boolean;
  classe: ClasseEnergetica;
  speseCondominio: number; // € al mese
  anno: number;
  riscaldamento: "autonomo" | "centralizzato";
  descrizione: string;
  foto: string[]; // vuoto = si vede la planimetria
  agenteId: IdAgente;
  proprietarioId: string;
  mandato: Mandato;
  stato: StatoImmobile;
  pubblicatoIl: string;
  /** Coordinate sulla mappa stilizzata (0-1000 x 0-700). */
  mappa: { x: number; y: number };
};

export type TipoContatto = "acquirente" | "venditore" | "proprietario" | "inquilino";
export const FONTI = ["Sito", "Idealista", "Immobiliare.it", "Cartello", "Passaparola", "Social"] as const;
export type Fonte = (typeof FONTI)[number];
export type StatoContatto = "nuovo" | "attivo" | "caldo" | "in pausa" | "chiuso";

export type Documento = { id: string; nome: string; tipo: "pdf" | "jpg"; peso: string; caricatoIl: string };

export type Contatto = {
  id: string;
  nome: string;
  cognome: string;
  telefono: string;
  email: string;
  tipo: TipoContatto;
  agenteId: IdAgente;
  fonte: Fonte;
  stato: StatoContatto;
  criteri: Criteri | null;
  prossimaAzione: { testo: string; data: string } | null;
  documenti: Documento[];
  note: string;
  creatoIl: string; // ISO
};

export type TipoAttivita = "chiamata" | "email" | "whatsapp" | "visita" | "nota" | "proposta";
export type Attivita = {
  id: string;
  contattoId: string;
  immobileId?: string;
  tipo: TipoAttivita;
  data: string; // ISO
  testo: string;
  agenteId: IdAgente;
};

export type Interesse = "alto" | "medio" | "basso";
export type Visita = {
  id: string;
  immobileId: string;
  contattoId: string;
  agenteId: IdAgente;
  inizio: string; // ISO locale "yyyy-mm-ddThh:mm"
  durata: number; // minuti
  stato: "programmata" | "fatta" | "annullata";
  feedback?: { interesse: Interesse; testo: string };
};

export const FASI = ["primoContatto", "visitaFatta", "proposta", "controproposta", "accettata", "rogito", "persa"] as const;
export type Fase = (typeof FASI)[number];
export const MOTIVI_PERSA = [
  "Prezzo troppo alto",
  "Mutuo non concesso",
  "Ha comprato con un'altra agenzia",
  "Ha cambiato idea",
  "Venditore ritirato",
  "Altro",
] as const;
export type MotivoPersa = (typeof MOTIVI_PERSA)[number];

export type Trattativa = {
  id: string;
  immobileId: string;
  contattoId: string;
  agenteId: IdAgente;
  fase: Fase;
  valore: number; // prezzo proposto/concordato
  inFaseDal: string; // ISO
  creataIl: string;
  chiusaIl?: string; // rogito o persa
  motivoPersa?: MotivoPersa;
  notaPersa?: string;
};

export type EsitoMatch = { immobileId: string; contattoId: string; esito: "proposto" | "scartato"; motivo?: string; data: string };

/** Provvigione incassata (rogito fatto o canone firmato). Alimenta il grafico degli ultimi 6 mesi. */
export type Incasso = { id: string; data: string; agenteId: IdAgente; importo: number; descrizione: string; trattativaId?: string };

export type FiltroSalvato = {
  id: string;
  nome: string;
  tipo: TipoContatto | "tutti";
  agente: IdAgente | "tutti";
  fonte: Fonte | "tutte";
  stato: StatoContatto | "tutti";
  budgetMin: number;
  budgetMax: number;
};

export type Impostazioni = {
  provvigioneAcquirente: number; // % sul prezzo
  provvigioneVenditore: number;
  iva: number; // %
  mensilitaAffitto: number; // provvigione affitti in mensilità
  fontiAttive: Fonte[];
  giorniFermaColonna: number; // dopo quanti giorni una card si colora
};

export type BozzaImmobile = Partial<Omit<Immobile, "id" | "rif" | "storicoPrezzi" | "mappa">> & { passo: number };

export type Dati = {
  versione: number;
  generatoIl: string;
  agenti: Agente[];
  immobili: Immobile[];
  contatti: Contatto[];
  attivita: Attivita[];
  visite: Visita[];
  trattative: Trattativa[];
  incassi: Incasso[];
  esitiMatch: EsitoMatch[];
  filtri: FiltroSalvato[];
  impostazioni: Impostazioni;
  bozza: BozzaImmobile | null;
};
