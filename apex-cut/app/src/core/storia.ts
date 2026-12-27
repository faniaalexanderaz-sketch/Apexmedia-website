// La storia delle modifiche: annulla e ripeti, per gruppi.
// Una richiesta all'agente e' un gruppo unico: un solo Cmd+Z la annulla tutta.
import { applyPatches, type Patch } from "immer";
import { esegui, type Autore, type Comando, type Esito } from "./comandi";
import type { Progetto } from "./schema";

export interface Voce {
  n: number;
  gruppo: string;
  autore: Autore;
  /** Ruolo dell'agente che ha eseguito il comando (Tagli, Testi, Grafica...). */
  ruolo: string | null;
  comando: Comando;
  avanti: Patch[];
  indietro: Patch[];
  quando: string;
}

export interface Storia {
  doc: Progetto;
  fatte: Voce[];
  /** Gruppi annullati, pronti per "ripeti". L'ultimo e' il primo a tornare. */
  annullate: Voce[][];
  prossimo: number;
}

export interface Opzioni {
  autore?: Autore;
  gruppo?: string;
  ruolo?: string | null;
  quando?: string;
}

export const LIMITE_STORIA = 2000;

export function nuovaStoria(doc: Progetto): Storia {
  return { doc, fatte: [], annullate: [], prossimo: 1 };
}

/** Esegue un comando e lo registra. Se il comando non e' valido lancia e la storia resta com'era. */
export function fai(storia: Storia, comando: unknown, opzioni: Opzioni = {}): { storia: Storia; esito: Esito; voce: Voce } {
  const autore = opzioni.autore ?? "utente";
  const esito = esegui(storia.doc, comando, autore);
  const voce: Voce = {
    n: storia.prossimo,
    gruppo: opzioni.gruppo ?? `g${storia.prossimo}`,
    autore,
    ruolo: opzioni.ruolo ?? null,
    comando: comando as Comando,
    avanti: esito.avanti,
    indietro: esito.indietro,
    quando: opzioni.quando ?? "",
  };
  const fatte = [...storia.fatte, voce];
  if (fatte.length > LIMITE_STORIA) fatte.splice(0, fatte.length - LIMITE_STORIA);
  return { storia: { doc: esito.doc, fatte, annullate: [], prossimo: storia.prossimo + 1 }, esito, voce };
}

export function puoAnnullare(storia: Storia): boolean { return storia.fatte.length > 0; }
export function puoRipetere(storia: Storia): boolean { return storia.annullate.length > 0; }

/** Annulla l'ultimo gruppo intero. */
export function annulla(storia: Storia): Storia {
  const ultima = storia.fatte[storia.fatte.length - 1];
  if (!ultima) return storia;
  let i = storia.fatte.length;
  while (i > 0 && storia.fatte[i - 1]!.gruppo === ultima.gruppo) i--;
  const gruppo = storia.fatte.slice(i);
  let doc = storia.doc;
  for (let k = gruppo.length - 1; k >= 0; k--) doc = applyPatches(doc, gruppo[k]!.indietro);
  return { doc, fatte: storia.fatte.slice(0, i), annullate: [...storia.annullate, gruppo], prossimo: storia.prossimo };
}

/** Ripete l'ultimo gruppo annullato. */
export function ripeti(storia: Storia): Storia {
  const gruppo = storia.annullate[storia.annullate.length - 1];
  if (!gruppo) return storia;
  let doc = storia.doc;
  for (const voce of gruppo) doc = applyPatches(doc, voce.avanti);
  return { doc, fatte: [...storia.fatte, ...gruppo], annullate: storia.annullate.slice(0, -1), prossimo: storia.prossimo };
}
