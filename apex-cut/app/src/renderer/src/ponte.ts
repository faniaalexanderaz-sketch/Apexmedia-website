// La finestra parla con il resto dell'app solo attraverso queste funzioni.
import type { PonteApex } from "../../preload/index";
import type { ErroreLeggibile, Risposta } from "../../core/protocollo";
import type { Richiesta } from "../../core/protocollo";

declare global { interface Window { apex: PonteApex } }

export type Esito<T> = { ok: true; dati: T } | { ok: false; errore: ErroreLeggibile };

export async function chiedi<T = unknown>(richiesta: Richiesta): Promise<Esito<T>> {
  try { return (await window.apex.chiedi(richiesta)) as Esito<T>; }
  catch { return { ok: false, errore: { messaggio: "L'app non risponde.", cosaFare: "Chiudi e riapri Apex Cut." } }; }
}

export async function scegliFile(uso?: "musica" | "logo", cliente?: string): Promise<Risposta> {
  return (await window.apex.scegliFile(uso, cliente)) as Risposta;
}
