// Numeri del gestionale calcolati dai dati: niente valori scritti a mano.

import { FASCE } from "@/data/catalogo";
import { daIso, giornoSettimana, mese, mesePrecedente, oggi, piuGiorni } from "@/lib/date";
import { statoAbbonamento } from "@/lib/repo";
import type { Dati, Fase, Lead, Lezione, TipoPagamento } from "@/lib/tipi";

export type Kpi = {
  valore: number;
  precedente: number;
  serie: number[];
  serieEtichette: string[];
};

const attivoIl = (d: Dati, giorno: string) =>
  d.iscritti.filter((m) => m.iscrittoIl <= giorno && m.abbonamento.scadenza >= giorno).length;

export function kpiIscritti(d: Dati): Kpi {
  const g = oggi();
  const serie: number[] = [];
  const et: string[] = [];
  for (let k = 5; k >= 0; k--) {
    const m = mesePrecedente(mese(g), k);
    const fine = k === 0 ? g : piuGiorni(mesePrecedente(mese(g), k - 1) + "-01", -1);
    serie.push(attivoIl(d, fine));
    et.push(m);
  }
  return { valore: d.iscritti.filter((m) => statoAbbonamento(m, g) !== "scaduto").length, precedente: serie[serie.length - 2], serie, serieEtichette: et };
}

const leadNelPeriodo = (d: Dati, dal: string, al: string) =>
  d.lead.filter((l) => {
    const g = l.creatoIl.slice(0, 10);
    const loc = isoLocale(l.creatoIl);
    return (loc || g) >= dal && (loc || g) <= al;
  });

function isoLocale(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Lead arrivati negli ultimi 30 giorni, confronto con i 30 precedenti; serie settimanale (8 settimane). */
export function kpiLead(d: Dati): Kpi {
  const g = oggi();
  const valore = leadNelPeriodo(d, piuGiorni(g, -29), g).length;
  const precedente = leadNelPeriodo(d, piuGiorni(g, -59), piuGiorni(g, -30)).length;
  const serie: number[] = [];
  const et: string[] = [];
  for (let k = 7; k >= 0; k--) {
    const al = piuGiorni(g, -7 * k);
    serie.push(leadNelPeriodo(d, piuGiorni(al, -6), al).length);
    et.push(al);
  }
  return { valore, precedente, serie, serieEtichette: et };
}

function conversioneFino(d: Dati, al: string) {
  const insieme = leadNelPeriodo(d, piuGiorni(al, -59), al);
  if (!insieme.length) return 0;
  return insieme.filter((l) => l.fase === "iscritto").length / insieme.length;
}

/** Lead diventati iscritti, su quelli arrivati negli ultimi 60 giorni. */
export function kpiConversione(d: Dati): Kpi {
  const g = oggi();
  const serie: number[] = [];
  const et: string[] = [];
  for (let k = 5; k >= 0; k--) {
    const al = piuGiorni(g, -7 * k);
    serie.push(conversioneFino(d, al));
    et.push(al);
  }
  return { valore: serie[5], precedente: conversioneFino(d, piuGiorni(g, -30)), serie, serieEtichette: et };
}

export function incassoMese(d: Dati, m: string, finoAlGiorno?: number) {
  return d.pagamenti
    .filter((p) => p.data.startsWith(m) && (finoAlGiorno === undefined || Number(p.data.slice(8, 10)) <= finoAlGiorno))
    .reduce((s, p) => s + p.importo, 0);
}

export function ultimiMesi(n = 6) {
  const g = oggi();
  return Array.from({ length: n }, (_, i) => mesePrecedente(mese(g), n - 1 - i));
}

/** Incasso del mese corrente fino a oggi, contro il mese scorso fino allo stesso giorno. */
export function kpiIncasso(d: Dati): Kpi {
  const g = oggi();
  const giorno = Number(g.slice(8, 10));
  const mesi = ultimiMesi();
  return {
    valore: incassoMese(d, mese(g)),
    precedente: incassoMese(d, mesePrecedente(mese(g)), giorno),
    serie: mesi.map((m) => incassoMese(d, m)),
    serieEtichette: mesi,
  };
}

const diGruppo = (l: Lezione) => l.corso !== "personal";
function occupazione(lez: Lezione[]) {
  const cap = lez.reduce((s, l) => s + l.capienza, 0);
  return cap ? lez.reduce((s, l) => s + Math.min(l.iscritti.length, l.capienza), 0) / cap : 0;
}

/** Occupazione media dei corsi di gruppo negli ultimi 7 giorni. */
export function kpiOccupazione(d: Dati): Kpi {
  const g = oggi();
  const settimana = (k: number) => {
    const al = piuGiorni(g, -1 - 7 * k);
    return occupazione(d.lezioni.filter((l) => diGruppo(l) && l.data <= al && l.data >= piuGiorni(al, -6)));
  };
  const serie = [4, 3, 2, 1, 0].map(settimana);
  return { valore: serie[4], precedente: serie[3], serie, serieEtichette: [4, 3, 2, 1, 0].map((k) => piuGiorni(g, -1 - 7 * k)) };
}

/** Heatmap giorno × fascia: occupazione media delle ultime 4 settimane. null = nessun corso in quella fascia. */
export function heatmapOccupazione(d: Dati) {
  const g = oggi();
  const dal = piuGiorni(g, -28);
  const lez = d.lezioni.filter((l) => diGruppo(l) && l.data >= dal && l.data < g);
  const fasce = FASCE.filter((f) => lez.some((l) => l.ora === f));
  const righe = [1, 2, 3, 4, 5, 6].map((giorno) =>
    fasce.map((f) => {
      const qui = lez.filter((l) => l.ora === f && giornoSettimana(l.data) === giorno);
      return qui.length ? occupazione(qui) : null;
    }),
  );
  return { fasce, righe };
}

export type DaFare = {
  lead: Lead[];
  scadenze: Dati["iscritti"];
  quasiPieni: Lezione[];
};

export function daFareOggi(d: Dati): DaFare {
  const g = oggi();
  return {
    lead: d.lead
      .filter((l) => l.prossimaAzione && l.prossimaAzione.data <= g && l.fase !== "iscritto" && l.fase !== "perso")
      .sort((a, b) => (a.prossimaAzione!.data < b.prossimaAzione!.data ? -1 : 1)),
    scadenze: d.iscritti
      .filter((m) => statoAbbonamento(m, g) === "inScadenza")
      .sort((a, b) => (a.abbonamento.scadenza < b.abbonamento.scadenza ? -1 : 1)),
    quasiPieni: d.lezioni
      .filter((l) => diGruppo(l) && (l.data === g || l.data === piuGiorni(g, 1)) && l.iscritti.length >= l.capienza - 2)
      .sort((a, b) => (a.data + a.ora < b.data + b.ora ? -1 : 1)),
  };
}

export const ORDINE_FASI: Fase[] = ["nuovo", "contattato", "prova", "provaFatta", "iscritto"];

/** Mini funnel: quanti lead per colonna e percentuale di passaggio da una colonna alla successiva. */
export function funnel(lead: Lead[]) {
  const aperti = lead.filter((l) => l.fase !== "perso");
  const idx = (f: Fase) => ORDINE_FASI.indexOf(f);
  return ORDINE_FASI.map((f, i) => {
    const qui = aperti.filter((l) => l.fase === f).length;
    const raggiunti = aperti.filter((l) => idx(l.fase) >= i).length;
    const prima = i === 0 ? null : aperti.filter((l) => idx(l.fase) >= i - 1).length;
    return { fase: f, qui, raggiunti, passaggio: prima ? raggiunti / prima : null };
  });
}

export function incassiPerTipo(d: Dati, m: string) {
  const tipi: TipoPagamento[] = ["mensile", "trimestrale", "dieci", "personal"];
  return tipi.map((t) => ({
    tipo: t,
    totale: d.pagamenti.filter((p) => p.tipo === t && p.data.startsWith(m)).reduce((s, p) => s + p.importo, 0),
    quanti: d.pagamenti.filter((p) => p.tipo === t && p.data.startsWith(m)).length,
  }));
}

export const giorniNellaFase = (l: Lead) => Math.max(0, Math.floor((Date.now() - new Date(l.faseDal).getTime()) / 86400000));

export function presenzeMese(d: Dati, idIscritto: string, m = mese(oggi())) {
  const g = oggi();
  const giorni = new Date(daIso(m + "-01").getFullYear(), daIso(m + "-01").getMonth() + 1, 0).getDate();
  const conta = Array.from({ length: giorni }, () => 0);
  for (const l of d.lezioni) {
    if (l.data.startsWith(m) && l.data <= g && l.iscritti.includes(idIscritto)) conta[Number(l.data.slice(8, 10)) - 1]++;
  }
  return conta;
}
