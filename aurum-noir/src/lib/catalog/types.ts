// Modello del catalogo. Prezzi in centesimi di euro, pesi in grammi.
// In produzione prezzi, varianti e stock arrivano da Shopify (vedi ../shopify.ts):
// questi tipi restano gli stessi, così le pagine non cambiano.

export type Conservazione = "ambiente" | "refrigerato" | "surgelato";

export type CategoriaId =
  | "caviale"
  | "iberico"
  | "eccellenze-italiane"
  | "tartufo"
  | "dal-mare"
  | "cofanetti";

export type Occasione = "celebrazione" | "regalo" | "cena-privata" | "aziendale" | "yacht-eventi";

/** Render neutro mostrato finché non arrivano le foto dal pannello. */
export type Visual =
  | { kind: "tin"; tone: "argento" | "oro" | "ambra" | "acciaio" | "grafite" | "avorio" | "bronzo" }
  | { kind: "tris" }
  | { kind: "ham" }
  | { kind: "paleta" }
  | { kind: "slices" }
  | { kind: "boned" }
  | { kind: "cured"; tone: "lomo" | "chorizo" }
  | { kind: "culatello" }
  | { kind: "wedge"; tone: "40" | "60" | "72" }
  | { kind: "bottle"; tone: "aceto" | "olio" }
  | { kind: "bottarga" }
  | { kind: "saffron" }
  | { kind: "truffle"; tone: "nero" | "bianco" }
  | { kind: "jar"; tone: "miele" | "burro" | "salsa" | "carpaccio" | "ventresca" | "manuka" }
  | { kind: "salmon" }
  | { kind: "crab" }
  | { kind: "wagyu" }
  | { kind: "box"; tone: "rito" | "dehesa" | "italia" | "absolu" | "misura" }
  | { kind: "spoon" }
  | { kind: "icebowl" }
  | { kind: "knife" }
  | { kind: "stand" }
  | { kind: "service" };

/** Foto del prodotto (in /public/foto). Se manca si vede il render disegnato. */
export type ConFoto = Visual & { foto?: string };

export interface Variante {
  id: string;
  /** Etichetta del formato: "50 g", "Busta 100 g", "7,5–8 kg" */
  label: string;
  /** Peso netto in grammi (per il prezzo al kg). 0 per accessori e servizi. */
  grammi: number;
  prezzo: number;
  stock: number;
  /** ID variante Shopify (gid://shopify/ProductVariant/…) quando collegato */
  shopifyId?: string;
}

export interface Degustazione {
  grana?: string;
  colore?: string;
  sapore?: string;
  consistenza?: string;
  stagionatura?: string;
  alimentazione?: string;
}

export interface InfoObbligatorie {
  denominazione: string;
  ingredienti: string;
  allergeni: string;
  conservazione: string;
  operatore: string;
  origine: string;
  /** Quantità netta: se assente si usa il formato scelto */
  quantita?: string;
  note?: string;
}

export interface Prodotto {
  slug: string;
  categoria: CategoriaId;
  nome: string;
  /** Riga breve sotto il nome: specie, razza o selezione */
  sottotitolo: string;
  produttore?: string;
  origine: string;
  specie?: string;
  razza?: string;
  stagionaturaMesi?: number;
  conservazione: Conservazione;
  /** Durata una volta ricevuto */
  durata: { chiuso: string; aperto?: string };
  varianti: Variante[];
  /** "prenotazione": ordinabile con preavviso; "concierge": solo su richiesta (Riserva) */
  modalita?: "prenotazione" | "concierge";
  /** Giorni di preavviso prima della spedizione (prenotazioni) */
  preavvisoGiorni?: number;
  /** Mesi di stagione (1-12), anche a cavallo d'anno: { da: 11, a: 3 } */
  stagione?: { da: number; a: number };
  /** Quotazione indicativa al kg per i prodotti venduti a peso (Riserva) */
  quotazioneKg?: number;
  occasioni: Occasione[];
  /** Accessori e servizi: niente prezzo al kg; i servizi si richiedono, non si mettono nel carrello */
  tipo?: "accessorio" | "servizio";
  /** Prezzo "a partire da" dei servizi su preventivo */
  prezzoDa?: number;
  icona?: boolean;
  riserva?: boolean;
  descrizione: string;
  degustazione?: Degustazione;
  servizio?: { come: string; quantita: string; abbinamenti: string[] };
  tracciabilita: { origine: string; allevamento: string; cites?: string };
  info: InfoObbligatorie;
  completaIlRito?: string[];
  daRegalare?: string[];
  visual: ConFoto;
  /** Foto caricate dal pannello (Shopify). Vuoto = render neutro. */
  immagini?: { url: string; alt: string; width: number; height: number }[];
}

export interface Categoria {
  id: CategoriaId;
  nome: string;
  nomeBreve: string;
  claim: string;
  descrizione: string;
  atmosfera: string;
  /** Effetto di movimento della categoria nella home */
  effetto: "perle" | "coltello" | "contatore" | "maschera" | "onda" | "nessuno";
}
