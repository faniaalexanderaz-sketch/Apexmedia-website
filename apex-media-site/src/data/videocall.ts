/** Testi e scelte della prenotazione della videochiamata in home (components/sections/Videocall.tsx). */

export const ESIGENZE = [
  { id: "clienti", testo: "Più clienti e più chiamate", breve: "Trovare più clienti" },
  { id: "sito", testo: "Un sito nuovo o da rifare", breve: "Sito web" },
  { id: "social", testo: "Social e video che funzionano", breve: "Social e video" },
  { id: "pubblicita", testo: "Pubblicità su Meta e Google", breve: "Pubblicità" },
  { id: "gestionale", testo: "Prenotazioni, gestionale o app", breve: "Prenotazioni e gestionale" },
  { id: "consiglio", testo: "Non lo so, consigliatemi voi", breve: "Un consiglio su da dove partire" },
] as const;

export type EsigenzaId = (typeof ESIGENZE)[number]["id"];

/** Orari proposti: l'orario vero lo confermiamo noi su WhatsApp. */
export const ORARI = ["9:30", "11:00", "12:30", "14:30", "16:00", "17:30", "18:30"] as const;

export const MEZZI = [
  { id: "meet", testo: "Google Meet" },
  { id: "whatsapp", testo: "Videochiamata WhatsApp" },
  { id: "telefono", testo: "Telefonata" },
] as const;

export type MezzoId = (typeof MEZZI)[number]["id"];

export const DURATA = "20 minuti";
