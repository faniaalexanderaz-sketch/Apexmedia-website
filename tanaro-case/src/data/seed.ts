// Dati finti ma credibili di un'agenzia di Alessandria. Generati in modo deterministico
// (stesso risultato a ogni reset) e con le date relative a oggi, così la demo è sempre "viva".

import { calcolaMatch } from "@/lib/match";
import { piuGiorni, piuMinuti, giorniTra } from "@/lib/date";
import { QUARTIERI } from "./geo";
import type {
  Agente, Attivita, ClasseEnergetica, Contatto, Contratto, Criteri, Dati, Documento, Fase, Fonte, IdAgente,
  Immobile, Incasso, Interesse, MotivoPersa, PreferenzaPiano, StatoContatto, TipoContatto, Tipologia, Trattativa, Visita, Zona,
} from "@/lib/tipi";

export const VERSIONE_DATI = 4;

export const AGENTI: Agente[] = [
  { id: "franco", nome: "Franco", cognome: "Bellingeri", ruolo: "Titolare", telefono: "0131 254 801", colore: "#008F84", foto: "/agenti/franco.webp" },
  { id: "chiara", nome: "Chiara", cognome: "Rapetti", ruolo: "Agente, vendite in centro", telefono: "0131 254 802", colore: "#D4691F", foto: "/agenti/chiara.webp" },
  { id: "marco", nome: "Marco", cognome: "Scarsi", ruolo: "Agente, Pista e Galimberti", telefono: "0131 254 803", colore: "#6750CC", foto: "/agenti/marco.webp" },
  { id: "elena", nome: "Elena", cognome: "Garrone", ruolo: "Affitti e frazioni", telefono: "0131 254 804", colore: "#BF3F7A", foto: "/agenti/elena.webp" },
];

// ---------- generatore pseudo-casuale con seme ----------
function prng(seme: number) {
  let a = seme >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VIE: Record<Zona, string[]> = {
  Centro: ["Via Milano", "Via San Lorenzo", "Corso Roma", "Via Dante", "Via Trotti", "Via Guasco", "Via Migliara", "Via Vochieri", "Via Parma", "Via Cavour", "Via Faà di Bruno", "Via Volta"],
  "Pista Vecchia": ["Via Marengo", "Via Firenze", "Via Mazzini", "Via Isonzo", "Spalto Marengo"],
  Pista: ["Via Galileo Galilei", "Via Pacinotti", "Via Righi", "Via Giordano Bruno", "Via Montegrappa"],
  Cristo: ["Corso Acqui", "Corso Carlo Marx", "Via Casalbagliano", "Via Maggioli", "Via Tiziano", "Via Boves"],
  Orti: ["Via Pietro Isola", "Via Bonardi", "Lungo Tanaro San Martino", "Via Bergamo", "Via degli Orti"],
  Galimberti: ["Via Gandolfi", "Via Lombroso", "Via Nenni", "Via De Gasperi", "Via Don Giovine"],
  Spinetta: ["Via Genova", "Via della Libertà", "Strada Bolla", "Via Levata"],
  "Valle San Bartolomeo": ["Strada Valle", "Via dei Glicini", "Via Fontana", "Strada Bassa"],
};

/** €/m² di vendita per quartiere (min, max): mercato di Alessandria, fine 2026. */
const PREZZO_MQ: Record<Zona, [number, number]> = {
  Centro: [1600, 1950],
  "Pista Vecchia": [1400, 1650],
  Pista: [1250, 1500],
  Cristo: [900, 1150],
  Orti: [1100, 1320],
  Galimberti: [1000, 1250],
  Spinetta: [760, 960],
  "Valle San Bartolomeo": [1250, 1550],
};

const NOMI_F = ["Giulia", "Francesca", "Sara", "Martina", "Laura", "Silvia", "Paola", "Federica", "Valentina", "Elisa", "Monica", "Anna", "Roberta", "Alessia", "Cristina", "Ilaria", "Daniela", "Simona", "Marta", "Beatrice", "Giorgia", "Lucia", "Rita", "Noemi"];
const NOMI_M = ["Luca", "Andrea", "Matteo", "Stefano", "Paolo", "Davide", "Giorgio", "Fabio", "Riccardo", "Alberto", "Massimo", "Simone", "Roberto", "Lorenzo", "Enrico", "Gianni", "Mauro", "Pietro", "Alessio", "Nicolò", "Claudio", "Walter", "Samuele", "Omar"];
const COGNOMI = ["Ferraris", "Cassulo", "Ravazzi", "Bergaglio", "Guazzotti", "Cuttica", "Barbieri", "Lombardi", "Rossi", "Ferrari", "Moretti", "Gatti", "Bruno", "Gallo", "Pastorino", "Repetto", "Merlo", "Bonzano", "Zoccola", "Grassi", "Dellepiane", "Sacco", "Borasio", "Poggio", "Ottonello", "Novelli", "Marchese", "Rinaldi", "Caneva", "Ghiglione", "Traverso", "Vaccari", "Mazzola", "Pittaluga", "Accornero", "Bianchi", "El Idrissi", "Kaur", "Popescu", "Hoxha"];

const POOL_FOTO = [
  ["parquet-spina", "cucina-bianca", "camera-luce"],
  ["finestra-bifora", "cucina-classica", "bagno-finestra"],
  ["soggiorno-piante", "cucina-ottone", "camera-specchio"],
  ["divano-tenda", "cucina-grigia", "bagno-doccia"],
  ["loft-libreria", "cucina-lampade", "angolo-plaid"],
  ["soggiorno-chiaro", "cucina-isola", "camera-legno"],
  ["palazzina-balconi", "divano-grigio", "cucina-bianca"],
  ["open-space", "cucina-classica", "camera-luce"],
  ["soggiorno-vetrata", "cucina-ottone", "bagno-finestra"],
  ["poltrona-gialla", "cucina-grigia", "camera-specchio"],
];

const STANZE_DESC: Record<number, string> = {
  1: "monolocale con angolo cottura e bagno finestrato",
  2: "bilocale: soggiorno con cucinino, camera matrimoniale e bagno",
  3: "trilocale: ingresso, soggiorno, cucina abitabile, due camere e bagno",
  4: "quadrilocale: soggiorno doppio, cucina abitabile, tre camere e doppi servizi",
  5: "ampia soluzione su cinque locali con doppi servizi e ripostiglio",
  6: "casa su due piani con sei locali, taverna e doppi servizi",
};

export function generaSeed(oggiIso: string): Dati {
  const r = prng(20261215);
  const tra = (a: number, b: number) => a + r() * (b - a);
  const intero = (a: number, b: number) => Math.floor(tra(a, b + 1));
  const scegli = <T,>(arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
  const forse = (p: number) => r() < p;
  const arrotonda = (n: number, passo: number) => Math.round(n / passo) * passo;
  const giorno = (delta: number) => piuGiorni(oggiIso, delta);
  let progressivo = 0;
  const id = (p: string) => `${p}${(++progressivo).toString(36).padStart(3, "0")}`;

  // ---------------- Persone ----------------
  const usati = new Set<string>();
  function persona() {
    for (;;) {
      const femmina = forse(0.5);
      const nome = scegli(femmina ? NOMI_F : NOMI_M);
      const cognome = scegli(COGNOMI);
      if (usati.has(nome + cognome)) continue;
      usati.add(nome + cognome);
      const tel = `3${intero(20, 49)} ${intero(100, 999)} ${intero(1000, 9999)}`;
      const email = `${nome}.${cognome}`.toLowerCase().replace(/[^a-z.]/g, "") + scegli(["@gmail.com", "@libero.it", "@outlook.it", "@alice.it"]);
      return { nome, cognome, telefono: tel, email };
    }
  }

  const contatti: Contatto[] = [];
  const nuovoContatto = (tipo: TipoContatto, agenteId: IdAgente, extra: Partial<Contatto> = {}): Contatto => {
    const p = persona();
    const fonte: Fonte =
      tipo === "venditore" || tipo === "proprietario"
        ? scegli(["Cartello", "Passaparola", "Passaparola", "Sito", "Social"] as Fonte[])
        : scegli(["Idealista", "Idealista", "Immobiliare.it", "Immobiliare.it", "Sito", "Sito", "Cartello", "Passaparola", "Social"] as Fonte[]);
    const c: Contatto = {
      id: id("c"),
      ...p,
      tipo,
      agenteId,
      fonte,
      stato: "attivo",
      criteri: null,
      prossimaAzione: null,
      documenti: [],
      note: "",
      creatoIl: `${giorno(-intero(5, 200))}T${String(intero(9, 18)).padStart(2, "0")}:${scegli(["05", "20", "35", "50"])}`,
      ...extra,
    };
    contatti.push(c);
    return c;
  };

  const doc = (nome: string, tipo: "pdf" | "jpg", quando: string): Documento => ({
    id: id("d"), nome, tipo, peso: tipo === "pdf" ? `${intero(120, 2400)} KB` : `${(tra(0.8, 3.2)).toFixed(1)} MB`, caricatoIl: quando,
  });

  // ---------------- Immobili ----------------
  const zonePerAgente: Record<IdAgente, Zona[]> = {
    franco: ["Centro", "Orti", "Valle San Bartolomeo"],
    chiara: ["Centro", "Pista Vecchia", "Orti"],
    marco: ["Pista", "Galimberti", "Cristo", "Pista Vecchia"],
    elena: ["Spinetta", "Cristo", "Centro", "Galimberti"],
  };
  const immobili: Immobile[] = [];
  const civiciUsati = new Set<string>();
  let fotoIndice = 0;

  for (let n = 0; n < 40; n++) {
    const affitto = n >= 30;
    const agenteId: IdAgente = affitto ? (n % 3 === 0 ? "chiara" : "elena") : AGENTI[n % 4].id;
    const zona: Zona = scegli(zonePerAgente[agenteId]);
    const rurale = zona === "Spinetta" || zona === "Valle San Bartolomeo";
    const locali = affitto ? scegli([1, 2, 2, 2, 3, 3]) : rurale ? scegli([3, 4, 5, 6]) : scegli([2, 3, 3, 3, 4, 4, 5]);
    const tipologia: Tipologia = rurale && locali >= 4
      ? scegli(["Casa indipendente", "Villa a schiera"] as Tipologia[])
      : locali >= 4 && forse(0.15) ? "Attico" : locali <= 2 && zona === "Centro" && forse(0.25) ? "Loft" : "Appartamento";
    const mq = Math.round(
      ({ 1: tra(32, 45), 2: tra(50, 68), 3: tra(78, 102), 4: tra(105, 135), 5: tra(130, 165), 6: tra(170, 230) } as Record<number, number>)[locali],
    );
    const indipendente = tipologia === "Casa indipendente" || tipologia === "Villa a schiera";
    const pianiEdificio = indipendente ? 2 : intero(3, 8);
    const piano = indipendente ? 0 : tipologia === "Attico" ? pianiEdificio : intero(0, pianiEdificio - 1);
    const anno = indipendente ? intero(1955, 2012) : scegli([1925, 1958, 1962, 1965, 1968, 1972, 1975, 1980, 1990, 2006, 2018]);
    const classe: ClasseEnergetica =
      anno >= 2015 ? scegli(["A2", "A3", "A1"] as ClasseEnergetica[]) : anno >= 2000 ? scegli(["B", "C", "C"] as ClasseEnergetica[]) : scegli(["D", "E", "E", "F", "F", "G"] as ClasseEnergetica[]);
    const ascensore = !indipendente && (pianiEdificio >= 4 ? forse(0.85) : forse(0.3));
    const box = indipendente ? forse(0.9) : forse(0.45);
    const giardino = indipendente ? true : piano === 0 && forse(0.6);
    const balcone = !giardino || forse(0.5);
    const [mqMin, mqMax] = PREZZO_MQ[zona];
    let prezzoMq = tra(mqMin, mqMax) * (classe.startsWith("A") ? 1.12 : 1) * (ascensore || piano <= 1 ? 1 : 0.92);
    if (indipendente) prezzoMq *= 0.95;
    const prezzoAttuale = affitto
      ? arrotonda(Math.min(760, Math.max(440, 280 + mq * 4.6 + (zona === "Centro" ? 60 : 0))), 10)
      : arrotonda(mq * prezzoMq + (box ? 12000 : 0), 1000);
    // Giorni sul mercato: alcuni immobili sono fermi da più di 90 giorni e hanno già avuto ribassi.
    const fermo = !affitto && (n % 5 === 2 || n === 11);
    const giorniMercato = fermo ? intero(105, 240) : affitto ? intero(4, 45) : intero(6, 85);
    const pubblicatoIl = giorno(-giorniMercato);
    const storicoPrezzi: { data: string; prezzo: number }[] = [];
    if (fermo) {
      const ribassi = intero(1, 3);
      let p = arrotonda(prezzoAttuale * (1 + 0.04 * ribassi + tra(0, 0.03)), 1000);
      storicoPrezzi.push({ data: pubblicatoIl, prezzo: p });
      for (let k = 1; k <= ribassi; k++) {
        p = k === ribassi ? prezzoAttuale : arrotonda(p * tra(0.95, 0.975), 1000);
        storicoPrezzi.push({ data: piuGiorni(pubblicatoIl, Math.round((giorniMercato / (ribassi + 1)) * k)), prezzo: p });
      }
    } else if (!affitto && forse(0.25) && giorniMercato > 40) {
      storicoPrezzi.push({ data: pubblicatoIl, prezzo: arrotonda(prezzoAttuale * 1.04, 1000) });
      storicoPrezzi.push({ data: piuGiorni(pubblicatoIl, intero(25, giorniMercato - 5)), prezzo: prezzoAttuale });
    } else {
      storicoPrezzi.push({ data: pubblicatoIl, prezzo: prezzoAttuale });
    }

    let via = "";
    do via = `${scegli(VIE[zona])} ${intero(2, 98)}`; while (civiciUsati.has(via));
    civiciUsati.add(via);

    const proprietario = nuovoContatto(affitto ? "proprietario" : "venditore", agenteId, { stato: "attivo" });
    const inizioMandato = piuGiorni(pubblicatoIl, -intero(2, 10));
    // Alcuni mandati scadono nei prossimi 30 giorni: vanno rinnovati.
    const scadenza = n % 6 === 1 ? giorno(intero(3, 28)) : piuGiorni(inizioMandato, fermo ? 270 : 180);
    const conFoto = n % 2 === 0;
    const foto = conFoto ? POOL_FOTO[fotoIndice++ % POOL_FOTO.length].map((f) => `/foto/${f}.webp`) : [];
    const [cx, cy] = QUARTIERI[zona].centro;
    const ang = tra(0, Math.PI * 2);
    const dist = tra(0.15, 0.85) * QUARTIERI[zona].raggio;

    const dettagli = [
      STANZE_DESC[locali],
      piano === 0 ? (indipendente ? "Su due livelli" : "Al piano rialzato") : `Al ${piano}° piano su ${pianiEdificio}${ascensore ? " con ascensore" : ", senza ascensore"}`,
      box ? "box auto in cortile" : null,
      giardino ? (indipendente ? "giardino privato su tre lati" : "giardino privato") : balcone ? "balcone verso il cortile" : null,
      `riscaldamento ${anno < 1980 && !indipendente ? "centralizzato con valvole" : "autonomo"}`,
    ].filter(Boolean);

    immobili.push({
      id: id("i"),
      rif: `TC-${String(412 + n * 7).padStart(4, "0")}`,
      contratto: affitto ? "affitto" : "vendita",
      tipologia,
      indirizzo: via,
      zona,
      prezzo: prezzoAttuale,
      storicoPrezzi,
      mq,
      locali,
      bagni: locali >= 4 ? 2 : 1,
      piano,
      pianiEdificio,
      ascensore,
      box,
      giardino,
      balcone,
      classe,
      speseCondominio: indipendente ? 0 : arrotonda(mq * tra(0.7, 1.4) + (ascensore ? 15 : 0), 5),
      anno,
      riscaldamento: anno < 1980 && !indipendente ? "centralizzato" : "autonomo",
      descrizione: `${tipologia} del ${anno} in ${zona === "Centro" ? "pieno centro" : `zona ${zona}`}: ${dettagli.join(", ")}.${affitto ? " Libero da subito, contratto 4+4 o 3+2." : ""}`,
      foto,
      agenteId,
      proprietarioId: proprietario.id,
      mandato: { tipo: forse(0.7) ? "esclusiva" : "non esclusiva", inizio: inizioMandato, scadenza },
      stato: "disponibile",
      pubblicatoIl,
      mappa: { x: Math.round(cx + Math.cos(ang) * dist), y: Math.round(cy + Math.sin(ang) * dist * 0.8) },
    });
    proprietario.documenti = [
      doc("Visura catastale.pdf", "pdf", inizioMandato),
      doc("APE " + classe + ".pdf", "pdf", inizioMandato),
      doc("Planimetria catastale.pdf", "pdf", inizioMandato),
      ...(affitto ? [] : [doc("Atto di provenienza.pdf", "pdf", inizioMandato)]),
      doc(`Mandato ${immobili[n].mandato.tipo}.pdf`, "pdf", inizioMandato),
    ];
    proprietario.note = affitto ? "Preferisce inquilini con contratto a tempo indeterminato." : scegli([
      "Vende per trasferimento a Torino, tempi rapidi.",
      "Eredità con il fratello: firmano entrambi.",
      "Ha già comprato, deve vendere entro l'estate.",
      "Disposto a trattare se il rogito è entro tre mesi.",
      "Vuole aspettare l'offerta giusta.",
    ]);
  }

  // Venditori e proprietari senza immobile ancora (valutazioni da fare).
  for (let n = 0; n < 4; n++) nuovoContatto("venditore", AGENTI[n].id, { stato: "nuovo", note: "Chiede una valutazione gratuita." });
  for (let n = 0; n < 4; n++) nuovoContatto("proprietario", n % 2 ? "elena" : "chiara", { stato: "nuovo", note: "Vuole affittare, sta liberando l'appartamento." });

  // ---------------- Acquirenti e inquilini ----------------
  const vendita = immobili.filter((i) => i.contratto === "vendita");
  const affitti = immobili.filter((i) => i.contratto === "affitto");
  const ZONE_VICINE: Record<Zona, Zona[]> = {
    Centro: ["Pista Vecchia", "Orti"], Pista: ["Pista Vecchia", "Galimberti"], "Pista Vecchia": ["Centro", "Pista"], Cristo: ["Galimberti"],
    Orti: ["Centro"], Galimberti: ["Pista", "Cristo"], Spinetta: ["Cristo"], "Valle San Bartolomeo": ["Orti"],
  };

  function criteriAttorno(target: Immobile, contratto: Contratto): Criteri {
    const zone: Zona[] = forse(0.15) ? [scegli(ZONE_VICINE[target.zona])] : [target.zona];
    if (forse(0.5)) zone.push(scegli(ZONE_VICINE[target.zona]));
    const budget = contratto === "affitto"
      ? arrotonda(target.prezzo * tra(0.9, 1.1), 25)
      : arrotonda(target.prezzo * tra(0.86, 1.08), 5000);
    return {
      contratto,
      zone: [...new Set(zone)],
      budgetMax: budget,
      mqMin: arrotonda(target.mq * tra(0.88, 1.12), 5),
      localiMin: Math.max(1, target.locali - (forse(0.3) ? 1 : 0)),
      piano: scegli(["qualsiasi", "qualsiasi", "qualsiasi", "noTerra", "alti"] as PreferenzaPiano[]),
      ascensore: forse(0.45),
      box: forse(0.4),
      giardino: forse(0.15),
      classeMin: forse(0.3) ? scegli(["C", "D", "E"] as ClasseEnergetica[]) : null,
    };
  }

  const acquirenti: Contatto[] = [];
  for (let n = 0; n < 72; n++) {
    const inquilino = n >= 60;
    const target = inquilino ? scegli(affitti) : scegli(vendita);
    const agenteId = forse(0.6) ? target.agenteId : scegli(AGENTI).id;
    const stato: StatoContatto = scegli(["attivo", "attivo", "attivo", "caldo", "caldo", "nuovo", "in pausa"] as StatoContatto[]);
    const c = nuovoContatto(inquilino ? "inquilino" : "acquirente", agenteId, { stato });
    c.criteri = criteriAttorno(target, inquilino ? "affitto" : "vendita");
    if (!inquilino && forse(0.45)) c.documenti.push(doc("Preapprovazione mutuo.pdf", "pdf", c.creatoIl.slice(0, 10)));
    if (forse(0.3)) c.documenti.push(doc("Documento d'identità.jpg", "jpg", c.creatoIl.slice(0, 10)));
    if (inquilino) c.documenti.push(doc("Busta paga.pdf", "pdf", c.creatoIl.slice(0, 10)));
    c.note = scegli([
      inquilino ? "Lavora all'ospedale, turni: chiamare dopo le 17." : "Prima casa, mutuo al 80%.",
      "Ha un cane di taglia media.",
      "Vende la casa attuale a Valenza, compra dopo.",
      "Cerca vicino alle scuole per i figli.",
      "Disponibile solo il sabato mattina per le visite.",
      "",
    ]);
    acquirenti.push(c);
  }
  // Nuovi lead degli ultimi giorni (dal sito e dai portali).
  for (const c of acquirenti.slice(0, 9)) {
    c.creatoIl = `${giorno(-intero(0, 4))}T${String(intero(8, 21)).padStart(2, "0")}:${scegli(["04", "17", "32", "48"])}`;
    c.stato = "nuovo";
    c.fonte = scegli(["Sito", "Idealista", "Immobiliare.it", "Sito"] as Fonte[]);
  }

  // Prossime azioni: richiami, alcuni in ritardo.
  const AZIONI = ["Richiamare per fissare la visita", "Inviare le planimetrie", "Chiedere esito della banca", "Proporre immobili nuovi", "Richiamare dopo la visita", "Mandare la bozza di proposta"];
  for (const c of contatti) {
    if (c.tipo === "venditore" && c.stato === "nuovo") c.prossimaAzione = { testo: "Fissare sopralluogo per la valutazione", data: giorno(intero(-1, 6)) };
    else if (c.tipo !== "venditore" && c.tipo !== "proprietario" && forse(0.62)) c.prossimaAzione = { testo: scegli(AZIONI), data: giorno(intero(-4, 12)) };
    else if (c.tipo === "venditore" && forse(0.35)) c.prossimaAzione = { testo: scegli(["Aggiornare sulle visite", "Proporre ribasso del prezzo", "Rinnovare il mandato"]), data: giorno(intero(-2, 14)) };
  }

  // ---------------- Visite (ultimi 3 mesi + prossime 2 settimane) ----------------
  const visite: Visita[] = [];
  const occupato = new Set<string>(); // agente+slot
  const compatibili = (c: Contatto) =>
    immobili
      .map((i) => ({ i, m: c.criteri ? calcolaMatch(c.criteri, i) : null }))
      .filter((x) => x.m && x.m.punteggio >= 55)
      .map((x) => x.i);

  const FEEDBACK: Record<Interesse, string[]> = {
    alto: ["Piace molto la luce, vuole tornare con il marito.", "Cucina perfetta, chiede le spese di riscaldamento.", "Ci ripensa nel weekend, molto interessata.", "Vuole fare una proposta, sentire la banca."],
    medio: ["Bella zona ma il bagno è da rifare.", "Ok la metratura, il piano è un po' basso.", "Interessato, ma valuta anche un altro immobile.", "Prezzo alto per i lavori da fare."],
    basso: ["Troppo buio, camere piccole.", "Non convince la zona, troppo traffico.", "Condominio rumoroso, non interessa.", "Spese condominiali troppo alte."],
  };

  function pianificaVisita(c: Contatto, i: Immobile, delta: number, forzaOra?: number) {
    const g = giorno(delta);
    const dow = new Date(g + "T12:00").getDay();
    if (dow === 0) return null;
    const ore = dow === 6 ? [9, 9.5, 10, 10.5, 11, 11.5] : [9, 9.5, 10, 11, 11.5, 12, 14.5, 15, 16, 16.5, 17, 17.5, 18, 18.5];
    for (let tentativo = 0; tentativo < 6; tentativo++) {
      const h = forzaOra ?? scegli(ore);
      const slot = `${c.agenteId}${g}${h}`;
      if (occupato.has(slot) && tentativo < 5) continue;
      occupato.add(slot);
      const hh = String(Math.floor(h)).padStart(2, "0");
      const mm = h % 1 ? "30" : "00";
      const v: Visita = {
        id: id("v"), immobileId: i.id, contattoId: c.id, agenteId: i.agenteId, inizio: `${g}T${hh}:${mm}`, durata: scegli([30, 45, 45, 60]),
        stato: delta < 0 ? (forse(0.08) ? "annullata" : "fatta") : "programmata",
      };
      if (v.stato === "fatta") {
        const interesse: Interesse = scegli(["alto", "medio", "medio", "basso"] as Interesse[]);
        v.feedback = { interesse, testo: scegli(FEEDBACK[interesse]) };
      }
      visite.push(v);
      return v;
    }
    return null;
  }

  for (const c of acquirenti) {
    const lista = compatibili(c);
    if (!lista.length) continue;
    const quante = c.stato === "nuovo" ? intero(0, 1) : intero(1, 3);
    for (let k = 0; k < quante; k++) pianificaVisita(c, scegli(lista), intero(-80, 13));
  }
  // Oggi: una giornata piena per ogni agente, così la dashboard ha sempre qualcosa da mostrare.
  const oggiDow = new Date(oggiIso + "T12:00").getDay();
  if (oggiDow !== 0) {
    // Ogni agente ha la sua giornata: orari sfalsati, non tutti alla stessa ora.
    const giornate = oggiDow === 6
      ? [[9.5, 11], [10, 11.5], [9, 10.5, 12], [10.5]]
      : [[9.5, 12, 16.5], [9, 11, 15, 17.5], [10, 14.5, 16], [11.5, 15.5, 18]];
    for (const [n, a] of AGENTI.entries()) {
      const orari = giornate[n];
      const suoi = acquirenti.filter((c) => c.agenteId === a.id && compatibili(c).some((i) => i.agenteId === a.id));
      const visti = new Set<string>();
      orari.forEach((h, k) => {
        const c = suoi[(k * 3) % Math.max(1, suoi.length)];
        if (!c) return;
        const lista = compatibili(c).filter((x) => x.agenteId === a.id);
        const i = lista.find((x) => !visti.has(x.id)) ?? lista[0];
        visti.add(i.id);
        const v = pianificaVisita({ ...c, agenteId: a.id }, i, 0, h);
        if (v) v.stato = "programmata";
      });
    }
  }

  // ---------------- Trattative ----------------
  const trattative: Trattativa[] = [];
  const incassi: Incasso[] = [];
  const pct = 3 + 2; // provvigione standard: 3% acquirente + 2% venditore

  const distribuzione: [Fase, number][] = [
    ["primoContatto", 6], ["visitaFatta", 7], ["proposta", 5], ["controproposta", 3], ["accettata", 3], ["rogito", 3], ["persa", 3],
  ];
  const giaInTrattativa = new Set<string>();
  const coppie = visite
    .filter((v) => v.stato === "fatta" || v.stato === "programmata")
    .map((v) => ({ c: contatti.find((c) => c.id === v.contattoId)!, i: immobili.find((i) => i.id === v.immobileId)!, v }))
    .filter((x) => x.i.contratto === "vendita" || x.c.tipo === "inquilino");
  let indice = 0;
  for (const [fase, quante] of distribuzione) {
    for (let k = 0; k < quante; k++) {
      let coppia;
      do coppia = coppie[(indice = (indice + 7) % coppie.length)];
      while (giaInTrattativa.has(coppia.i.id + coppia.c.id) || (fase !== "primoContatto" && coppia.v.stato !== "fatta" && coppie.some((x) => x.v.stato === "fatta" && !giaInTrattativa.has(x.i.id + x.c.id))));
      giaInTrattativa.add(coppia.i.id + coppia.c.id);
      const { c, i } = coppia;
      const sconto = fase === "primoContatto" || fase === "visitaFatta" ? 1 : tra(0.92, 0.98);
      const valore = i.contratto === "affitto" ? i.prezzo : arrotonda(i.prezzo * sconto, 1000);
      const creata = giorno(-intero(8, 75));
      const inFase = fase === "rogito" || fase === "persa" ? giorno(-intero(2, 40)) : (() => {
        // Quasi tutte si muovono: 1-12 giorni in colonna. Una su cinque è ferma davvero.
        const fermi = k % 5 === 4 ? intero(16, 38) : intero(1, 12);
        const g = giorno(-fermi);
        return g < creata ? creata : g;
      })();
      const t: Trattativa = {
        id: id("t"), immobileId: i.id, contattoId: c.id, agenteId: i.agenteId, fase, valore,
        inFaseDal: `${inFase}T${String(intero(9, 18)).padStart(2, "0")}:00`, creataIl: `${creata}T10:00`,
      };
      if (fase === "persa") {
        t.chiusaIl = t.inFaseDal;
        t.motivoPersa = scegli(["Prezzo troppo alto", "Mutuo non concesso", "Ha comprato con un'altra agenzia"] as MotivoPersa[]);
      }
      if (fase === "rogito") {
        t.chiusaIl = t.inFaseDal;
        i.stato = "venduto";
        incassi.push({ id: id("p"), data: t.inFaseDal.slice(0, 10), agenteId: t.agenteId, importo: arrotonda(valore * pct / 100, 50), descrizione: `Rogito ${i.indirizzo}`, trattativaId: t.id });
      } else if (fase !== "persa" && fase !== "primoContatto" && fase !== "visitaFatta") {
        i.stato = "inTrattativa";
      }
      if (c.stato !== "in pausa") c.stato = fase === "persa" ? "in pausa" : "caldo";
      trattative.push(t);
    }
  }

  // Storico incassi degli ultimi 6 mesi (rogiti già archiviati): serve al grafico per agente.
  const VIE_STORICO = Object.values(VIE).flat();
  for (let mese = 1; mese <= 6; mese++) {
    for (const a of AGENTI) {
      const rogiti = a.id === "elena" ? intero(0, 1) : intero(0, 2) + (a.id === "chiara" ? 1 : 0);
      for (let k = 0; k < rogiti; k++) {
        const prezzo = arrotonda(tra(85000, 240000), 1000);
        incassi.push({ id: id("p"), data: giorno(-mese * 30 + intero(-12, 12)), agenteId: a.id, importo: arrotonda(prezzo * pct / 100, 50), descrizione: `Rogito ${scegli(VIE_STORICO)} ${intero(2, 90)}` });
      }
      if (a.id === "elena") {
        for (let k = 0; k < intero(1, 3); k++) {
          incassi.push({ id: id("p"), data: giorno(-mese * 30 + intero(-12, 12)), agenteId: a.id, importo: arrotonda(tra(480, 720), 10), descrizione: `Locazione ${scegli(VIE_STORICO)} ${intero(2, 90)}` });
        }
      }
    }
  }

  // ---------------- Attività (timeline dei contatti) ----------------
  const attivita: Attivita[] = [];
  const nomeImm = (i: Immobile) => `${i.indirizzo}`;
  for (const v of visite) {
    const i = immobili.find((x) => x.id === v.immobileId)!;
    attivita.push({ id: id("a"), contattoId: v.contattoId, immobileId: v.immobileId, tipo: "visita", data: v.inizio, agenteId: v.agenteId,
      testo: v.stato === "fatta" ? `Visita in ${nomeImm(i)}. ${v.feedback?.testo ?? ""}` : v.stato === "annullata" ? `Visita in ${nomeImm(i)} annullata dal cliente.` : `Visita fissata in ${nomeImm(i)}.` });
    if (v.stato !== "annullata") {
      attivita.push({ id: id("a"), contattoId: v.contattoId, immobileId: v.immobileId, tipo: "whatsapp", data: piuMinuti(v.inizio, -60 * 24 - 120), agenteId: v.agenteId, testo: `Promemoria visita inviato su WhatsApp.` });
    }
  }
  for (const t of trattative) {
    const i = immobili.find((x) => x.id === t.immobileId)!;
    if (["proposta", "controproposta", "accettata", "rogito"].includes(t.fase)) {
      attivita.push({ id: id("a"), contattoId: t.contattoId, immobileId: i.id, tipo: "proposta", data: t.inFaseDal, agenteId: t.agenteId, testo: `Proposta d'acquisto di ${t.valore.toLocaleString("it-IT")} € per ${nomeImm(i)}.` });
    }
  }
  const TESTI: Record<"chiamata" | "email" | "nota", string[]> = {
    chiamata: ["Prima telefonata: spiegato come lavoriamo.", "Richiamato, conferma i criteri di ricerca.", "Chiamata senza risposta, lasciato messaggio.", "Sentito per aggiornamento sulla banca."],
    email: ["Inviate schede e planimetrie di tre immobili.", "Mandata la bozza di proposta da rivedere.", "Inviato il riepilogo spese e APE."],
    nota: ["Budget flessibile se c'è il box.", "Preferisce piani alti, niente piano terra.", "Deve vendere prima di comprare.", "Ha già visto immobili con un'altra agenzia."],
  };
  for (const c of contatti) {
    const quante = c.stato === "nuovo" ? 1 : intero(1, 4);
    const inizio = giorniTra(oggiIso, c.creatoIl.slice(0, 10));
    for (let k = 0; k < quante; k++) {
      const tipo = k === 0 ? "chiamata" : scegli(["chiamata", "email", "nota", "chiamata"] as const);
      const delta = Math.min(0, inizio + intero(0, Math.max(0, -inizio)));
      attivita.push({ id: id("a"), contattoId: c.id, tipo, data: `${giorno(delta)}T${String(intero(9, 18)).padStart(2, "0")}:${scegli(["10", "25", "40", "55"])}`, agenteId: c.agenteId, testo: k === 0 && c.stato === "nuovo" ? `Nuovo contatto da ${c.fonte}.` : scegli(TESTI[tipo]) });
    }
  }

  return {
    versione: VERSIONE_DATI,
    generatoIl: oggiIso,
    agenti: AGENTI,
    immobili,
    contatti,
    attivita,
    visite,
    trattative,
    incassi,
    esitiMatch: [],
    filtri: [
      { id: "f1", nome: "Acquirenti caldi sopra 150k", tipo: "acquirente", agente: "tutti", fonte: "tutte", stato: "caldo", budgetMin: 150000, budgetMax: 0 },
      { id: "f2", nome: "Lead dai portali", tipo: "tutti", agente: "tutti", fonte: "Idealista", stato: "nuovo", budgetMin: 0, budgetMax: 0 },
    ],
    impostazioni: {
      provvigioneAcquirente: 3,
      provvigioneVenditore: 2,
      iva: 22,
      mensilitaAffitto: 1,
      fontiAttive: ["Sito", "Idealista", "Immobiliare.it", "Cartello", "Passaparola", "Social"],
      giorniFermaColonna: 14,
    },
    bozza: null,
  };
}
