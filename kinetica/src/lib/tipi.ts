// Modello dati di Kinetica. Lo stesso schema vale per lo store locale della demo
// e per le tabelle Postgres di un cliente vero (vedi README).

export type IdCorso = "functional" | "mobility" | "kettlebell" | "boxe" | "pilates" | "core" | "hiit" | "personal";
export type Livello = "Base" | "Intermedio" | "Per tutti";

export type Corso = {
  id: IdCorso;
  nome: string;
  durata: number; // minuti
  livello: Livello;
  descrizione: string;
  cosaPortare: string;
  capienza: number;
};

export type Trainer = {
  id: string;
  nome: string;
  breve: string; // nome corto per calendario
  specializzazione: string;
  certificazioni: string[];
  foto: string;
  bio: string;
};

/** Orario fisso della settimana (1 = lunedì … 6 = sabato). */
export type SlotSettimana = { id: string; corso: IdCorso; giorno: number; ora: string; trainer: string };

/** Una lezione in un giorno preciso. */
export type Lezione = {
  id: string;
  corso: IdCorso;
  trainer: string;
  data: string; // YYYY-MM-DD
  ora: string; // HH:MM
  capienza: number;
  iscritti: string[]; // id iscritti
  attesa: string[]; // id iscritti in lista d'attesa
};

export type TipoAbbonamento = "mensile" | "trimestrale" | "dieci";

export type Abbonamento = {
  tipo: TipoAbbonamento;
  inizio: string;
  scadenza: string;
  ingressiTotali?: number; // solo "dieci"
  ingressiUsati?: number;
};

export type Iscritto = {
  id: string;
  nome: string;
  cognome: string;
  telefono: string;
  telefonoVero?: boolean; // true solo se inserito da una persona nella demo
  email: string;
  iscrittoIl: string;
  abbonamento: Abbonamento;
  note: string;
  daLead?: string;
};

export type TipoPagamento = TipoAbbonamento | "personal";
export type Pagamento = {
  id: string;
  iscritto: string;
  data: string;
  importo: number;
  tipo: TipoPagamento;
  metodo: "Carta" | "Contanti" | "Bonifico";
};

export type Fonte = "Sito web" | "Instagram" | "Passaparola" | "Volantino";
export type Fase = "nuovo" | "contattato" | "prova" | "provaFatta" | "iscritto" | "perso";
export type MotivoPerso = "Prezzo" | "Orari" | "Distanza" | "Non risponde";

export type Attivita = {
  id: string;
  tipo: "creato" | "chiamata" | "messaggio" | "nota" | "fase";
  testo: string;
  data: string; // ISO completo
};

export type Lead = {
  id: string;
  nome: string;
  telefono: string;
  telefonoVero?: boolean;
  fonte: Fonte;
  obiettivo: string;
  corsoInteresse?: IdCorso;
  giornoPreferito?: string;
  fase: Fase;
  motivoPerso?: MotivoPerso;
  creatoIl: string; // ISO
  faseDal: string; // ISO
  attivita: Attivita[];
  prossimaAzione?: { testo: string; data: string };
  iscritto?: string;
  nuovo?: boolean; // appena arrivato dal sito: evidenziato nel CRM
};

export type Dati = {
  versione: number;
  generatoIl: string;
  iscritti: Iscritto[];
  lead: Lead[];
  lezioni: Lezione[];
  pagamenti: Pagamento[];
  /** Nome con cui il titolare firma i messaggi WhatsApp. */
  firma: string;
};
