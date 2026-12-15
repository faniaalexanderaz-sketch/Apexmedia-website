// Dati inventati della demo, generati al primo avvio con date relative a oggi.
// Generatore pseudo-casuale con seme fisso: a parità di giorno escono sempre gli stessi dati.
//  - 80 articoli in 6 reparti (catalogo.ts)
//  - 25 clienti business di Alessandria e provincia
//  - circa 3 mesi di vendite al banco: gli ultimi 3 giorni scontrino per scontrino, i precedenti come
//    giornate riassunte (localStorage non regge decine di migliaia di scontrini interi)
//  - 40 fatture con stati diversi (consegnate, pagate, scadute, scartate, mancata consegna, bozze, nota di credito)

import { CATALOGO, REPARTI, SERVIZI } from "@/data/catalogo";
import { calcolaFattura, calcolaScontrino, tagliSuggeriti } from "@/lib/fiscal/calcoli";
import { formattaNumero } from "@/lib/fiscal/numerazione";
import { cifraControlloPiva } from "@/lib/fiscal/validazioni";
import { daIso, fineMese, giornoSettimana, isoData, piuGiorni, scadenzaFineMese } from "@/lib/date";
import type { Articolo, Cliente, Dati, Fattura, Giornata, IdReparto, MetodoPagamento, Negozio, RigaBanco, RigaFattura, Ruolo, Scontrino } from "@/lib/tipi";

export const VERSIONE_DATI = 4;
export const GIORNI_STORICO = 92;
export const GIORNI_DETTAGLIO = 3; // oggi + 2 giorni prima, scontrino per scontrino

// ------------------------------------------------------------------ casualità con seme

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
type Rng = () => number;
const tra = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const scegli = <T,>(r: Rng, l: T[]) => l[Math.floor(r() * l.length)];
function pesato<T>(r: Rng, voci: [T, number][]): T {
  const tot = voci.reduce((a, [, p]) => a + p, 0);
  let x = r() * tot;
  for (const [v, p] of voci) if ((x -= p) <= 0) return v;
  return voci[voci.length - 1][0];
}

// ------------------------------------------------------------------ codici finti ma ben formati

function ean13(prime12: string) {
  const s = [...prime12].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0);
  return prime12 + ((10 - (s % 10)) % 10);
}
/** Partita IVA con cifra di controllo giusta. Matricola con prefisso 99: non è di nessuna azienda vera nota. */
export function pivaFinta(n: number) {
  const base = `99${String(n).padStart(5, "0")}006`; // 006 = ufficio di Alessandria
  return base + cifraControlloPiva(base);
}
function ibanFinto(bban: string) {
  const num = (bban + "IT00").replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let r = 0;
  for (const ch of num) r = (r * 10 + Number(ch)) % 97;
  return `IT${String(98 - r).padStart(2, "0")}${bban}`;
}

// ------------------------------------------------------------------ negozio, articoli, clienti

export function negozio(): Negozio {
  return {
    ragioneSociale: "Bottega Galimberti di Galimberti Carla & C. s.n.c.",
    insegna: "Bottega Galimberti",
    piva: pivaFinta(1),
    cf: pivaFinta(1),
    indirizzo: "Via dei Guasco 14",
    cap: "15121",
    comune: "Alessandria",
    provincia: "AL",
    telefono: "0131 000 000",
    email: "bottega@galimberti.example",
    pec: "galimberti@pec.example",
    iban: ibanFinto("X0999911101000000014736"),
    banca: "Banca di prova (demo)",
    regimeFiscale: "RF01",
    fondoCassa: 15000,
  };
}

function articoli(r: Rng): Articolo[] {
  const out: Articolo[] = [];
  let k = 0;
  for (const rep of REPARTI) {
    CATALOGO[rep.id].forEach(([nome, unita, prezzo, aliquota, margine, scorta, scortaMin], i) => {
      k++;
      const netto = Math.round((prezzo * 100) / (100 + aliquota));
      out.push({
        id: `${rep.sigla}-${String(i + 1).padStart(2, "0")}`,
        codice: `${rep.sigla}-${String(i + 1).padStart(3, "0")}`,
        ean: ean13(`200${String(k).padStart(4, "0")}${String(tra(r, 10000, 99999))}`),
        nome,
        reparto: rep.id,
        unita,
        prezzo,
        costo: Math.round(netto * (1 - margine)),
        aliquota,
        scorta,
        scortaMinima: scortaMin,
        attivo: true,
      });
    });
  }
  return out;
}

// [ragione sociale, indirizzo, cap, comune, prov, referente, via PEC]
const CLIENTI: [string, string, string, string, string, string, boolean][] = [
  ["Studio Notarile Ferrando Bellotti", "Corso Roma 41", "15121", "Alessandria", "AL", "Dott.ssa Bellotti", false],
  ["Tanaro Logistica S.r.l.", "Via dell'Artigianato 7", "15122", "Alessandria", "AL", "Ufficio acquisti", false],
  ["Officine Meccaniche Cittadella S.p.A.", "Strada Pavia 112", "15121", "Alessandria", "AL", "Sig.ra Ravera", false],
  ["Hotel Spalto Marengo", "Spalto Marengo 22", "15121", "Alessandria", "AL", "Reception", false],
  ["Cantina dei Colli Bormida soc. coop.", "Via Acqui 3", "15011", "Acqui Terme", "AL", "Amministrazione", true],
  ["Farmacia del Cristo dott. Aimar", "Corso Acqui 210", "15121", "Alessandria", "AL", "Dott. Aimar", true],
  ["Studio Associato Commercialisti Rava & Vigo", "Piazza Garibaldi 9", "15121", "Alessandria", "AL", "Dott. Vigo", false],
  ["Monferrato Eventi S.r.l.s.", "Via Lanza 18", "15033", "Casale Monferrato", "AL", "Giulia", false],
  ["Ingegneria Orti & Partners S.r.l.", "Via Dante 63", "15121", "Alessandria", "AL", "Ing. Orti", false],
  ["Scuola di Danza Pointe A.S.D.", "Via Plana 30", "15121", "Alessandria", "AL", "Segreteria", true],
  ["Autoscuola Marengo di Pittaluga Luca", "Via Marengo 77", "15121", "Alessandria", "AL", "Luca Pittaluga", false],
  ["Gioielleria Varzi S.n.c.", "Via San Lorenzo 12", "15121", "Alessandria", "AL", "Sig. Varzi", false],
  ["Assicurazioni Bormida Agenzia Generale", "Corso Cento Cannoni 5", "15121", "Alessandria", "AL", "Amministrazione", false],
  ["Laboratorio Analisi Valenza S.r.l.", "Viale Santuario 40", "15048", "Valenza", "AL", "Dott.ssa Ghio", true],
  ["Orafi Associati Valenzani S.r.l.", "Via Felice Cavallotti 11", "15048", "Valenza", "AL", "Ufficio personale", false],
  ["Tortona Software S.r.l.", "Corso Repubblica 8", "15057", "Tortona", "AL", "HR", false],
  ["Novi Ligure Costruzioni S.p.A.", "Via Verdi 120", "15067", "Novi Ligure", "AL", "Geom. Repetto", false],
  ["Circolo Culturale La Cittadella APS", "Via Vochieri 54", "15121", "Alessandria", "AL", "Presidenza", true],
  ["Studio Legale Avv. Sacco", "Piazza della Libertà 28", "15121", "Alessandria", "AL", "Avv. Sacco", false],
  ["Ristorante Il Tagliere di Ovada", "Via Torino 6", "15076", "Ovada", "AL", "Chef Bruno", false],
  ["Dentalia Studio Odontoiatrico", "Via Milano 95", "15121", "Alessandria", "AL", "Segreteria", false],
  ["Fondazione Borsalino Amici del Cappello", "Corso Cento Cannoni 21", "15121", "Alessandria", "AL", "Segreteria", true],
  ["Coworking Spalto Borgoglio", "Spalto Borgoglio 51", "15121", "Alessandria", "AL", "Marta", false],
  ["Agenzia Immobiliare Casa Mia Monferrato", "Via Mazzini 14", "15033", "Casale Monferrato", "AL", "Sig. Debernardi", false],
  ["Bar Pasticceria Gardella", "Corso Roma 120", "15121", "Alessandria", "AL", "Sig.ra Gardella", false],
];

function codiceDestinatarioFinto(r: Rng) {
  const ab = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  // Iniziano con "Q": non coincidono con i codici dei grandi intermediari.
  return "Q" + Array.from({ length: 6 }, () => ab[Math.floor(r() * ab.length)]).join("");
}

function clienti(r: Rng): Cliente[] {
  return CLIENTI.map(([rs, ind, cap, comune, prov, referente, pec], i) => {
    const piva = pivaFinta(101 + i * 7);
    const slug = rs.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 14);
    return {
      id: `c${i + 1}`,
      ragioneSociale: rs,
      piva,
      cf: piva,
      codiceDestinatario: pec ? "0000000" : codiceDestinatarioFinto(r),
      pec: pec ? `${slug}@pec.example` : undefined,
      indirizzo: ind,
      cap,
      comune,
      provincia: prov,
      email: `amministrazione@${slug}.example`,
      telefono: `3${tra(r, 30, 49)} ${tra(r, 100, 999)} ${tra(r, 1000, 9999)}`,
      referente,
    };
  });
}

// ------------------------------------------------------------------ vendite al banco

const ORE_FERIALI: [number, number][] = [[8, 0.6], [9, 0.9], [10, 1.1], [11, 1.4], [12, 1.6], [16, 0.6], [17, 1.0], [18, 1.5], [19, 0.8]];
const ORE_DOMENICA: [number, number][] = [[9, 1], [10, 1.4], [11, 1.6], [12, 1.2]];
const FATTORE_GIORNO = [0, 0.85, 0.8, 0.9, 1.1, 1.5, 0.65]; // lun chiuso

function pesoReparti(ora: number, dicembre: boolean): [IdReparto, number][] {
  const mattina = ora < 11, pranzo = ora >= 11 && ora < 14, sera = ora >= 17;
  return [
    ["salumeria", 1.3 + (sera ? 0.4 : 0)],
    ["formaggi", 1.1 + (sera ? 0.3 : 0)],
    ["gastronomia", pranzo ? 1.8 : sera ? 1.2 : 0.6],
    ["panetteria", mattina ? 1.9 : 0.9],
    ["vini", (sera ? 0.8 : 0.35) + (dicembre ? 0.3 : 0)],
    ["dispensa", 0.55 + (dicembre ? 0.6 : 0)],
  ];
}

function quantita(r: Rng, a: Articolo): number {
  if (a.unita === "pezzo") return a.nome.startsWith("Shopper") ? 1 : pesato(r, [[1, 0.75], [2, 0.2], [3, 0.05]]);
  const [min, max] = a.reparto === "salumeria" ? [70, 320] : a.reparto === "formaggi" ? [110, 450] : a.reparto === "gastronomia" ? [180, 650] : a.nome.startsWith("Baci") ? [150, 350] : [250, 900];
  return tra(r, min, max);
}

type Contesto = { r: Rng; articoli: Articolo[]; popolarita: Map<string, number> };

function generaScontrino(ctx: Contesto, data: string, ora: number, minuto: number, numero: number): Scontrino {
  const { r } = ctx;
  const dicembre = data.slice(5, 7) === "12";
  const nRighe = Math.min(7, 1 + Math.floor(-Math.log(1 - r()) * 1.5));
  const righe: RigaBanco[] = [];
  const usati = new Set<string>();
  for (let i = 0; i < nRighe; i++) {
    const rep = pesato(r, pesoReparti(ora, dicembre));
    const candidati = ctx.articoli.filter((a) => a.reparto === rep && !usati.has(a.id));
    if (!candidati.length) continue;
    const a = pesato(r, candidati.map((c) => [c, (ctx.popolarita.get(c.id) ?? 1) * (dicembre && c.nome.startsWith("Cesto") ? 3 : 1)] as [Articolo, number]));
    usati.add(a.id);
    righe.push({ id: `r${numero}-${i}`, articoloId: a.id, descrizione: a.nome, unita: a.unita, quantita: quantita(r, a), prezzo: a.prezzo, aliquota: a.aliquota });
  }
  if (!righe.length) {
    const a = ctx.articoli[0];
    righe.push({ id: `r${numero}-0`, articoloId: a.id, descrizione: a.nome, unita: a.unita, quantita: 120, prezzo: a.prezzo, aliquota: a.aliquota });
  }
  const scontoTotale = r() < 0.03 ? { tipo: "perc" as const, valore: 10 } : undefined;
  const conto = calcolaScontrino(righe, scontoTotale);
  const totale = conto.totale;
  const pagamenti: { metodo: MetodoPagamento; importo: number }[] = [];
  let contantiRicevuti: number | undefined;
  let resto = 0;
  const pagaContanti = (dovuto: number) => {
    const ric = r() < 0.4 ? dovuto : scegli(r, tagliSuggeriti(dovuto).concat(dovuto));
    contantiRicevuti = ric;
    resto = ric - dovuto;
    pagamenti.push({ metodo: "contanti", importo: dovuto });
  };
  const gastronomia = righe.some((x) => ctx.articoli.find((a) => a.id === x.articoloId)?.reparto === "gastronomia");
  if (ora >= 12 && ora < 14 && gastronomia && totale > 800 && r() < 0.18) {
    pagamenti.push({ metodo: "buono", importo: 800 });
    if (r() < 0.5) pagaContanti(totale - 800);
    else pagamenti.push({ metodo: "carta", importo: totale - 800 });
  } else if (r() < (totale < 1000 ? 0.62 : 0.42)) {
    pagaContanti(totale);
  } else {
    pagamenti.push({ metodo: "carta", importo: totale });
  }
  const quando = new Date(daIso(data));
  quando.setHours(ora, minuto, tra(r, 0, 59), 0);
  const operatore: Ruolo = r() < 0.7 ? "commessa" : "titolare";
  const s: Scontrino = {
    id: `s${data.replace(/-/g, "")}-${numero}`,
    numero,
    quando: quando.toISOString(),
    operatore,
    righe,
    scontoTotale,
    nota: scontoTotale ? "Sconto cliente abituale" : undefined,
    pagamenti: pagamenti.filter((p) => p.importo > 0),
    contantiRicevuti,
    resto,
    totale,
  };
  if (r() < 0.007) s.annullo = { quando: new Date(quando.getTime() + 120000).toISOString(), da: operatore, approvatoDa: "titolare", motivo: "Battuto due volte" };
  return s;
}

function scontriniDelGiorno(ctx: Contesto, data: string, finoA?: Date): Scontrino[] {
  const gs = giornoSettimana(data);
  const forzaAperto = !!finoA; // oggi la demo è sempre aperta, anche di lunedì
  const fattore = FATTORE_GIORNO[gs] || (forzaAperto ? 0.85 : 0);
  if (!fattore) return [];
  const mese = Number(data.slice(5, 7));
  const stagione = mese === 12 ? 1.35 : mese === 11 ? 1.05 : mese === 8 ? 0.6 : 1;
  const ore = gs === 6 ? ORE_DOMENICA : ORE_FERIALI;
  const out: Scontrino[] = [];
  let numero = 0;
  for (const [ora, peso] of ore) {
    const n = Math.round(8.2 * peso * fattore * stagione * (0.8 + ctx.r() * 0.4));
    const minuti = Array.from({ length: n }, () => tra(ctx.r, 0, ora === 19 ? 29 : 59)).sort((a, b) => a - b);
    for (const m of minuti) {
      if (finoA) {
        const t = new Date(daIso(data));
        t.setHours(ora, m, 0, 0);
        if (t > finoA) continue;
      }
      out.push(generaScontrino(ctx, data, ora, m, ++numero));
    }
  }
  return out;
}

export function riassumiGiornata(data: string, scontrini: Scontrino[]): Giornata {
  const g: Giornata = { data, scontrini: 0, annulli: 0, lordoPerAliquota: {}, perMetodo: { contanti: 0, carta: 0, buono: 0 }, perOra: Array(13).fill(0), perArticolo: {} };
  for (const s of scontrini) {
    if (s.annullo) {
      g.annulli++;
      continue;
    }
    g.scontrini++;
    const conto = calcolaScontrino(s.righe, s.scontoTotale);
    for (const v of conto.riepilogo) g.lordoPerAliquota[v.chiave] = (g.lordoPerAliquota[v.chiave] ?? 0) + v.totale;
    for (const p of s.pagamenti) g.perMetodo[p.metodo] += p.importo;
    const h = new Date(s.quando).getHours();
    if (h >= 8 && h <= 20) g.perOra[h - 8]++;
    s.righe.forEach((r, i) => {
      if (!r.articoloId) return;
      const v = g.perArticolo[r.articoloId] ?? [0, 0];
      v[0] += r.quantita;
      v[1] += conto.righe[i].netto;
      g.perArticolo[r.articoloId] = v;
    });
  }
  return g;
}

// ------------------------------------------------------------------ anno scorso (solo incassi giornalieri)

function annoScorso(r: Rng, oggiIso: string, lordoPerData: Map<string, number>, fattMese: Map<string, number>) {
  // Base: quanto incassa oggi la bottega in quel mese e in quel giorno della settimana; l'anno scorso un po' meno.
  const base = (ym: string, w: number) => {
    const stesso = [...lordoPerData].filter(([d]) => d.slice(5, 7) === ym.slice(5, 7) && giornoSettimana(d) === w).map(([, v]) => v);
    const tutti = [...lordoPerData].filter(([d]) => giornoSettimana(d) === w).map(([, v]) => v);
    const l = stesso.length ? stesso : tutti;
    return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
  };
  const mesi: Record<string, number> = {};
  const giorni: Record<string, number[]> = {};
  const d = daIso(oggiIso);
  for (let k = 0; k < 4; k++) {
    const primo = new Date(d.getFullYear() - 1, d.getMonth() - k, 1, 12);
    const ym = isoData(primo).slice(0, 7);
    const ultimo = new Date(primo.getFullYear(), primo.getMonth() + 1, 0).getDate();
    const mese = primo.getMonth() + 1;
    let cum = 0;
    const arr: number[] = [];
    for (let g = 1; g <= ultimo; g++) {
      const iso = isoData(new Date(primo.getFullYear(), primo.getMonth(), g, 12));
      const w = giornoSettimana(iso);
      const f = FATTORE_GIORNO[w];
      const banco = f ? Math.round(base(`${oggiIso.slice(0, 4)}-${String(mese).padStart(2, "0")}`, w) * (0.86 + r() * 0.12)) : 0;
      const mediaFatt = (fattMese.get(String(mese).padStart(2, "0")) ?? 600000) * 0.88;
      const fatture = f && r() < 0.4 ? Math.round((mediaFatt / (ultimo * 0.85 * 0.4)) * (0.6 + r() * 0.8)) : 0;
      cum += banco + fatture;
      arr.push(cum);
    }
    giorni[ym] = arr;
    mesi[ym] = cum;
  }
  return { mesi, giorni };
}

// ------------------------------------------------------------------ fatture

const SCARTI = {
  "00305": {
    codice: "00305",
    titolo: "Partita IVA del cliente non trovata",
    spiegazione: "Lo SdI ha controllato all'Anagrafe Tributaria la partita IVA del cliente e non risulta attiva. Quasi sempre è una cifra sbagliata, a volte la società ha chiuso o cambiato partita IVA.",
    comeCorreggere: "Chiedi al cliente la partita IVA giusta (o controllala sul sito VIES), correggila nell'anagrafica e reinvia. Numero e data restano gli stessi: hai 5 giorni dallo scarto.",
  },
  "00311": {
    codice: "00311",
    titolo: "Codice destinatario non riconosciuto",
    spiegazione: "Il codice destinatario scritto in fattura non corrisponde a nessun canale accreditato allo SdI, quindi non sa a chi consegnarla.",
    comeCorreggere: "Chiedi al cliente il codice destinatario (7 caratteri) o la sua PEC, aggiornalo nell'anagrafica e reinvia con lo stesso numero.",
  },
  "00404": {
    codice: "00404",
    titolo: "Fattura già inviata",
    spiegazione: "Lo SdI ha già ricevuto una fattura con lo stesso numero, la stessa data e lo stesso cliente. Succede quando si preme Invia due volte o si reinvia una fattura già consegnata.",
    comeCorreggere: "Controlla nell'elenco se la fattura risulta già consegnata: in quel caso non devi fare niente. Se è davvero un'altra fattura, emettila con un nuovo numero.",
  },
} as const;
export type CodiceScarto = keyof typeof SCARTI;
export const SPIEGAZIONE_SCARTI = SCARTI;
export const SPIEGAZIONE_MANCATA =
  "Lo SdI non è riuscito a consegnare il file al cliente (per esempio casella PEC piena o codice destinatario non attivo). La fattura è comunque emessa e valida: il cliente la trova nella sua area riservata sul sito dell'Agenzia delle Entrate. Avvisalo e mandagli una copia in PDF.";

export function idSdiFinto(r: Rng) {
  return String(tra(r, 1000000000, 9999999999));
}
export function nomeFileFinto(piva: string, progressivo: number) {
  return `IT${piva}_${progressivo.toString(36).toUpperCase().padStart(5, "0")}.xml`;
}

function righeFattura(r: Rng, arts: Articolo[], dicembre: boolean, k: number): RigaFattura[] {
  const netto = (a: Articolo) => Math.round((a.prezzo * 100) / (100 + a.aliquota));
  const riga = (a: Articolo, qPezzi: number, sconto?: number): RigaFattura => ({
    id: `fr${k}-${a.id}`,
    articoloId: a.id,
    descrizione: a.nome,
    quantita: a.unita === "peso" ? qPezzi : qPezzi * 1000,
    unitaMisura: a.unita === "peso" ? "kg" : "pz",
    prezzo: netto(a),
    aliquota: a.aliquota,
    scontoPerc: sconto,
  });
  const serv = (i: number, q: number, extra = 0): RigaFattura => ({ id: `fr${k}-s${i}`, ...SERVIZI[i], quantita: q * 1000, prezzo: SERVIZI[i].prezzo + extra });
  const art = (nome: string) => arts.find((a) => a.nome.startsWith(nome))!;
  const tipo = dicembre && r() < 0.6 ? "cesti" : pesato(r, [["buffet", 0.45], ["pranzo", 0.25], ["vini", 0.15], ["vassoi", 0.15]] as [string, number][]);
  if (tipo === "cesti") {
    const cesto = art(scegli(r, ["Cesto regalo Monferrato", "Cesto regalo Grande Langa", "Cesto regalo Piccolo assaggio"]));
    const n = tra(r, 8, 40);
    const out = [riga(cesto, n, n >= 20 ? 10 : n >= 12 ? 5 : undefined)];
    if (r() < 0.5) out.push(serv(4, 1));
    return out;
  }
  if (tipo === "buffet") {
    const persone = tra(r, 15, 80);
    const out = [serv(0, persone), serv(2, 1)];
    if (r() < 0.6) out.push(riga(art(scegli(r, ["Barbera", "Gavi", "Dolcetto", "Alta Langa"])), Math.ceil(persone / 5), 10));
    if (persone > 50 && r() < 0.6) out.push(serv(3, tra(r, 3, 6)));
    if (persone > 40 && r() < 0.4) out.push(serv(5, 1, tra(r, 0, 3000)));
    return out;
  }
  if (tipo === "pranzo") return [serv(1, tra(r, 6, 24)), riga(art("Langhe Nebbiolo"), tra(r, 2, 6))];
  if (tipo === "vini") return [riga(art(scegli(r, ["Barolo", "Barbaresco", "Ruchè", "Timorasso"])), tra(r, 6, 24), 10), riga(art("Confezione regalo"), tra(r, 2, 8))];
  return [riga(art("Vitello tonnato"), tra(r, 800, 2500)), riga(art("Insalata russa"), tra(r, 600, 1500)), riga(art("Torta salata"), tra(r, 8, 20)), serv(4, 1)];
}

function fatture(r: Rng, arts: Articolo[], cls: Cliente[], oggiIso: string, adesso: Date): { fatture: Fattura[]; invii: number } {
  // Date distribuite sugli ultimi ~150 giorni, più fitte a novembre e dicembre.
  const date: string[] = [];
  for (let i = 0; i < 37; i++) {
    const giorni = Math.floor(Math.pow(r(), 1.35) * 150);
    let d = piuGiorni(oggiIso, -giorni - 1);
    if (giornoSettimana(d) >= 5) d = piuGiorni(d, -2);
    date.push(d);
  }
  date.sort();
  const out: Fattura[] = [];
  const progressivi: Record<number, number> = {};
  let file = 900;
  const preferiti = [1, 2, 3, 7, 8, 14, 15, 16, 22, 3, 1, 2, 5, 9, 19];
  // Stati "speciali" assegnati in punti precisi della sequenza: così ogni demo mostra tutti i casi.
  const n = date.length;
  const idxScartataCorretta = Math.floor(n * 0.55);
  const idxMancata = Math.floor(n * 0.7);
  const idxScartataAperta = n - 3;
  date.forEach((data, i) => {
    const anno = Number(data.slice(0, 4));
    progressivi[anno] = (progressivi[anno] ?? 0) + 1;
    const cliente = cls[i < preferiti.length * 2 && r() < 0.55 ? preferiti[i % preferiti.length] : tra(r, 0, cls.length - 1)];
    const dicembre = data.slice(5, 7) === "12" || (data.slice(5, 7) === "11" && Number(data.slice(8)) > 20);
    const righe = righeFattura(r, arts, dicembre, i);
    const modalita = pesato(r, [["MP05", 0.7], ["MP12", 0.22], ["MP08", 0.08]] as [Fattura["modalita"], number][]);
    const scadenza = modalita === "MP08" ? data : scadenzaFineMese(data, modalita === "MP12" ? 60 : 30);
    const ore = (d: string, h: number, m: number) => {
      const t = daIso(d);
      t.setHours(h, m, 0, 0);
      return t.toISOString();
    };
    const timeline: Fattura["timeline"] = [
      { stato: "bozza", quando: ore(data, 9, tra(r, 0, 50)) },
      { stato: "inviata", quando: ore(data, 10, tra(r, 0, 40)), nota: "File accettato dallo SdI" },
    ];
    const f: Fattura = {
      id: `f${i + 1}`,
      tipo: "TD01",
      anno,
      numero: progressivi[anno],
      data,
      clienteId: cliente.id,
      righe,
      modalita,
      scadenza,
      stato: "consegnata",
      timeline,
      idSdi: idSdiFinto(r),
      nomeFile: nomeFileFinto(negozio().piva, ++file),
      creata: ore(data, 9, 0),
    };
    if (i === idxScartataCorretta) {
      timeline.push({ stato: "scartata", quando: ore(data, 10, 52), nota: "Scarto 00311: codice destinatario non riconosciuto" });
      timeline.push({ stato: "inviata", quando: ore(piuGiorni(data, 1), 9, 14), nota: "Reinviata dopo la correzione del codice destinatario" });
      timeline.push({ stato: "consegnata", quando: ore(piuGiorni(data, 1), 9, 31) });
    } else if (i === idxScartataAperta) {
      f.stato = "scartata";
      f.scarto = { ...SCARTI["00305"] };
      timeline.push({ stato: "scartata", quando: ore(data, 10, 48), nota: "Scarto 00305" });
    } else if (i === idxMancata) {
      f.stato = "mancata";
      timeline.push({ stato: "mancata", quando: ore(data, 13, 2), nota: "Il canale del cliente non ha accettato il file" });
    } else {
      timeline.push({ stato: "consegnata", quando: ore(data, 10, tra(r, 41, 59)) });
    }
    const totale = calcolaFattura(righe).totale;
    const eta = (adesso.getTime() - daIso(scadenza).getTime()) / 86400000;
    // Incassi: le fatture con scadenza passata da tempo sono quasi tutte pagate; restano alcune scadute.
    const scaduteVolute = [4, 11, 19, 26];
    if (f.stato !== "scartata" && (modalita === "MP08" || (eta > 0 && !scaduteVolute.includes(i)) || (eta > -10 && r() < 0.15))) {
      const giorno = modalita === "MP08" ? data : piuGiorni(scadenza, tra(r, -6, 4));
      if (giorno <= oggiIso) f.incasso = { data: giorno, importo: totale };
    }
    out.push(f);
  });

  // Nota di credito parziale: 2 cesti resi su una fattura di cesti.
  const conCesti = out.find((f) => f.stato === "consegnata" && f.righe.some((x) => x.descrizione.startsWith("Cesto") && x.quantita >= 8000));
  if (conCesti) {
    const rigaCesto = conCesti.righe.find((x) => x.descrizione.startsWith("Cesto"))!;
    const data = piuGiorni(conCesti.data, 3) <= oggiIso ? piuGiorni(conCesti.data, 3) : oggiIso;
    const anno = Number(data.slice(0, 4));
    // La nota prende il primo numero libero dopo l'ultima fattura con data <= alla sua: la sequenza resta in ordine.
    const nc: Fattura = {
      id: "f-nc1",
      tipo: "TD04",
      anno,
      numero: 0,
      data,
      clienteId: conCesti.clienteId,
      righe: [{ ...rigaCesto, id: "nc1-r1", quantita: 2000, descrizione: `${rigaCesto.descrizione} (2 cesti resi, confezione danneggiata)` }],
      modalita: "MP05",
      scadenza: data,
      collegataA: conCesti.id,
      note: `Storno parziale della fattura n. ${formattaNumero(conCesti.anno, conCesti.numero)} del ${conCesti.data.split("-").reverse().join("/")}`,
      stato: "consegnata",
      timeline: [
        { stato: "bozza", quando: new Date(daIso(data).setHours(11, 2)).toISOString() },
        { stato: "inviata", quando: new Date(daIso(data).setHours(11, 10)).toISOString() },
        { stato: "consegnata", quando: new Date(daIso(data).setHours(11, 26)).toISOString() },
      ],
      idSdi: idSdiFinto(r),
      nomeFile: nomeFileFinto(negozio().piva, ++file),
      creata: new Date(daIso(data).setHours(11, 0)).toISOString(),
    };
    out.push(nc);
    // Rinumera tutto in ordine di data (la nota entra nella serie al suo posto).
    out.sort((a, b) => (a.data === b.data ? a.id.localeCompare(b.id) : a.data < b.data ? -1 : 1));
    const cont: Record<number, number> = {};
    for (const f of out) {
      cont[f.anno] = (cont[f.anno] ?? 0) + 1;
      f.numero = cont[f.anno];
    }
    nc.note = `Storno parziale della fattura n. ${formattaNumero(conCesti.anno, conCesti.numero)} del ${conCesti.data.split("-").reverse().join("/")}`;
  }

  // Due bozze: nessun numero finché non si emettono.
  const bozza = (id: string, data: string, cliente: Cliente, righe: RigaFattura[]): Fattura => ({
    id,
    tipo: "TD01",
    anno: Number(data.slice(0, 4)),
    numero: null,
    data,
    clienteId: cliente.id,
    righe,
    modalita: "MP05",
    scadenza: scadenzaFineMese(data, 30),
    stato: "bozza",
    timeline: [{ stato: "bozza", quando: adesso.toISOString() }],
    creata: adesso.toISOString(),
  });
  out.push(bozza("f-b1", oggiIso, cls[1], righeFattura(r, arts, true, 101)));
  out.push(bozza("f-b2", oggiIso, cls[15], righeFattura(r, arts, false, 102)));
  return { fatture: out, invii: 1 };
}

// ------------------------------------------------------------------ tutto insieme

export function generaSeed(oggiIso: string, adesso = new Date()): Dati {
  const r = mulberry32(hash(oggiIso));
  const arts = articoli(r);
  const cls = clienti(r);
  const popolarita = new Map(arts.map((a) => [a.id, 0.3 + r() * 1.4] as [string, number]));
  // Gli articoli "simbolo" vendono di più.
  for (const nome of ["Prosciutto crudo", "Parmigiano", "Lasagna", "Biova", "Barbera", "Agnolotti", "Shopper", "Mortadella", "Robiola", "Focaccia"]) {
    const a = arts.find((x) => x.nome.startsWith(nome));
    if (a) popolarita.set(a.id, nome === "Shopper" ? 2.2 : 1.9);
  }
  const ctx: Contesto = { r, articoli: arts, popolarita };

  const storico: Giornata[] = [];
  const scontrini: Scontrino[] = [];
  const lordoPerData = new Map<string, number>();
  for (let k = GIORNI_STORICO; k >= 0; k--) {
    const data = piuGiorni(oggiIso, -k);
    const giorno = scontriniDelGiorno(ctx, data, k === 0 ? adesso : undefined);
    if (k > 0 && giorno.length) lordoPerData.set(data, Object.values(riassumiGiornata(data, giorno).lordoPerAliquota).reduce<number>((a, v) => a + (v ?? 0), 0));
    if (k < GIORNI_DETTAGLIO) scontrini.push(...giorno);
    else if (giorno.length) storico.push(riassumiGiornata(data, giorno));
  }

  // Scorte: tolgo quanto venduto negli ultimi giorni di dettaglio dalla scorta di partenza del catalogo.
  const { fatture: fs, invii } = fatture(r, arts, cls, oggiIso, adesso);
  // Fatturato al mese di quest'anno (stimato sul mese intero se è il mese in corso): l'anno scorso un po' meno.
  const fattMese = new Map<string, number>();
  for (const f of fs) {
    if (f.numero === null || f.daScontrino) continue;
    const t = calcolaFattura(f.righe, f.impostaFissata).totale * (f.tipo === "TD04" ? -1 : 1);
    fattMese.set(f.data.slice(5, 7), (fattMese.get(f.data.slice(5, 7)) ?? 0) + t);
  }
  const mm = oggiIso.slice(5, 7);
  if (fattMese.has(mm)) fattMese.set(mm, Math.round((fattMese.get(mm)! * Number(fineMese(oggiIso).slice(8))) / Number(oggiIso.slice(8))));
  const anno = annoScorso(r, oggiIso, lordoPerData, fattMese);

  return {
    versione: VERSIONE_DATI,
    generatoIl: adesso.toISOString(),
    negozio: negozio(),
    articoli: arts,
    clienti: cls,
    scontrini,
    storico,
    storicoAnnoScorso: anno.mesi,
    storicoAnnoScorsoGiorni: anno.giorni,
    fatture: fs,
    sospesi: [],
    chiusure: [],
    log: [
      ...scontrini
        .filter((s) => s.annullo)
        .map((s, i) => ({ id: `la${i}`, quando: s.annullo!.quando, chi: s.annullo!.da, azione: "Annullo scontrino", dettaglio: `N. ${s.numero} del ${s.quando.slice(8, 10)}/${s.quando.slice(5, 7)} (${(s.totale / 100).toFixed(2).replace(".", ",")} €): ${s.annullo!.motivo}. Approvato da ${s.annullo!.approvatoDa}.` }))
        .sort((a, b) => b.quando.localeCompare(a.quando)),
      { id: "l0", quando: new Date(adesso.getTime() - 86400000 * 3).toISOString(), chi: "titolare", azione: "Demo avviata", dettaglio: "Dati di esempio caricati" },
    ],
    invii,
  };
}


