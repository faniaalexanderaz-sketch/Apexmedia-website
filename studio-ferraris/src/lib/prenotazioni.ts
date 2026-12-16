// Archivio locale della demo: tutto resta nel browser, nessun dato viene inviato.
import type { IdAvvocato } from "@data/avvocati";
import type { Risposte } from "./percorso";

export const CHIAVE = "ferraris-bianchi-demo";

export type Prenotazione = {
  codice: string;
  avvocato: IdAvvocato;
  modalita: "studio" | "video";
  data: string;
  ora: string;
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  note: string;
  risposte?: Risposte;
  creata: string;
};

export function leggi(): Prenotazione[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(CHIAVE) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function salva(p: Prenotazione) {
  const tutte = leggi().filter((x) => x.codice !== p.codice);
  tutte.push(p);
  localStorage.setItem(CHIAVE, JSON.stringify(tutte));
}

export function annulla(codice: string) {
  localStorage.setItem(CHIAVE, JSON.stringify(leggi().filter((x) => x.codice !== codice)));
}

/** Codice tipo FB-2612-4831: anno e mese della consulenza, quattro cifre. */
export function nuovoCodice(data: string) {
  const [y, m] = data.split("-");
  const n = Math.floor(1000 + Math.random() * 9000);
  return `FB-${y.slice(2)}${m}-${n}`;
}
