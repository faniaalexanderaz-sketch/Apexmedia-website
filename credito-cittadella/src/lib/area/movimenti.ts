import { PROFILI, type Categoria, type IdProfilo } from "@data/area";
import { lavorativo } from "../festivi";
import { rata } from "../mutuo";
import { hash } from "../slot";
import { aggiungiGiorni, dowISO } from "../tempo";

export type Movimento = {
  id: string;
  data: string; // contabile
  valuta: string;
  descrizione: string;
  dettaglio: string;
  importo: number; // centesimi, negativo = uscita
  categoria: Categoria;
  strumento?: string;
  stato?: "contabilizzato" | "programmato";
  nuovo?: boolean;
  /** per i bonifici fatti nella demo: quando sono stati disposti */
  creato?: number;
  beneficiario?: string;
  istantaneo?: boolean;
  commissione?: number;
};

/** Numero pseudo-casuale stabile in [0,1). */
const r = (...k: (string | number)[]) => hash(k.join("|"));
const tra = (a: number, b: number, ...k: (string | number)[]) => Math.round(a + r(...k) * (b - a));

/** Data contabile: se cade di sabato, domenica o festivo slitta al primo giorno lavorativo. */
function contabile(iso: string) {
  let g = iso;
  while (!lavorativo(g)) g = aggiungiGiorni(g, 1);
  return g;
}

function giorniDa(oggi: string, n: number) {
  const out: string[] = [];
  for (let i = n; i >= 0; i--) out.push(aggiungiGiorni(oggi, -i));
  return out;
}

/**
 * Tre mesi di movimenti (circa 92 giorni) fino a `oggi`, sempre uguali per la stessa data.
 * Le regole seguono la vita del profilo: stipendio il 27, mutuo il 1°, bollette, spesa…
 */
export function generaMovimenti(profilo: IdProfilo, oggi: string): Movimento[] {
  const out: Movimento[] = [];
  const giorni = giorniDa(oggi, 91);
  const add = (g: string, descrizione: string, dettaglio: string, importo: number, categoria: Categoria, strumento?: string) => {
    const data = contabile(g);
    if (data > oggi) return;
    out.push({ id: `${profilo}-${g}-${out.length}-${categoria}`, data, valuta: g, descrizione, dettaglio, importo, categoria, strumento });
  };
  const deb = "Carta di debito **** 0427";

  if (profilo === "privato") {
    const m = PROFILI.privato.mutuo!;
    const rataMutuo = Math.round(rata(m.capitale, m.tan, m.anni) * 100);
    for (const g of giorni) {
      const giorno = +g.slice(8);
      const dow = dowISO(g);
      if (giorno === 27) add(g, "Accredito stipendio", "Emolumenti mese · Studio Associato Guala · Alessandria", 194_800, "stipendio");
      if (giorno === 1) add(g, "Rata mutuo casa", `Addebito rata mutuo n. ${g.slice(0, 7)} · Credito Cittadella`, -rataMutuo, "casa");
      if (giorno === 5) add(g, "Condominio Via Trotti 40", "Bonifico SEPA · Rata spese condominiali", -tra(9_000, 11_000, g, "cond"), "casa");
      if (giorno === 8) add(g, "Luce e Gas Monferrato", "Addebito diretto SDD · Fornitura energia elettrica e gas", -tra(6_800, 14_500, g, "luce"), "bollette");
      if (giorno === 12) add(g, "FibraNord", "Addebito diretto SDD · Internet casa", -2_890, "bollette");
      if (giorno === 20 && +g.slice(5, 7) % 2 === 0) add(g, "Acquedotto Valle Bormida", "Addebito diretto SDD · Bolletta acqua bimestrale", -tra(3_500, 5_200, g, "acqua"), "bollette");
      if (giorno === 3) add(g, "Cinemateca", "Pagamento ricorrente · Abbonamento streaming", -1_199, "abbonamenti", deb);
      if (giorno === 10) add(g, "Palestra Kinetica", "Addebito diretto SDD · Abbonamento mensile", -5_900, "abbonamenti");
      if (giorno === 15) add(g, "Giroconto a Deposito Torrione", "Giroconto verso conto deposito · Risparmio del mese", -20_000, "bonifici");
      if (dow === 6 || (dow === 3 && r(g, "sp") > 0.4)) add(g, r(g, "sm") > 0.5 ? "Supermercato Il Granaio" : "Bottega Galimberti", `Pagamento POS · ${deb}`, -tra(2_400, 9_600, g, "spesa"), "spesa", deb);
      if (r(g, "carb") > 0.88) add(g, "Distributore Corso Acqui", `Pagamento POS · ${deb}`, -tra(4_000, 6_500, g, "carbv"), "carburante", deb);
      if (dow === 5 && r(g, "rist") > 0.35) {
        const posti = ["Forno Zingarelli", "Tondo pizza", "Vetro Bar & Club", "Trattoria del Borgo"];
        add(g, posti[Math.floor(r(g, "pr") * posti.length)], `Pagamento POS · ${deb}`, -tra(1_800, 6_400, g, "ristv"), "ristoranti", deb);
      }
      if (dow !== 0 && r(g, "bar") > 0.82) add(g, "Caffè del Portico", `Pagamento contactless · ${deb}`, -tra(180, 650, g, "barv"), "ristoranti", deb);
      if (r(g, "far") > 0.93) add(g, "Farmacia San Rocco", `Pagamento POS · ${deb}`, -tra(900, 3_200, g, "farv"), "salute", deb);
      if (r(g, "shop") > 0.93) add(g, r(g, "shopn") > 0.5 ? "Libreria dei Portici" : "Negozio online Casa&Co", `Pagamento online · ${deb}`, -tra(1_900, 8_900, g, "shopv"), "shopping", deb);
      if (r(g, "atm") > 0.9) add(g, "Prelievo bancomat", "Prelievo ATM · Via dei Mercanti di Lana 12", -[5_000, 10_000, 20_000][Math.floor(r(g, "atmv") * 3)], "prelievi", deb);
      if (giorno === 22 && r(g, "parr") > 0.3) add(g, "Studio N°9", `Pagamento POS · ${deb}`, -tra(4_500, 9_000, g, "parrv"), "salute", deb);
    }
  } else {
    for (const g of giorni) {
      const giorno = +g.slice(8);
      const dow = dowISO(g);
      // trattoria chiusa il lunedì; il POS accredita il giorno dopo
      const ieri = aggiungiGiorni(g, -1);
      if (dowISO(ieri) !== 1) {
        const weekend = [5, 6, 0].includes(dowISO(ieri));
        add(g, "Accredito incassi POS", `Incassi carte del ${ieri.slice(8)}/${ieri.slice(5, 7)} · Terminale 0031`, tra(weekend ? 120_000 : 55_000, weekend ? 210_000 : 105_000, ieri, "pos"), "incassi");
      }
      if (dow === 2) add(g, "Ortofrutta Mercato Ingrosso", "Bonifico SEPA · Fattura settimanale", -tra(38_000, 61_000, g, "orto"), "fornitori");
      if (dow === 3) add(g, "Macelleria Ferrando", "Bonifico SEPA · Fattura carni", -tra(52_000, 98_000, g, "carne"), "fornitori");
      if (dow === 4 && r(g, "cas") > 0.4) add(g, "Caseificio Val Borbera", "Bonifico SEPA · Fattura formaggi", -tra(21_000, 44_000, g, "casv"), "fornitori");
      if (dow === 5 && r(g, "bev") > 0.3) add(g, "Bevande Piemonte srl", "Addebito diretto SDD · Acque e bibite", -tra(18_000, 32_000, g, "bevv"), "fornitori");
      if (giorno === 2) add(g, "Immobiliare Piazzetta srl", "Bonifico SEPA · Canone di locazione del locale", -280_000, "affitto");
      if (giorno === 16) add(g, "Modello F24", "Delega F24 · IVA, ritenute dipendenti, contributi", -tra(298_000, 391_000, g, "f24"), "tasse");
      if (giorno === 27) {
        add(g, "Stipendio · Sara Monti", "Bonifico SEPA · Retribuzione mese", -178_500, "personale");
        add(g, "Stipendio · Ahmed Benali", "Bonifico SEPA · Retribuzione mese", -151_200, "personale");
        add(g, "Stipendio · Luca Pastore", "Bonifico SEPA · Retribuzione mese (part-time)", -92_400, "personale");
      }
      if (giorno === 9) add(g, "Luce e Gas Monferrato", "Addebito diretto SDD · Utenza non domestica", -tra(61_000, 88_000, g, "luce"), "bollette");
      if (giorno === 1) add(g, "Commissioni POS", "Commissioni sul transato carte del mese", -tra(14_000, 21_000, g, "comm"), "commissioni");
      if (giorno === 28) add(g, "Studio Commercialista Baratta", "Bonifico SEPA · Onorario contabilità mensile", -36_600, "fornitori");
      if (giorno === 1) add(g, "Interessi e competenze fido", "Liquidazione trimestrale · Fido di cassa", -tra(9_000, 14_000, g, "fido"), "commissioni");
    }
  }
  return out.sort((a, b) => (a.data === b.data ? b.id.localeCompare(a.id) : b.data.localeCompare(a.data)));
}

export const euroC = (c: number, segno = false) => {
  const s = (Math.abs(c) / 100).toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });
  return `${segno ? (c < 0 ? "−" : "+") : c < 0 ? "−" : ""}${s} €`;
};

/** Uscite per categoria in un mese "YYYY-MM". */
export function usciteMese(mov: Movimento[], mese: string) {
  const m = new Map<Categoria, number>();
  for (const x of mov) {
    if (x.importo >= 0 || !x.data.startsWith(mese) || x.stato === "programmato" || x.categoria === "bonifici") continue;
    m.set(x.categoria, (m.get(x.categoria) ?? 0) - x.importo);
  }
  return m;
}

/** "Hai speso il 12% in meno in ristoranti": la variazione più significativa tra due mesi, a pari giorni. */
export function confronto(mov: Movimento[], oggi: string) {
  const mese = oggi.slice(0, 7);
  const g = +oggi.slice(8);
  const [a, m] = mese.split("-").map(Number);
  const prec = `${m === 1 ? a - 1 : a}-${String(m === 1 ? 12 : m - 1).padStart(2, "0")}`;
  const finoA = (x: Movimento) => +x.data.slice(8) <= g;
  const ora = usciteMese(mov.filter(finoA), mese);
  const prima = usciteMese(mov.filter(finoA), prec);
  let migliore: { cat: Categoria; perc: number } | null = null;
  for (const [cat, v] of ora) {
    const p = prima.get(cat);
    if (!p || p < 3_000) continue;
    const perc = Math.round(((v - p) / p) * 100);
    if (!migliore || Math.abs(perc) > Math.abs(migliore.perc)) migliore = { cat, perc };
  }
  return { ora, prima, migliore, prec };
}

/** Movimento appena creato nella demo (entra dall'alto una volta sola). */
export const recente = (m: Movimento) => !!m.creato && Date.now() - m.creato < 15_000;
