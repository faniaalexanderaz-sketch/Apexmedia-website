// Numeri della sezione Conti, calcolati dai dati (niente valori scritti a mano): tutto in centesimi.

import { giornate } from "@/lib/repo";
import { contoFattura, totaleConSegno, totaliFatture } from "@/lib/documenti/fattura";
import { daIso, giornoSettimana, piuGiorni } from "@/lib/date";
import type { Dati, Fattura, Giornata } from "@/lib/tipi";

/** Incasso al banco di una giornata (IVA inclusa, annulli esclusi). */
export const lordoGiornata = (g: Giornata) => Object.values(g.lordoPerAliquota).reduce<number>((a, v) => a + (v ?? 0), 0);

/**
 * Fatture che contano come incasso nuovo: emesse e non scartate. Quelle nate da uno scontrino
 * no, perché quei soldi sono già nel banco: contarli due volte gonfierebbe il mese.
 */
export const fatturaConta = (f: Fattura) => f.numero !== null && f.stato !== "scartata" && !f.daScontrino;

export type GiornoMese = { data: string; giorno: number; banco: number; fatture: number; scontrini: number; chiuso: boolean };

/** Il mese giorno per giorno, fino a oggi compreso. */
export function serieMese(d: Dati, ym: string, fino: string): GiornoMese[] {
  const perData = new Map(giornate(d).map((g) => [g.data, g]));
  const fatture = new Map<string, number>();
  for (const f of d.fatture) if (fatturaConta(f) && f.data.startsWith(ym)) fatture.set(f.data, (fatture.get(f.data) ?? 0) + totaleConSegno(f));
  const out: GiornoMese[] = [];
  for (let data = `${ym}-01`; data.startsWith(ym) && data <= fino; data = piuGiorni(data, 1)) {
    const g = perData.get(data);
    out.push({ data, giorno: Number(data.slice(8)), banco: g ? lordoGiornata(g) : 0, fatture: fatture.get(data) ?? 0, scontrini: g?.scontrini ?? 0, chiuso: !g });
  }
  return out;
}

/** Stesso mese dell'anno scorso, fino allo stesso giorno: banco + fatture. */
export function confrontoAnnoScorso(d: Dati, data: string) {
  const ym = data.slice(0, 7);
  const ymPrima = `${Number(ym.slice(0, 4)) - 1}${ym.slice(4)}`;
  const giorno = Number(data.slice(8));
  const serie = serieMese(d, ym, data);
  const adesso = serie.reduce((a, g) => a + g.banco + g.fatture, 0);
  const cumulati = d.storicoAnnoScorsoGiorni[ymPrima];
  const prima = cumulati ? cumulati[Math.min(giorno, cumulati.length) - 1] : null;
  return { adesso, prima, variazione: prima ? (adesso - prima) / prima : null, meseIntero: d.storicoAnnoScorso[ymPrima] ?? null };
}

/** I cinque numeri in alto. */
export function kpi(d: Dati, data: string) {
  const ym = data.slice(0, 7);
  const serie = serieMese(d, ym, data);
  const oggiG = serie.at(-1);
  const bancoMese = serie.reduce((a, g) => a + g.banco, 0);
  const scontriniMese = serie.reduce((a, g) => a + g.scontrini, 0);
  const aperto = totaliFatture(d.fatture, d.fatture, data);
  return {
    oggi: oggiG?.banco ?? 0,
    scontriniOggi: oggiG?.scontrini ?? 0,
    mese: confrontoAnnoScorso(d, data),
    scontrinoMedio: scontriniMese ? Math.round(bancoMese / scontriniMese) : 0,
    scontriniMese,
    daIncassare: aperto.daIncassare,
    aperte: aperto.aperte,
    scaduto: aperto.scaduto,
    scadute: aperto.scadute,
  };
}

/** Scontrini medi per giorno della settimana e ora (8–20), sulle ultime `settimane` settimane. */
export function affluenza(d: Dati, data: string, settimane = 8) {
  const da = piuGiorni(data, -settimane * 7);
  const somme = Array.from({ length: 7 }, () => Array(13).fill(0) as number[]);
  const giorni = Array(7).fill(0) as number[];
  for (const g of giornate(d)) {
    if (g.data <= da || g.data >= data) continue; // oggi è a metà: non lo conto
    const w = giornoSettimana(g.data);
    giorni[w]++;
    g.perOra.forEach((n, h) => (somme[w][h] += n));
  }
  const medie = somme.map((r, w) => r.map((n) => (giorni[w] ? n / giorni[w] : 0)));
  const massimo = Math.max(...medie.flat(), 0);
  return { medie, giorni, massimo };
}

export type VoceMargine = { id: string; nome: string; reparto: string; venduto: number; quantita: number; peso: boolean; margine: number; percentuale: number };

/** I dieci articoli che hanno lasciato più margine (incasso senza IVA meno costo) negli ultimi `giorni` giorni. */
export function topMargine(d: Dati, data: string, giorni = 30, quanti = 10): VoceMargine[] {
  const da = piuGiorni(data, -giorni);
  const somma = new Map<string, [number, number]>();
  for (const g of giornate(d)) {
    if (g.data <= da || g.data > data) continue;
    for (const [id, [q, l]] of Object.entries(g.perArticolo)) {
      const v = somma.get(id) ?? [0, 0];
      v[0] += q;
      v[1] += l;
      somma.set(id, v);
    }
  }
  const voci: VoceMargine[] = [];
  for (const [id, [q, lordo]] of somma) {
    const a = d.articoli.find((x) => x.id === id);
    if (!a) continue;
    const netto = Math.round((lordo * 100) / (100 + a.aliquota));
    const costo = Math.round(a.unita === "peso" ? (a.costo * q) / 1000 : a.costo * q);
    voci.push({ id, nome: a.nome, reparto: a.reparto, venduto: lordo, quantita: q, peso: a.unita === "peso", margine: netto - costo, percentuale: netto ? (netto - costo) / netto : 0 });
  }
  return voci.sort((a, b) => b.margine - a.margine).slice(0, quanti);
}

/** Fatture ancora da incassare, dalla scadenza più vecchia. */
export function scadenzario(d: Dati, data: string) {
  return d.fatture
    .filter((f) => f.tipo === "TD01" && f.numero !== null && f.stato !== "scartata" && !f.incasso)
    .map((f) => ({ f, giorni: Math.round((daIso(data).getTime() - daIso(f.scadenza).getTime()) / 86400000) }))
    .sort((a, b) => a.f.scadenza.localeCompare(b.f.scadenza));
}

// ------------------------------------------------------------------ esportazione per il commercialista

const sep = ";";
const cella = (v: string | number) => {
  const s = String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
/** Importo per CSV italiano: 1234,56 senza separatore delle migliaia (Excel lo legge come numero). */
export const csvEuro = (cent: number) => `${cent < 0 ? "-" : ""}${Math.floor(Math.abs(cent) / 100)},${String(Math.abs(cent) % 100).padStart(2, "0")}`;
const riga = (v: (string | number)[]) => v.map(cella).join(sep);

/** Corrispettivi giornalieri del mese: una riga per giorno di apertura, scorporo per aliquota. */
export function csvCorrispettivi(d: Dati, ym: string): string {
  const aliquote = ["4", "10", "22"];
  const testa = ["Data", "Scontrini", "Annullati", ...aliquote.flatMap((a) => [`Imponibile ${a}%`, `IVA ${a}%`]), "Totale corrispettivi", "Contanti", "Elettronico", "Buoni pasto"];
  const righe = [riga(["# DEMO - Bottega Galimberti (attività inventata): dati senza valore fiscale"]), riga(testa)];
  let tot = 0;
  for (const g of giornate(d).filter((x) => x.data.startsWith(ym))) {
    const col: number[] = [];
    for (const a of aliquote) {
      const lordo = g.lordoPerAliquota[a] ?? 0;
      const imponibile = Math.round((lordo * 100) / (100 + Number(a)));
      col.push(imponibile, lordo - imponibile);
    }
    const t = lordoGiornata(g);
    tot += t;
    righe.push(riga([g.data.split("-").reverse().join("/"), g.scontrini, g.annulli, ...col.map(csvEuro), csvEuro(t), csvEuro(g.perMetodo.contanti), csvEuro(g.perMetodo.carta), csvEuro(g.perMetodo.buono)]));
  }
  righe.push(riga(["Totale mese", "", "", ...aliquote.flatMap(() => ["", ""]), csvEuro(tot), "", "", ""]));
  return "﻿" + righe.join("\r\n") + "\r\n";
}

/** Registro delle fatture e note di credito del mese, una riga per aliquota come nel riepilogo IVA. */
export function csvFatture(d: Dati, ym: string): string {
  const testa = ["Tipo", "Numero", "Data", "Cliente", "Partita IVA", "Aliquota o natura", "Imponibile", "IVA", "Bollo", "Totale documento", "Stato SdI", "Scadenza", "Incassata il"];
  const righe = [riga(["# DEMO - Bottega Galimberti (attività inventata): fatture mai trasmesse allo SdI"]), riga(testa)];
  const elenco = d.fatture.filter((f) => f.numero !== null && f.data.startsWith(ym)).sort((a, b) => (a.numero ?? 0) - (b.numero ?? 0));
  for (const f of elenco) {
    const c = d.clienti.find((x) => x.id === f.clienteId);
    const conto = contoFattura(f);
    const segno = f.tipo === "TD04" ? -1 : 1;
    conto.riepilogo.forEach((v, i) =>
      righe.push(
        riga([
          f.tipo === "TD04" ? "Nota di credito" : "Fattura",
          `${f.anno}/${String(f.numero).padStart(4, "0")}`,
          f.data.split("-").reverse().join("/"),
          c?.ragioneSociale ?? "",
          c?.piva ?? "",
          v.natura ?? `${v.aliquota}%`,
          csvEuro(segno * v.imponibile),
          csvEuro(segno * v.imposta),
          i === 0 ? csvEuro(conto.bollo) : "",
          i === 0 ? csvEuro(segno * conto.totale) : "",
          f.stato,
          f.tipo === "TD01" ? f.scadenza.split("-").reverse().join("/") : "",
          f.incasso ? f.incasso.data.split("-").reverse().join("/") : "",
        ]),
      ),
    );
  }
  return "﻿" + righe.join("\r\n") + "\r\n";
}
