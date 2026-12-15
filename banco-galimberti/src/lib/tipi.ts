// Modello dati di Banco. Tutti gli importi sono in CENTESIMI interi (number intero, mai decimali).
// Le quantità a peso sono in grammi interi; le quantità in fattura in millesimi (1 pz = 1000).

export type Ruolo = "titolare" | "commessa";

export type IdReparto = "salumeria" | "formaggi" | "gastronomia" | "panetteria" | "vini" | "dispensa";

/** Aliquote IVA ordinarie italiane usate in bottega. 0 = operazione senza IVA (serve una Natura). */
export type Aliquota = 4 | 10 | 22 | 0;

/** Codici Natura FatturaPA usati qui (operazioni senza IVA). */
export type Natura = "N1" | "N2.2" | "N3.5" | "N4";

export type Unita = "pezzo" | "peso";

export type Articolo = {
  id: string;
  codice: string; // codice interno, es. SAL-004
  ean: string; // 13 cifre, per la lettura barcode simulata
  nome: string;
  reparto: IdReparto;
  unita: Unita;
  /** Prezzo al pubblico IVA inclusa: al pezzo, oppure al kg per gli articoli a peso. */
  prezzo: number;
  /** Costo d'acquisto (IVA esclusa), stessa unità del prezzo: serve per il margine. */
  costo: number;
  aliquota: Aliquota;
  natura?: Natura;
  /** Scorta in pezzi, o in grammi per gli articoli a peso. */
  scorta: number;
  scortaMinima: number;
  attivo: boolean;
};

export type Sconto = { tipo: "perc" | "euro"; valore: number }; // perc: intero 0–100; euro: centesimi

/** Riga di vendita al banco: prezzi IVA inclusa. */
export type RigaBanco = {
  id: string;
  articoloId?: string;
  descrizione: string;
  unita: Unita;
  /** pezzi (unita = pezzo) oppure grammi (unita = peso) */
  quantita: number;
  prezzo: number; // al pezzo o al kg, IVA inclusa
  aliquota: Aliquota;
  natura?: Natura;
  sconto?: Sconto;
};

export type MetodoPagamento = "contanti" | "carta" | "buono";

export type Pagamento = { metodo: MetodoPagamento; importo: number };

export type Scontrino = {
  id: string;
  numero: number; // progressivo del giorno
  quando: string; // ISO data e ora
  operatore: Ruolo;
  righe: RigaBanco[];
  scontoTotale?: Sconto;
  nota?: string;
  pagamenti: Pagamento[];
  /** Contanti consegnati dal cliente (se ha pagato in contanti), per calcolare il resto. */
  contantiRicevuti?: number;
  resto: number;
  totale: number;
  annullo?: { quando: string; da: Ruolo; approvatoDa: Ruolo; motivo: string };
  fatturaId?: string;
};

export type Sospeso = { id: string; etichetta: string; quando: string; righe: RigaBanco[]; scontoTotale?: Sconto; nota?: string };

export type ModalitaPagamento = "MP01" | "MP05" | "MP08" | "MP12"; // contanti, bonifico, carta, RiBa

/** Riga di fattura: prezzo unitario al netto dell'IVA. */
export type RigaFattura = {
  id: string;
  articoloId?: string;
  descrizione: string;
  quantita: number; // millesimi: 1 pezzo = 1000, 0,350 kg = 350
  unitaMisura: string; // "pz", "kg", "persone", "servizio"
  prezzo: number; // centesimi, al netto IVA, per unità
  aliquota: Aliquota;
  natura?: Natura;
  scontoPerc?: number; // intero 0–100
};

export type StatoSdi = "bozza" | "inviata" | "consegnata" | "scartata" | "mancata";

export type EventoSdi = { stato: StatoSdi; quando: string; nota?: string };

export type TipoDocumento = "TD01" | "TD04";

export type Fattura = {
  id: string;
  tipo: TipoDocumento;
  anno: number;
  numero: number | null; // assegnato all'emissione, mai prima
  data: string; // AAAA-MM-GG
  clienteId: string;
  righe: RigaFattura[];
  modalita: ModalitaPagamento;
  scadenza: string; // AAAA-MM-GG
  note?: string;
  collegataA?: string; // per la nota di credito: id della fattura stornata
  daScontrino?: string; // id dello scontrino trasformato
  /** Imposta per aliquota fissata (solo da scontrino): differisce dal calcolo al massimo di 1 cent. */
  impostaFissata?: Partial<Record<string, number>>;
  stato: StatoSdi;
  timeline: EventoSdi[];
  idSdi?: string;
  nomeFile?: string;
  scarto?: { codice: string; titolo: string; spiegazione: string; comeCorreggere: string };
  incasso?: { data: string; importo: number };
  creata: string;
};

export type Cliente = {
  id: string;
  ragioneSociale: string;
  piva: string;
  cf: string;
  codiceDestinatario: string; // 7 caratteri, "0000000" se si usa la PEC
  pec?: string;
  indirizzo: string;
  cap: string;
  comune: string;
  provincia: string;
  email?: string;
  telefono?: string;
  referente?: string;
  note?: string;
};

/** Giornata dello storico: il riassunto della chiusura (gli scontrini interi restano solo per gli ultimi giorni). */
export type Giornata = {
  data: string;
  scontrini: number;
  annulli: number;
  lordoPerAliquota: Partial<Record<string, number>>; // chiave "10", "22", "4"...
  perMetodo: Record<MetodoPagamento, number>;
  perOra: number[]; // scontrini per ora, dalle 8 alle 20 (13 valori)
  perArticolo: Record<string, [number, number]>; // id -> [quantità (pz o g), lordo]
};

export type Chiusura = {
  data: string;
  chiusaIl: string;
  da: Ruolo;
  fondoCassa: number;
  attesiContanti: number;
  contati: number;
  conta: Record<string, number>; // taglio in centesimi -> quantità
  differenza: number;
};

export type VoceLog = { id: string; quando: string; chi: Ruolo; azione: string; dettaglio: string };

export type Negozio = {
  ragioneSociale: string;
  insegna: string;
  piva: string;
  cf: string;
  indirizzo: string;
  cap: string;
  comune: string;
  provincia: string;
  telefono: string;
  email: string;
  pec: string;
  iban: string;
  banca: string;
  regimeFiscale: "RF01";
  fondoCassa: number;
};

export type Dati = {
  versione: number;
  generatoIl: string;
  negozio: Negozio;
  articoli: Articolo[];
  clienti: Cliente[];
  scontrini: Scontrino[]; // dettaglio: ultimi giorni + oggi
  storico: Giornata[]; // giornate riassunte (prima del dettaglio)
  storicoAnnoScorso: Record<string, number>; // "2025-12" -> incasso del mese (banco + fatture), giorno per giorno sotto
  storicoAnnoScorsoGiorni: Record<string, number[]>; // "2025-12" -> incasso cumulato per giorno del mese
  fatture: Fattura[];
  sospesi: Sospeso[];
  chiusure: Chiusura[];
  log: VoceLog[];
  invii: number; // contatore degli invii allo SdI simulati (decide gli scarti)
};
