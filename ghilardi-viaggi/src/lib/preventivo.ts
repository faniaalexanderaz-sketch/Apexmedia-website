/* Richiesta di preventivo: forma dei dati, controlli e tempi di risposta. */

export type Ritmo = "lento" | "medio" | "intenso";
export type Sistemazione = "essenziale" | "comoda" | "superiore";

export type Bozza = {
  destinazione: string; // slug di un viaggio, "altro" oppure "consiglio"
  altraDestinazione: string;
  mese: string; // "AAAA-MM" oppure ""
  flessibile: boolean;
  durata: number; // giorni
  adulti: number;
  ragazzi: number; // sotto i 12 anni
  budget: number; // euro per persona
  ritmo: Ritmo;
  sistemazione: Sistemazione;
  interessi: string[];
  nome: string;
  telefono: string;
  email: string;
  note: string;
  consenso: boolean;
};

export const BOZZA_VUOTA: Bozza = {
  destinazione: "",
  altraDestinazione: "",
  mese: "",
  flessibile: true,
  durata: 10,
  adulti: 2,
  ragazzi: 0,
  budget: 2500,
  ritmo: "medio",
  sistemazione: "comoda",
  interessi: [],
  nome: "",
  telefono: "",
  email: "",
  note: "",
  consenso: false,
};

export const INTERESSI = ["Natura e cammini", "Città e musei", "Cucina e mercati", "Mare", "Fotografia", "Treni e strade panoramiche", "Artigianato", "Fauna"];
export const PASSI = ["Destinazione", "Periodo", "Partecipanti", "Budget", "Stile", "Contatti"] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Errori del passo indicato (0–5). Chiave = campo, valore = messaggio da mostrare sotto il campo. */
export function errori(b: Bozza, passo: number): Record<string, string> {
  const e: Record<string, string> = {};
  if (passo === 0) {
    if (!b.destinazione) e.destinazione = "Scegliere una destinazione oppure «Consigliatemi voi».";
    if (b.destinazione === "altro" && b.altraDestinazione.trim().length < 2) e.altraDestinazione = "Scrivere il paese o la zona.";
  }
  if (passo === 1) {
    if (!b.mese && !b.flessibile) e.mese = "Indicare il mese oppure segnare che le date sono libere.";
    if (b.durata < 2 || b.durata > 45) e.durata = "La durata va da 2 a 45 giorni.";
  }
  if (passo === 2) {
    if (b.adulti < 1) e.adulti = "Serve almeno un adulto.";
    if (b.adulti + b.ragazzi > 24) e.adulti = "Oltre le 24 persone la richiesta passa dai gruppi: telefonare in agenzia.";
  }
  if (passo === 3) {
    if (b.budget < 300) e.budget = "Il budget minimo per persona è 300 €.";
  }
  if (passo === 5) {
    if (b.nome.trim().length < 3) e.nome = "Scrivere nome e cognome.";
    const cifre = b.telefono.replace(/\D/g, "");
    if (!EMAIL.test(b.email.trim()) && cifre.length < 8) e.email = "Serve un'email valida oppure un numero di telefono.";
    if (b.email.trim() && !EMAIL.test(b.email.trim())) e.email = "L'email non è scritta correttamente.";
    if (b.telefono.trim() && cifre.length < 8) e.telefono = "Il numero è troppo corto.";
    if (!b.consenso) e.consenso = "Per inviare la richiesta serve il consenso.";
  }
  return e;
}

/* "Entro 48 ore lavorative": salta sabato pomeriggio e domenica. Restituisce la data limite. */
export function rispostaEntro(da: Date): Date {
  const d = new Date(da.getTime());
  let ore = 48;
  while (ore > 0) {
    d.setHours(d.getHours() + 1);
    const g = d.getDay();
    if (g !== 0 && g !== 6) ore--;
  }
  return d;
}
