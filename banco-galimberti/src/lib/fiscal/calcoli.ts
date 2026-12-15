// Calcoli fiscali di Banco. Regole:
// - al BANCO i prezzi sono IVA inclusa: l'IVA si scorpora sul totale di ogni aliquota (come fa il registratore);
// - in FATTURA i prezzi sono netti: ogni riga si arrotonda al centesimo, l'imposta si calcola sul totale
//   imponibile di ogni aliquota e si arrotonda una volta sola;
// - uno sconto sul totale si ripartisce sulle righe con il metodo dei resti più grandi, così la somma torna
//   sempre al centesimo.
// Tutto in centesimi interi.

import type { Aliquota, Natura, RigaBanco, RigaFattura, Sconto } from "@/lib/tipi";
import { arrotonda, proporzione } from "./importi";

export const ALIQUOTE: Aliquota[] = [4, 10, 22];

export const NATURE: Record<Natura, { breve: string; lunga: string }> = {
  N1: { breve: "Escluse art. 15", lunga: "Escluse ex art. 15 DPR 633/72 (spese anticipate in nome e per conto del cliente)" },
  "N2.2": { breve: "Non soggette", lunga: "Non soggette, altri casi" },
  "N3.5": { breve: "Non imp. dich. d'intento", lunga: "Non imponibili a seguito di dichiarazioni d'intento" },
  N4: { breve: "Esenti", lunga: "Esenti art. 10 DPR 633/72" },
};

/** Chiave di riepilogo: "10" per un'aliquota, "N4" per una natura. */
export function chiaveIva(aliquota: Aliquota, natura?: Natura): string {
  return aliquota === 0 ? (natura ?? "N2.2") : String(aliquota);
}

export function etichettaIva(chiave: string): string {
  return /^N/.test(chiave) ? `${chiave} · ${NATURE[chiave as Natura]?.breve ?? ""}` : `IVA ${chiave}%`;
}

const ordineChiavi = (a: string, b: string) => {
  const na = /^N/.test(a), nb = /^N/.test(b);
  if (na !== nb) return na ? 1 : -1;
  return na ? a.localeCompare(b) : Number(a) - Number(b);
};

/** Importo di uno sconto su una base. Lo sconto non supera mai la base e non è mai negativo. */
export function importoSconto(base: number, s?: Sconto): number {
  if (!s || base <= 0) return 0;
  const v = s.tipo === "perc" ? arrotonda((base * Math.min(Math.max(s.valore, 0), 100)) / 100) : Math.max(s.valore, 0);
  return Math.min(v, base);
}

/**
 * Ripartisce `totale` in proporzione ai `pesi` (resti più grandi): la somma delle quote è esattamente `totale`.
 * A parità di resto vince la riga più alta in elenco (risultato stabile).
 */
export function ripartisci(totale: number, pesi: number[]): number[] {
  const somma = pesi.reduce((a, b) => a + b, 0);
  if (somma <= 0 || totale === 0) return pesi.map(() => 0);
  const esatti = pesi.map((p) => (totale * p) / somma);
  const quote = esatti.map((e) => Math.floor(e));
  let resto = totale - quote.reduce((a, b) => a + b, 0);
  const ordine = esatti.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; resto > 0; k = (k + 1) % ordine.length, resto--) quote[ordine[k].i] += 1;
  return quote;
}

// ===================================================================== BANCO

/** Importo lordo di una riga prima dello sconto: pezzi × prezzo, oppure grammi × prezzo al kg. */
export function lordoRigaBanco(r: Pick<RigaBanco, "unita" | "quantita" | "prezzo">): number {
  return r.unita === "peso" ? proporzione(r.prezzo, r.quantita, 1000) : r.prezzo * r.quantita;
}

export type RigaCalcolata = {
  id: string;
  lordo: number; // prima degli sconti
  scontoRiga: number;
  quotaScontoTotale: number;
  netto: number; // quanto paga il cliente per la riga
  chiave: string;
};

export type VoceRiepilogo = { chiave: string; aliquota: Aliquota; natura?: Natura; imponibile: number; imposta: number; totale: number };

export type ConteggioScontrino = {
  righe: RigaCalcolata[];
  subtotale: number; // dopo gli sconti di riga
  scontoTotale: number;
  totale: number;
  riepilogo: VoceRiepilogo[];
  pezzi: number;
};

export function calcolaScontrino(righe: RigaBanco[], scontoTotale?: Sconto): ConteggioScontrino {
  const parziali = righe.map((r) => {
    const lordo = lordoRigaBanco(r);
    const scontoRiga = importoSconto(lordo, r.sconto);
    return { id: r.id, lordo, scontoRiga, dopoRiga: lordo - scontoRiga, chiave: chiaveIva(r.aliquota, r.natura), r };
  });
  const subtotale = parziali.reduce((a, p) => a + p.dopoRiga, 0);
  const sconto = importoSconto(subtotale, scontoTotale);
  const quote = ripartisci(sconto, parziali.map((p) => p.dopoRiga));
  const calcolate: RigaCalcolata[] = parziali.map((p, i) => ({
    id: p.id,
    lordo: p.lordo,
    scontoRiga: p.scontoRiga,
    quotaScontoTotale: quote[i],
    netto: p.dopoRiga - quote[i],
    chiave: p.chiave,
  }));

  const perChiave = new Map<string, { aliquota: Aliquota; natura?: Natura; totale: number }>();
  parziali.forEach((p, i) => {
    const v = perChiave.get(p.chiave) ?? { aliquota: p.r.aliquota, natura: p.r.aliquota === 0 ? (p.r.natura ?? "N2.2") : undefined, totale: 0 };
    v.totale += calcolate[i].netto;
    perChiave.set(p.chiave, v);
  });
  const riepilogo = [...perChiave.entries()]
    .sort(([a], [b]) => ordineChiavi(a, b))
    .map(([chiave, v]) => {
      const imponibile = v.aliquota === 0 ? v.totale : proporzione(v.totale, 100, 100 + v.aliquota);
      return { chiave, aliquota: v.aliquota, natura: v.natura, imponibile, imposta: v.totale - imponibile, totale: v.totale };
    });

  return {
    righe: calcolate,
    subtotale,
    scontoTotale: sconto,
    totale: subtotale - sconto,
    riepilogo,
    pezzi: righe.reduce((a, r) => a + (r.unita === "peso" ? 1 : r.quantita), 0),
  };
}

// ===================================================================== PAGAMENTO E RESTO

export type EsitoPagamento =
  | { ok: true; resto: number; contantiDovuti: number }
  | { ok: false; errore: string; manca?: number };

/**
 * Controlla un pagamento (anche misto) e calcola il resto.
 * Il resto si dà solo sui contanti: carta e buoni pasto non possono superare il dovuto.
 */
export function calcolaResto(totale: number, carta: number, buono: number, contantiRicevuti: number): EsitoPagamento {
  if ([carta, buono, contantiRicevuti].some((v) => v < 0)) return { ok: false, errore: "Gli importi non possono essere negativi." };
  if (buono > totale) return { ok: false, errore: "Il buono pasto supera il totale: sul buono non si dà resto." };
  if (carta + buono > totale) return { ok: false, errore: "Carta e buono superano il totale. Riduci l'importo sulla carta." };
  const contantiDovuti = totale - carta - buono;
  if (contantiRicevuti < contantiDovuti) {
    const manca = contantiDovuti - contantiRicevuti;
    return { ok: false, errore: "Contanti insufficienti.", manca };
  }
  return { ok: true, resto: contantiRicevuti - contantiDovuti, contantiDovuti };
}

/** Importi che il cliente probabilmente consegna: arrotondato ai 5 e ai 10 €, poi la banconota singola che copre il dovuto. */
export function tagliSuggeriti(dovuto: number, quanti = 3): number[] {
  if (dovuto <= 0) return [];
  const candidati = [Math.ceil(dovuto / 500) * 500, Math.ceil(dovuto / 1000) * 1000, ...[500, 1000, 2000, 5000, 10000, 20000].filter((b) => b >= dovuto)];
  const out: number[] = [];
  for (const v of candidati) if (v > dovuto && !out.includes(v)) out.push(v);
  return out.sort((x, y) => x - y).slice(0, quanti);
}

// ===================================================================== FATTURA

export function totaleRigaFattura(r: Pick<RigaFattura, "quantita" | "prezzo" | "scontoPerc">): number {
  const base = proporzione(r.prezzo, r.quantita, 1000);
  return base - importoSconto(base, r.scontoPerc ? { tipo: "perc", valore: r.scontoPerc } : undefined);
}

export const SOGLIA_BOLLO = 7747; // 77,47 €
export const IMPORTO_BOLLO = 200;

export type ConteggioFattura = {
  righe: { id: string; totale: number; chiave: string }[];
  riepilogo: VoceRiepilogo[];
  imponibile: number;
  imposta: number;
  bollo: number;
  totale: number;
};

export function calcolaFattura(righe: RigaFattura[], impostaFissata?: Partial<Record<string, number>>): ConteggioFattura {
  const calc = righe.map((r) => ({ id: r.id, totale: totaleRigaFattura(r), chiave: chiaveIva(r.aliquota, r.natura), r }));
  const perChiave = new Map<string, { aliquota: Aliquota; natura?: Natura; imponibile: number }>();
  for (const c of calc) {
    const v = perChiave.get(c.chiave) ?? { aliquota: c.r.aliquota, natura: c.r.aliquota === 0 ? (c.r.natura ?? "N2.2") : undefined, imponibile: 0 };
    v.imponibile += c.totale;
    perChiave.set(c.chiave, v);
  }
  const riepilogo = [...perChiave.entries()]
    .sort(([a], [b]) => ordineChiavi(a, b))
    .map(([chiave, v]) => {
      const calcolata = v.aliquota === 0 ? 0 : arrotonda((v.imponibile * v.aliquota) / 100);
      const fissata = impostaFissata?.[chiave];
      // L'imposta fissata (da uno scontrino già incassato) è ammessa solo entro 1 centesimo dal calcolo:
      // è la tolleranza che lo SdI accetta sul riepilogo.
      const imposta = fissata !== undefined && Math.abs(fissata - calcolata) <= 1 ? fissata : calcolata;
      return { chiave, aliquota: v.aliquota, natura: v.natura, imponibile: v.imponibile, imposta, totale: v.imponibile + imposta };
    });
  const imponibile = riepilogo.reduce((a, v) => a + v.imponibile, 0);
  const imposta = riepilogo.reduce((a, v) => a + v.imposta, 0);
  const senzaIva = riepilogo.filter((v) => v.aliquota === 0).reduce((a, v) => a + v.imponibile, 0);
  const bollo = senzaIva > SOGLIA_BOLLO ? IMPORTO_BOLLO : 0;
  return { righe: calc.map(({ id, totale, chiave }) => ({ id, totale, chiave })), riepilogo, imponibile, imposta, bollo, totale: imponibile + imposta + bollo };
}

/**
 * "Trasforma in fattura": dalle righe di uno scontrino (prezzi IVA inclusa) alle righe di fattura (prezzi netti).
 * L'imponibile di ogni aliquota è quello già scorporato sullo scontrino, ripartito sulle righe; l'imposta
 * viene fissata a quella dello scontrino. Così la fattura torna al centesimo con quanto il cliente ha pagato.
 */
export function righeFatturaDaScontrino(righe: RigaBanco[], scontoTotale: Sconto | undefined, nuovoId: () => string) {
  const conto = calcolaScontrino(righe, scontoTotale);
  const out: RigaFattura[] = new Array(righe.length);
  for (const voce of conto.riepilogo) {
    const indici = righe.map((_, i) => i).filter((i) => conto.righe[i].chiave === voce.chiave);
    const netti = ripartisci(voce.imponibile, indici.map((i) => conto.righe[i].netto));
    indici.forEach((i, k) => {
      out[i] = rigaFatturaConTotale(righe[i], netti[k], nuovoId());
    });
  }
  const impostaFissata: Record<string, number> = {};
  for (const v of conto.riepilogo) impostaFissata[v.chiave] = v.imposta;
  return { righe: out.filter(Boolean), impostaFissata, totaleScontrino: conto.totale };
}

function rigaFatturaConTotale(r: RigaBanco, netto: number, id: string): RigaFattura {
  const base = { id, articoloId: r.articoloId, aliquota: r.aliquota, natura: r.natura };
  if (r.unita === "peso" && r.quantita > 0 && r.quantita < 1000) {
    // Cerca il prezzo al kg intero che, per i grammi venduti, dà esattamente il netto.
    const stima = Math.round((netto * 1000) / r.quantita);
    for (const p of [stima, stima - 1, stima + 1, stima - 2, stima + 2]) {
      if (p >= 0 && proporzione(p, r.quantita, 1000) === netto) {
        return { ...base, descrizione: r.descrizione, quantita: r.quantita, unitaMisura: "kg", prezzo: p };
      }
    }
  }
  if (r.unita === "pezzo" && r.quantita > 1 && netto % r.quantita === 0) {
    return { ...base, descrizione: r.descrizione, quantita: r.quantita * 1000, unitaMisura: "pz", prezzo: netto / r.quantita };
  }
  const dettaglio = r.unita === "peso" ? ` (${(r.quantita / 1000).toLocaleString("it-IT", { minimumFractionDigits: 3 })} kg)` : r.quantita > 1 ? ` (${r.quantita} pz)` : "";
  return { ...base, descrizione: r.descrizione + dettaglio, quantita: 1000, unitaMisura: r.unita === "peso" ? "conf." : "pz", prezzo: netto };
}
