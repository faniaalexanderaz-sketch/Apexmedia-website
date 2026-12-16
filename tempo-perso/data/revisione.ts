export const TIPI = [
  { id: "manuale", nome: "Meccanico a carica manuale", da: 180, nota: "Si carica girando la corona" },
  { id: "automatico", nome: "Meccanico automatico", da: 210, nota: "Si carica muovendo il polso" },
  { id: "cronografo", nome: "Cronografo", da: 280, nota: "Ha i pulsanti per cronometrare" },
  { id: "quarzo", nome: "Al quarzo", da: 90, nota: "Va a pila: pila, guarnizioni, pulizia" },
] as const;

export const PROBLEMI = [
  { id: "ferma", nome: "Si ferma", nota: "Anche se carico", extra: 0 },
  { id: "avanti", nome: "Va avanti o indietro", nota: "Più di 30 secondi al giorno", extra: 0 },
  { id: "appannato", nome: "Si è appannato", nota: "Condensa sotto il vetro: portalo subito", extra: 40 },
  { id: "completa", nome: "Revisione completa", nota: "Non lo apre nessuno da più di 5 anni", extra: 0 },
  { id: "vetro", nome: "Vetro o corona rotti", nota: "Ricambi originali o rifatti al tornio", extra: 60 },
] as const;

export const FASI = [
  { id: "ricevuto", nome: "Ricevuto in bottega", nota: "Foto all'arrivo, numero di pratica, controllo della marcia." },
  { id: "diagnosi", nome: "Diagnosi e preventivo", nota: "Smontiamo la cassa, misuriamo ampiezza e scarto. Preventivo scritto: senza il tuo sì non si va avanti." },
  { id: "smontaggio", nome: "Smontaggio e lavaggio", nota: "Il movimento si separa in più di cento pezzi, tre bagni a ultrasuoni." },
  { id: "rimontaggio", nome: "Rimontaggio e olio", nota: "Molla del bariletto nuova, undici punti di lubrificazione." },
  { id: "regolazione", nome: "Regolazione", nota: "Sei posizioni sul cronocomparatore, fino a −2/+6 secondi al giorno." },
  { id: "collaudo", nome: "Collaudo di 7 giorni", nota: "Sul rotore di prova, poi prova di tenuta all'acqua." },
  { id: "pronto", nome: "Pronto", nota: "Ti chiamiamo. Garanzia di 2 anni sulla revisione." },
] as const;

// Pratica di esempio per "Stato della riparazione".
export const PRATICA_ESEMPIO = {
  codice: "TP-R-0418",
  orologio: "Automatico anni '70, cassa 36 mm",
  arrivo: "2026-11-21",
  fase: 4, // indice in FASI (regolazione)
  note: [
    { data: "2026-11-21", testo: "Arrivato con il kit. Marcia: −47 s/giorno, ampiezza 190°." },
    { data: "2026-11-24", testo: "Preventivo accettato: 210 €. Molla del bariletto da sostituire." },
    { data: "2026-12-02", testo: "Lavato e rimontato. Ampiezza dopo l'olio: 285°." },
    { data: "2026-12-12", testo: "In regolazione: +3 s/giorno in posizione quadrante in alto." },
  ],
};

export const FASCE = ["9:30", "10:30", "11:30", "15:30", "16:30", "17:30", "18:30"];
