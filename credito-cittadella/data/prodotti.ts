/**
 * Catalogo dei prodotti di Credito Cittadella.
 * Banca inventata: nomi, tassi, canoni e vantaggi sono dimostrativi.
 * Esempi a scopo illustrativo, non costituiscono offerta.
 */

/* ================= CONTI ================= */

export type IdConto = "under-35" | "cittadella" | "pensione" | "bottega";

export type Conto = {
  id: IdConto;
  nome: string;
  perChi: string;
  canone: number; // € al mese
  canoneNota: string;
  riga: string;
  voci: { cosa: string; costo: string }[];
  href: string;
};

export const CONTI: Conto[] = [
  {
    id: "under-35",
    nome: "Conto Under 35",
    perChi: "Dai 18 ai 35 anni",
    canone: 0,
    canoneNota: "0 € fino al giorno prima dei 36 anni",
    riga: "Tutto incluso, niente canone. Pensato per il primo stipendio e la prima casa.",
    voci: [
      { cosa: "Canone mensile", costo: "0 €" },
      { cosa: "Carta di debito", costo: "Inclusa" },
      { cosa: "Bonifici, anche istantanei", costo: "Gratis" },
      { cosa: "Prelievi in tutta l'area euro", costo: "Gratis" },
      { cosa: "Carta di credito Bastione", costo: "Gratis il 1° anno" },
    ],
    href: "/conti/under-35",
  },
  {
    id: "cittadella",
    nome: "Conto Cittadella",
    perChi: "Per chi lavora e per le famiglie",
    canone: 6,
    canoneNota: "0 € se ci fai arrivare lo stipendio",
    riga: "Il conto di tutti i giorni, con una persona in filiale che conosce il tuo nome.",
    voci: [
      { cosa: "Canone mensile", costo: "6 € (0 € con stipendio)" },
      { cosa: "Carta di debito", costo: "Inclusa" },
      { cosa: "Bonifici online", costo: "Gratis" },
      { cosa: "Bonifici istantanei", costo: "0,50 €" },
      { cosa: "Prelievi in tutta l'area euro", costo: "Gratis" },
    ],
    href: "/prenota?motivo=conto",
  },
  {
    id: "pensione",
    nome: "Conto Pensione",
    perChi: "Per chi riceve la pensione",
    canone: 0,
    canoneNota: "0 € con la pensione accreditata qui",
    riga: "Estratto conto di carta a casa, gratis. E allo sportello passi prima su appuntamento.",
    voci: [
      { cosa: "Canone mensile", costo: "0 € con pensione" },
      { cosa: "Estratto conto di carta", costo: "Gratis" },
      { cosa: "Operazioni allo sportello", costo: "Gratis" },
      { cosa: "Pagamento bollette (domiciliate)", costo: "Gratis" },
      { cosa: "Carta di debito", costo: "Inclusa" },
    ],
    href: "/prenota?motivo=conto",
  },
  {
    id: "bottega",
    nome: "Conto Bottega",
    perChi: "Negozi, artigiani, partite IVA",
    canone: 12,
    canoneNota: "6 € al mese il primo anno",
    riga: "POS incluso, incassi accreditati il giorno dopo, un consulente imprese dedicato.",
    voci: [
      { cosa: "Canone mensile", costo: "12 € (6 € il 1° anno)" },
      { cosa: "POS da banco", costo: "Incluso" },
      { cosa: "Commissione sui pagamenti con carta", costo: "0,95%" },
      { cosa: "F24 e bonifici online", costo: "Gratis" },
      { cosa: "Anticipo fatture", costo: "Su richiesta" },
    ],
    href: "/prenota?motivo=impresa",
  },
];

/** Tutti i vantaggi del Conto Under 35, raggruppati. */
export const UNDER35 = {
  etaMax: 35,
  incluso: [
    { titolo: "Canone a 0 €", testo: "Non paghi niente per tenere il conto aperto, fino al giorno prima del tuo 36° compleanno." },
    { titolo: "Carta di debito inclusa", testo: "Paghi nei negozi, online e con il telefono. Nessun costo di emissione né di rinnovo." },
    { titolo: "Bonifici gratis, anche istantanei", testo: "Arrivano in 10 secondi, anche di sera e nei festivi. Senza commissioni." },
    { titolo: "Prelievi gratis", testo: "Da qualsiasi bancomat in Italia e nei paesi dell'euro, di qualsiasi banca." },
    { titolo: "F24 e bollettini", testo: "Paghi tasse e bollettini dall'app, senza costi." },
    { titolo: "App e area clienti", testo: "Saldo, movimenti, blocco carta e limiti di spesa sempre a portata di mano." },
  ],
  agevolazioni: [
    {
      titolo: "Mutuo Primo Passo",
      cifra: "−0,30%",
      testo: "Sotto i 36 anni e per la prima casa il tasso del mutuo scende di 0,30 punti, e l'istruttoria è gratis.",
      href: "/mutuo?giovane=1",
      azione: "Calcola il mutuo con lo sconto",
    },
    {
      titolo: "Prestito Studio",
      cifra: "TAN 2,90%",
      testo: "Fino a 25.000 € per università, master o corsi. Restituisci a rate fino a 10 anni.",
      href: "/prestiti?finalita=studio",
      azione: "Calcola la rata dello studio",
    },
    {
      titolo: "Carta di credito Bastione",
      cifra: "0 € il 1° anno",
      testo: "Paghi a fine mese, senza interessi se saldi tutto. Dal secondo anno 30 €, o 0 € se spendi almeno 3.000 €.",
      href: "/carte#bastione",
      azione: "Vedi la carta",
    },
    {
      titolo: "Salvadanaio automatico",
      cifra: "+2,00%",
      testo: "Arrotonda ogni spesa all'euro e mette da parte la differenza, con un interesse lordo del 2% il primo anno.",
      href: "/risparmio",
      azione: "Vedi il risparmio",
    },
    {
      titolo: "Primo stipendio",
      cifra: "1 ora",
      testo: "Un'ora con un consulente per capire busta paga, tasse e come iniziare a mettere da parte. Gratis.",
      href: "/prenota?motivo=conto",
      azione: "Prenota l'ora",
    },
    {
      titolo: "Affitto e cauzione",
      cifra: "TAN 0%",
      testo: "Fino a 3.000 € per la cauzione della prima casa in affitto, in 12 rate senza interessi. Paghi solo l'imposta di bollo.",
      href: "/prestiti?finalita=cauzione",
      azione: "Calcola le rate",
    },
  ],
  domande: [
    { d: "Cosa succede quando compio 36 anni?", r: "Il conto diventa un Conto Cittadella. Ti avvisiamo due mesi prima, per lettera e nell'app: se ci fai arrivare lo stipendio resta a 0 €." },
    { d: "Posso aprirlo se sono studente e non lavoro?", r: "Sì. Serve solo un documento d'identità valido, il codice fiscale e un numero di telefono." },
    { d: "Posso aprirlo online?", r: "In questo sito dimostrativo no: prenoti un appuntamento e lo apri in filiale in mezz'ora, con un consulente." },
    { d: "Ci sono costi nascosti?", r: "No. Paghi solo l'imposta di bollo di 34,20 € l'anno, che è una tassa dello Stato e che la banca versa per te: con una giacenza media sotto i 5.000 € non la paghi." },
  ],
};

/** Confronto "quanto risparmi": costi di un conto tradizionale di esempio (inventati). */
export const CONFRONTO_CONTO = {
  canoneMese: 7,
  bonificoIstantaneo: 1,
  prelievoAltreBanche: 2,
  cartaAnno: 15,
};

/* ================= CARTE ================= */

export type IdCarta = "debito" | "rivellino" | "bastione" | "platinum";

export type ProdottoCarta = {
  id: IdCarta;
  nome: string;
  tipo: "Debito" | "Prepagata" | "Credito";
  bisogno: string; // la frase "ti serve se..."
  canone: string;
  plafond: string;
  quando: string; // quando paghi
  vantaggi: string[];
  colore: "notte" | "ottone" | "grafite" | "platino";
};

export const CARTE: ProdottoCarta[] = [
  {
    id: "debito",
    nome: "Carta di debito Cittadella",
    tipo: "Debito",
    bisogno: "Vuoi pagare e prelevare con i soldi che hai sul conto.",
    canone: "Inclusa nel conto",
    plafond: "Fino a 5.000 € al mese",
    quando: "Subito, dal conto",
    vantaggi: ["Pagamenti con il telefono", "Prelievi gratis in area euro", "Limiti che cambi dall'app"],
    colore: "notte",
  },
  {
    id: "rivellino",
    nome: "Carta Rivellino",
    tipo: "Prepagata",
    bisogno: "Vuoi una carta per gli acquisti online o per un figlio dai 12 anni.",
    canone: "1 € al mese (0 € con Conto Under 35)",
    plafond: "Quanto ci ricarichi, fino a 10.000 €",
    quando: "Subito, dalla ricarica",
    vantaggi: ["Ha un IBAN: riceve bonifici", "Ricarica gratis dall'app", "I genitori vedono le spese"],
    colore: "ottone",
  },
  {
    id: "bastione",
    nome: "Carta di credito Bastione",
    tipo: "Credito",
    bisogno: "Vuoi pagare a fine mese o noleggiare un'auto in vacanza.",
    canone: "30 € l'anno (0 € il 1° anno)",
    plafond: "Da 1.500 € a 5.000 € al mese",
    quando: "Il 15 del mese dopo, in un'unica volta",
    vantaggi: ["Senza interessi se paghi tutto il 15", "Spese grandi a rate, se vuoi", "Assicurazione acquisti 90 giorni"],
    colore: "grafite",
  },
  {
    id: "platinum",
    nome: "Cittadella Platinum",
    tipo: "Credito",
    bisogno: "Viaggi spesso, spendi molto con la carta e vuoi più tutele.",
    canone: "180 € l'anno (0 € se spendi 20.000 €)",
    plafond: "Fino a 15.000 € al mese",
    quando: "Il 15 del mese dopo, in un'unica volta",
    vantaggi: ["Assicurazione viaggio e annullamento", "Nessuna commissione sulle valute", "Sale d'attesa in aeroporto"],
    colore: "platino",
  },
];

/** "Cosa ti serve?": il filtro della pagina carte. */
export const BISOGNI_CARTA: { id: string; domanda: string; carte: IdCarta[] }[] = [
  { id: "tutto", domanda: "Fammi vedere tutte", carte: ["debito", "rivellino", "bastione", "platinum"] },
  { id: "subito", domanda: "Pagare con i soldi del conto", carte: ["debito"] },
  { id: "fine-mese", domanda: "Pagare a fine mese", carte: ["bastione", "platinum"] },
  { id: "viaggi", domanda: "Viaggiare all'estero", carte: ["platinum", "bastione"] },
  { id: "figli", domanda: "Una carta per mio figlio", carte: ["rivellino"] },
  { id: "online", domanda: "Solo acquisti online", carte: ["rivellino", "debito"] },
];

/** Tabella di confronto delle carte: righe e valori per id. */
export const CONFRONTO_CARTE: { voce: string; valori: Record<IdCarta, string> }[] = [
  { voce: "Canone", valori: { debito: "0 €", rivellino: "1 € al mese", bastione: "30 € l'anno", platinum: "180 € l'anno" } },
  { voce: "Quando paghi", valori: { debito: "Subito", rivellino: "Subito", bastione: "Il 15 del mese dopo", platinum: "Il 15 del mese dopo" } },
  { voce: "Spesa massima al mese", valori: { debito: "5.000 €", rivellino: "Il saldo caricato", bastione: "5.000 €", platinum: "15.000 €" } },
  { voce: "Commissione in valuta estera", valori: { debito: "1,50%", rivellino: "1,50%", bastione: "1,50%", platinum: "0%" } },
  { voce: "Assicurazione viaggio", valori: { debito: "No", rivellino: "No", bastione: "No", platinum: "Sì, tutta la famiglia" } },
  { voce: "Protezione acquisti", valori: { debito: "No", rivellino: "No", bastione: "90 giorni", platinum: "180 giorni" } },
  { voce: "Dall'età di", valori: { debito: "18 anni", rivellino: "12 anni", bastione: "18 anni", platinum: "18 anni" } },
];

/** Tutto quello che c'è nella Platinum. Inventato, come la banca. */
export const PLATINUM = {
  canoneAnno: 180,
  sogliaCanoneZero: 20_000,
  plafondMax: 15_000,
  commissioneValutaAltre: 1.5, // % che pagheresti con le altre carte
  valoreAssicurazioneViaggio: 45, // € che costerebbe una polizza per viaggio
  valoreSala: 30, // € a ingresso
  vantaggi: [
    { gruppo: "In viaggio", voci: [
      { titolo: "Assicurazione viaggio per tutta la famiglia", testo: "Spese mediche all'estero fino a 1.000.000 €, bagaglio smarrito, ritardo del volo oltre 4 ore. Vale se paghi il viaggio con la carta." },
      { titolo: "Annullamento del viaggio", testo: "Rimborso fino a 5.000 € a persona se devi rinunciare per malattia o un imprevisto in famiglia." },
      { titolo: "Sale d'attesa in aeroporto", testo: "Sei ingressi l'anno gratis nelle sale partner di oltre 900 aeroporti, per te e un accompagnatore." },
      { titolo: "Nessuna commissione sulle valute", testo: "Paghi in dollari, sterline o franchi al cambio del giorno, senza l'1,50% che chiedono le altre carte." },
    ] },
    { gruppo: "Negli acquisti", voci: [
      { titolo: "Protezione acquisti 180 giorni", testo: "Se quello che hai comprato si rompe o viene rubato entro 6 mesi, ti rimborsiamo fino a 3.000 €." },
      { titolo: "Garanzia estesa", testo: "Un anno in più di garanzia su elettrodomestici ed elettronica pagati con la carta." },
      { titolo: "Rate senza scuse", testo: "Una spesa sopra i 500 €? Dall'app la dividi in 3, 6 o 12 rate. Con 3 rate senza interessi." },
    ] },
    { gruppo: "Quando serve aiuto", voci: [
      { titolo: "Assistenza 24 ore su 24", testo: "Una persona al telefono, in italiano, in qualsiasi momento e da qualsiasi paese." },
      { titolo: "Carta sostitutiva in 48 ore", testo: "Persa all'estero? Te ne mandiamo una nuova in albergo, ovunque tu sia." },
      { titolo: "Servizio prenotazioni", testo: "Ristoranti, teatri, auto con autista: chiedi e ci pensiamo noi." },
    ] },
  ],
  requisiti: [
    "Un conto Credito Cittadella (va bene anche il Conto Under 35)",
    "Un reddito che ti permetta di sostenere il plafond: lo valuta con te il consulente",
    "Documento d'identità e ultima dichiarazione dei redditi o due buste paga",
  ],
};

/* ================= PRESTITI ================= */

export type IdFinalita = "auto" | "casa-green" | "liquidita" | "studio" | "consolidamento" | "cauzione";

export type Finalita = {
  id: IdFinalita;
  nome: string;
  riga: string;
  tan: number;
  istruttoria: number; // €
  min: number;
  max: number;
  mesiMin: number;
  mesiMax: number;
  nota?: string;
};

export const FINALITA: Finalita[] = [
  { id: "liquidita", nome: "Spese personali", riga: "Un matrimonio, un trasloco, un imprevisto.", tan: 7.9, istruttoria: 150, min: 1_000, max: 60_000, mesiMin: 12, mesiMax: 120 },
  { id: "auto", nome: "Auto o moto", riga: "Nuova o usata, anche da un privato.", tan: 6.49, istruttoria: 100, min: 3_000, max: 60_000, mesiMin: 12, mesiMax: 96 },
  { id: "casa-green", nome: "Casa più efficiente", riga: "Cappotto, infissi, pannelli solari, caldaia.", tan: 4.9, istruttoria: 0, min: 5_000, max: 60_000, mesiMin: 24, mesiMax: 120, nota: "Tasso agevolato per i lavori che migliorano la classe energetica." },
  { id: "studio", nome: "Studio", riga: "Università, master, corsi. Fino a 35 anni.", tan: 2.9, istruttoria: 0, min: 1_000, max: 25_000, mesiMin: 12, mesiMax: 120, nota: "Agevolazione Under 35: istruttoria gratis." },
  { id: "consolidamento", nome: "Riunire altri prestiti", riga: "Una sola rata al posto di tante.", tan: 7.4, istruttoria: 150, min: 3_000, max: 60_000, mesiMin: 24, mesiMax: 120 },
  { id: "cauzione", nome: "Cauzione dell'affitto", riga: "La prima casa in affitto, fino a 35 anni.", tan: 0, istruttoria: 0, min: 500, max: 3_000, mesiMin: 12, mesiMax: 12, nota: "Agevolazione Under 35: 12 rate senza interessi." },
];

export const COSTI_PRESTITO = {
  bollo: 16, // imposta di bollo sul contratto
  incassoRata: 1.5, // € al mese con addebito su conto di altra banca
  incassoRataCliente: 0, // con un conto Credito Cittadella
};

/* ================= RISPARMIO ================= */

export type IdVincolo = "libero" | "6" | "12" | "24" | "36";

export const VINCOLI: { id: IdVincolo; nome: string; mesi: number; tasso: number; riga: string }[] = [
  { id: "libero", nome: "Libero", mesi: 12, tasso: 1.5, riga: "Ritiri quando vuoi, senza penali." },
  { id: "6", nome: "6 mesi", mesi: 6, tasso: 2.25, riga: "Un vincolo breve, per i soldi della prossima estate." },
  { id: "12", nome: "12 mesi", mesi: 12, tasso: 2.75, riga: "Il più scelto." },
  { id: "24", nome: "24 mesi", mesi: 24, tasso: 3.0, riga: "Tasso fermo per due anni." },
  { id: "36", nome: "36 mesi", mesi: 36, tasso: 3.1, riga: "Il tasso più alto, per i soldi che non tocchi." },
];

export const DEPOSITO = {
  min: 1_000,
  max: 500_000,
  ritenuta: 26, // % sugli interessi
  bolloAnnuo: 0.2, // % sul capitale, all'anno
};

/* ================= AGEVOLAZIONI ================= */

export type IdPerChi = "giovani" | "famiglie" | "over65" | "casa" | "imprese";

export const PER_CHI: { id: IdPerChi; nome: string }[] = [
  { id: "giovani", nome: "Ho meno di 36 anni" },
  { id: "famiglie", nome: "Ho una famiglia" },
  { id: "over65", nome: "Sono in pensione" },
  { id: "casa", nome: "Sto sistemando casa" },
  { id: "imprese", nome: "Ho un'attività" },
];

export const AGEVOLAZIONI: { id: string; per: IdPerChi[]; titolo: string; cifra: string; testo: string; href: string; azione: string }[] = [
  { id: "conto-u35", per: ["giovani"], titolo: "Conto Under 35", cifra: "0 €", testo: "Canone a zero, carta inclusa, bonifici e prelievi gratis.", href: "/conti/under-35", azione: "Tutti i vantaggi" },
  { id: "mutuo-u36", per: ["giovani", "casa"], titolo: "Mutuo Primo Passo", cifra: "−0,30%", testo: "Sconto sul tasso e istruttoria gratis per la prima casa sotto i 36 anni.", href: "/mutuo?giovane=1", azione: "Calcola la rata" },
  { id: "studio", per: ["giovani", "famiglie"], titolo: "Prestito Studio", cifra: "2,90%", testo: "Università e master a rate fino a 10 anni, senza spese di istruttoria.", href: "/prestiti?finalita=studio", azione: "Calcola la rata" },
  { id: "cauzione", per: ["giovani"], titolo: "Cauzione dell'affitto", cifra: "0%", testo: "Fino a 3.000 € in 12 rate senza interessi per la prima casa in affitto.", href: "/prestiti?finalita=cauzione", azione: "Calcola le rate" },
  { id: "nuovo-arrivo", per: ["famiglie"], titolo: "Nuovo arrivo", cifra: "12 mesi", testo: "Nasce o arriva in adozione un bambino? Puoi sospendere la rata del mutuo per un anno, senza costi.", href: "/prenota?motivo=mutuo", azione: "Parlane con noi" },
  { id: "rivellino-figli", per: ["famiglie", "giovani"], titolo: "Carta Rivellino per i figli", cifra: "0 €", testo: "Prepagata con IBAN dai 12 anni, gratis se uno dei genitori ha il Conto Under 35 o il Conto Cittadella.", href: "/carte#rivellino", azione: "Vedi la carta" },
  { id: "pensione", per: ["over65"], titolo: "Conto Pensione", cifra: "0 €", testo: "Canone a zero con la pensione accreditata, estratto conto di carta gratis.", href: "/conti#pensione", azione: "Vedi il conto" },
  { id: "sportello-prioritario", per: ["over65"], titolo: "Sportello senza fila in piedi", cifra: "Ogni giorno", testo: "Prendi il numero dal telefono, anche da casa: ti avvisiamo quando mancano due persone e arrivi giusto in tempo.", href: "/ticket", azione: "Prendi il numero" },
  { id: "deposito-senior", per: ["over65"], titolo: "Deposito Torrione +0,25%", cifra: "+0,25%", testo: "Dai 65 anni il deposito vincolato a 12 mesi o più rende 0,25 punti in più.", href: "/risparmio?senior=1", azione: "Calcola gli interessi" },
  { id: "green", per: ["casa", "famiglie"], titolo: "Prestito Casa più efficiente", cifra: "4,90%", testo: "Per cappotto, infissi, pannelli e caldaia: tasso agevolato e istruttoria gratis.", href: "/prestiti?finalita=casa-green", azione: "Calcola la rata" },
  { id: "mutuo-green", per: ["casa"], titolo: "Mutuo per case in classe A o B", cifra: "−0,15%", testo: "Se la casa che compri è in classe energetica A o B, il tasso scende ancora.", href: "/mutuo", azione: "Calcola la rata" },
  { id: "bottega-avvio", per: ["imprese", "giovani"], titolo: "Conto Bottega, primo anno", cifra: "6 €", testo: "Canone a metà per il primo anno. Per chi apre un'attività sotto i 36 anni, a metà per tre anni.", href: "/conti#bottega", azione: "Vedi il conto" },
  { id: "pos", per: ["imprese"], titolo: "POS incluso", cifra: "0,95%", testo: "Il POS da banco è compreso nel canone. Paghi solo la commissione sugli incassi.", href: "/prenota?motivo=impresa", azione: "Parlane con noi" },
];

/* ================= CATALOGO PER MENU E HOME ================= */

export const CATALOGO: { gruppo: string; voci: { href: string; nome: string; riga: string }[] }[] = [
  {
    gruppo: "Conti",
    voci: [
      { href: "/conti/under-35", nome: "Conto Under 35", riga: "0 € fino a 35 anni" },
      { href: "/conti", nome: "Tutti i conti", riga: "Confronta canoni e costi" },
    ],
  },
  {
    gruppo: "Carte",
    voci: [
      { href: "/carte/platinum", nome: "Cittadella Platinum", riga: "Viaggi, tutele, niente commissioni" },
      { href: "/carte", nome: "Tutte le carte", riga: "Debito, prepagata, credito" },
    ],
  },
  {
    gruppo: "Finanziamenti",
    voci: [
      { href: "/prestiti", nome: "Prestiti", riga: "Calcola la rata o quanto puoi chiedere" },
      { href: "/mutuo", nome: "Mutuo casa", riga: "Rata, interessi e TAEG" },
    ],
  },
  {
    gruppo: "Risparmio",
    voci: [
      { href: "/risparmio", nome: "Deposito Torrione", riga: "Fino al 3,10% lordo" },
      { href: "/agevolazioni", nome: "Agevolazioni", riga: "Giovani, famiglie, pensionati, imprese" },
    ],
  },
];

/* ================= PAROLE ================= */

export const GLOSSARIO_PRODOTTI: { termine: string; spiegazione: string }[] = [
  { termine: "Plafond", spiegazione: "Quanto puoi spendere al massimo con la carta di credito in un mese. Lo decide la banca con te." },
  { termine: "Ritenuta", spiegazione: "La tassa del 26% sugli interessi che guadagni. La banca la trattiene e la versa allo Stato per te." },
  { termine: "Imposta di bollo", spiegazione: "Una tassa dello Stato su conti, depositi e contratti. Sul deposito è lo 0,20% l'anno del capitale." },
  { termine: "Vincolo", spiegazione: "Il tempo per cui ti impegni a non ritirare i soldi. Più è lungo, più alto è il tasso." },
  { termine: "Istruttoria", spiegazione: "La spesa per esaminare la richiesta di prestito. In alcune agevolazioni è gratis." },
  { termine: "Canone", spiegazione: "Quanto paghi ogni mese o ogni anno per tenere aperto un conto o una carta." },
];
