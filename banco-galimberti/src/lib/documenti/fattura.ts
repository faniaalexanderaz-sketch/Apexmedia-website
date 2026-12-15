// Stato di una fattura per le persone (SdI + incasso) e totali con il segno giusto per le note di credito.

import { calcolaFattura } from "@/lib/fiscal/calcoli";
import { formattaNumero } from "@/lib/fiscal/numerazione";
import { oggi } from "@/lib/date";
import type { Fattura, ModalitaPagamento, StatoSdi } from "@/lib/tipi";

export const MODALITA: Record<ModalitaPagamento, string> = {
  MP05: "Bonifico bancario",
  MP12: "RiBa (ricevuta bancaria)",
  MP01: "Contanti",
  MP08: "Carta di pagamento",
};

export const STATI_SDI: Record<StatoSdi, { nome: string; tono: "neutro" | "inchiostro" | "verde" | "rosso" | "giallo" }> = {
  bozza: { nome: "Bozza", tono: "neutro" },
  inviata: { nome: "Inviata allo SdI", tono: "inchiostro" },
  consegnata: { nome: "Consegnata", tono: "verde" },
  scartata: { nome: "Scartata", tono: "rosso" },
  mancata: { nome: "Mancata consegna", tono: "giallo" },
};

export const contoFattura = (f: Fattura) => calcolaFattura(f.righe, f.impostaFissata);

/** Totale con segno: le note di credito tolgono. */
export const totaleConSegno = (f: Fattura) => (f.tipo === "TD04" ? -1 : 1) * contoFattura(f).totale;

export type Incasso = "pagata" | "da incassare" | "scaduta" | "non dovuta";

export function statoIncasso(f: Fattura, data = oggi()): Incasso {
  if (f.tipo === "TD04" || f.numero === null || f.stato === "scartata") return "non dovuta";
  if (f.incasso) return "pagata";
  return f.scadenza < data ? "scaduta" : "da incassare";
}

export const nomeDocumento = (f: Fattura) => (f.tipo === "TD04" ? "Nota di credito" : "Fattura");
export const numeroLeggibile = (f: Fattura) => formattaNumero(f.anno, f.numero);

/** Quanto resta dovuto su una fattura: il totale meno le note di credito collegate. */
export function residuo(f: Fattura, tutte: Fattura[]): number {
  const note = tutte.filter((n) => n.tipo === "TD04" && n.collegataA === f.id && n.numero !== null && n.stato !== "scartata");
  return contoFattura(f).totale - note.reduce((a, n) => a + contoFattura(n).totale, 0);
}

/**
 * Totali di un gruppo di documenti che tornano sempre: emesso = incassato + da incassare.
 * Le note di credito su fatture già pagate sono rimborsi e tolgono dall'incassato.
 */
export function totaliFatture(documenti: Fattura[], tutte: Fattura[], data = oggi()) {
  let incassato = 0, daIncassare = 0, scaduto = 0, aperte = 0, scadute = 0;
  for (const f of documenti) {
    if (f.tipo !== "TD01" || f.numero === null || f.stato === "scartata") continue;
    const r = residuo(f, tutte);
    const s = statoIncasso(f, data);
    if (s === "pagata") incassato += r;
    else if (r > 0) {
      daIncassare += r;
      aperte++;
      if (s === "scaduta") { scaduto += r; scadute++; }
    }
  }
  return { emesso: incassato + daIncassare, incassato, daIncassare, scaduto, aperte, scadute };
}
