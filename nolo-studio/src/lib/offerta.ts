/**
 * TUTTA l'offerta di Nolo Studio in un solo file: prezzi, pacchetti, servizi, domande, testi.
 * Per cambiare un prezzo basta cambiarlo qui: si aggiorna ovunque (schede, modulo, FAQ, dati per Google).
 * Prezzi finali: ricevuta per prestazione occasionale, fuori campo IVA. Mai scrivere "+ IVA".
 */

export const ANTICIPO = 50; // € per partire, uguale per tutti i pacchetti
export const RATE = 12; // numero di rate mensili
export const GIORNI_CONSEGNA = 7;

export type IdPacchetto = "lancio" | "crescita" | "fuori-scala";

export type Pacchetto = {
  id: IdPacchetto;
  nome: string;
  subito: number; // prezzo pagando tutto subito
  rata: number; // € al mese per RATE mesi, dopo l'anticipo
  perChi: string;
  base?: string; // "Tutto di ..., più:"
  voci: string[];
  /** Quante voci mostrare prima di "Vedi tutti" (solo Fuori Scala). */
  visibili?: number;
  etichetta?: string;
};

export const PACCHETTI: Pacchetto[] = [
  {
    id: "lancio",
    nome: "Lancio",
    subito: 300,
    rata: 27,
    perChi: "Per chi deve esserci online, bene e subito.",
    voci: [
      "Sito su misura fino a 5 pagine",
      "Design originale, niente template",
      "Perfetto su telefono, tablet e computer",
      "Testi scritti per vendere",
      "Modulo contatti e pulsante WhatsApp",
      "Mappa e orari",
      "SEO di base per farti trovare su Google",
      "Sito veloce e sicuro (HTTPS)",
      "Privacy e cookie a norma",
      `Online in ${GIORNI_CONSEGNA} giorni`,
    ],
  },
  {
    id: "crescita",
    nome: "Crescita",
    subito: 500,
    rata: 45,
    etichetta: "La scelta furba",
    perChi: "Il sito che lavora per te: raccoglie contatti, ti avvisa e cresce con la tua attività.",
    base: "Tutto di Lancio, più:",
    voci: [
      "Email automatiche (conferme ai clienti, avvisi a te, newsletter)",
      "Pannello di gestione: cambi testi, foto e prezzi da solo",
      "Area riservata con accesso per i tuoi clienti",
      "Struttura scalabile con database: cresce con te senza rifare il sito",
      "Social collegati (feed Instagram, condivisioni, anteprime curate)",
      "Prenotazioni e appuntamenti online",
      "Blog o news per farti trovare su Google",
      "Statistiche di visite e contatti in una pagina",
      "Pixel Meta e Google Analytics con il tracciamento dei contatti",
      "Una landing page per le tue campagne pubblicitarie",
    ],
  },
  {
    id: "fuori-scala",
    nome: "Fuori Scala",
    subito: 700,
    rata: 65,
    perChi: "Per chi vuole un'azienda digitale, non un sito.",
    base: "Tutto di Crescita, più 20 extra:",
    visibili: 8,
    voci: [
      "App installabile sul telefono dei clienti, con la tua icona",
      "Notifiche push ai tuoi clienti",
      "Assistente AI in chat 24 ore su 24 che conosce la tua attività",
      "Pagamenti online con carta e portafogli digitali",
      "Negozio online con catalogo prodotti",
      "Abbonamenti e pagamenti ricorrenti per i tuoi clienti",
      "Tessera fedeltà digitale a punti",
      "Codici sconto e coupon",
      "CRM: tutti i contatti e i preventivi in un posto",
      "Preventivi automatici online",
      "Richiesta di recensioni Google in automatico",
      "Sito in più lingue",
      "Sequenze email automatiche (benvenuto, promemoria, carrello abbandonato)",
      "Dashboard in tempo reale di visite, contatti e vendite",
      "Test A/B delle pagine per vendere di più",
      "Animazioni 3D e video in pagina per l'effetto wow",
      "SEO avanzata e scheda Google Business ottimizzata",
      "3 landing page per le campagne",
      "Catalogo collegato a Instagram e Facebook",
      "Assistenza prioritaria su WhatsApp e report mensile con consigli",
    ],
  },
];

export const PACCHETTO_CONSIGLIATO: IdPacchetto = "crescita";

export const totaleRate = (p: Pacchetto) => ANTICIPO + p.rata * RATE;
export const risparmio = (p: Pacchetto) => totaleRate(p) - p.subito;
export const pacchetto = (id: string | null | undefined) => PACCHETTI.find((p) => p.id === id);
export const euro = (n: number) => `${n.toLocaleString("it-IT")} €`;

const LANCIO = PACCHETTI[0];
const CRESCITA = PACCHETTI[1];
/** "con 18 € in più al mese di Lancio hai 10 funzioni in più" */
export const SPINTA_CRESCITA = `Con ${euro(CRESCITA.rata - LANCIO.rata)} in più al mese di ${LANCIO.nome} hai ${CRESCITA.voci.length} funzioni in più`;

export const SEMPRE_INCLUSI = {
  titolo: "Sempre inclusi: hosting, dominio, modifiche, assistenza.",
  testo: `Alla fine dei ${RATE} mesi il sito è tuo: ci fai quello che vuoi.`,
};

// ---------- HERO ----------

/** Riga del titolo: w = "larga" usa Archivo largo (125); rosso e corsivo si combinano. */
export type Riga = { t: string; rosso?: string; corsivo?: boolean; larga?: boolean };

/**
 * Titoli per il test A/B. Quale si vede lo decide NEXT_PUBLIC_TITOLO_HERO su Vercel ("a", "b" o "c").
 * "rosso" è la parte della riga da colorare.
 */
export const TITOLI_HERO: Record<"a" | "b" | "c", Riga[]> = {
  a: [
    { t: "Il tuo sito," },
    { t: "a rate", rosso: "a rate", corsivo: true },
    { t: "come uno", larga: true },
    { t: "smartphone.", rosso: "smartphone", larga: true },
  ],
  b: [
    { t: "Un sito" },
    { t: "che vende.", rosso: "vende", corsivo: true },
    { t: `${LANCIO.rata} €`, rosso: `${LANCIO.rata} €`, larga: true },
    { t: "al mese.", larga: true },
  ],
  c: [
    { t: "Il tuo sito" },
    { t: "online in", larga: true },
    { t: `${GIORNI_CONSEGNA} giorni.`, rosso: `${GIORNI_CONSEGNA} giorni`, corsivo: true },
    { t: "Il resto a rate.", larga: true },
  ],
};

export const HERO = {
  occhiello: "Studio",
  servizi: ["Siti web", "Landing page", "App"],
  /** **parole** in rosso, __parole__ in grassetto bianco. */
  sottotitolo: `Sito, landing page o app su misura, **online in ${GIORNI_CONSEGNA} giorni**. Parti con **${ANTICIPO} €**, poi da ${LANCIO.rata} € al mese per ${RATE} mesi. Hosting, dominio, modifiche e assistenza sono dentro. Alla fine **il sito è tuo**.`,
  numeri: [
    { valore: ANTICIPO, prima: "", dopo: " €", etichetta: "Per partire" },
    { valore: LANCIO.rata, prima: "", dopo: " €/mese", etichetta: "Tutto incluso" },
    { valore: RATE, prima: "", dopo: " mesi", etichetta: "Poi il sito è tuo" },
  ],
  paragrafo:
    "Una mini agenzia di marketing che fa solo una cosa: **siti, landing e app che portano clienti**. Design, testi, tecnica e assistenza sotto un'unica regia. __Al costo di un abbonamento al telefono.__",
  cta: "Prenota il tuo sito",
  ctaSecondaria: "Vedi i 3 pacchetti",
  ctaCalcolatore: "Calcola la tua rata",
  ctaWhatsApp: "Scrivimi su WhatsApp",
  /** Pillole sotto i pulsanti: solo cose già vere. */
  pillole: [`Online in ${GIORNI_CONSEGNA} giorni`, `${ANTICIPO} € per partire`, "Prezzo finale, niente sorprese"],
  /** Telefono disegnato: il cartellino "a rate" che diventa il sito. */
  cartellino: { sopra: "a rate", oggi: `${ANTICIPO} € oggi`, poi: `poi ${LANCIO.rata} €/mese` },
};

/** Scritta che scorre sotto l'hero. */
export const SCRITTA = [
  `Sito pronto in ${GIORNI_CONSEGNA} giorni`,
  "Paghi a rate",
  "Il sito è tuo",
  "Hosting e dominio inclusi",
  "Modifiche incluse",
  `${ANTICIPO} € per partire`,
  "Prezzi finali",
  "Ti rispondo io",
];

// ---------- CALCOLATORE DELLA RATA ----------
// livello = indice in PACCHETTI (0 Lancio, 1 Crescita, 2 Fuori Scala): vince il più alto tra tipo ed extra.
// tipoModulo = come arriva nel modulo di prenotazione (MODULO.tipi).

export const CALCOLATORE = {
  occhiello: "Calcolatore",
  titolo: [{ t: "Quanto pago" }, { t: "al mese?", rosso: "al mese?", corsivo: true }] as Riga[],
  sotto: "Tocca quello che ti serve: la rata si calcola da sola.",
  domandaTipo: "Cosa ti serve?",
  domandaExtra: "Ti serve anche...",
  tipi: [
    { id: "landing", t: "Landing page", d: "Una pagina che porta contatti", livello: 0, tipoModulo: "landing" },
    { id: "vetrina", t: "Sito vetrina", d: "Fino a 5 pagine", livello: 0, tipoModulo: "sito" },
    { id: "prenotazioni", t: "Sito con prenotazioni", d: "Appuntamenti online", livello: 1, tipoModulo: "sito" },
    { id: "ecommerce", t: "E-commerce", d: "Vendi online", livello: 2, tipoModulo: "sito" },
    { id: "app", t: "App", d: "Sul telefono dei clienti", livello: 2, tipoModulo: "app" },
  ],
  extra: [
    // daConfermare: Lancio arriva a 5 pagine; che Crescita copra le pagine in più va confermato con Alex
    { id: "pagine", t: "Più di 5 pagine", livello: 1, daConfermare: true },
    { id: "blog", t: "Blog o news", livello: 1 },
    { id: "prenotazioni", t: "Prenotazioni online", livello: 1 },
    { id: "multilingua", t: "Sito in più lingue", livello: 2 },
    { id: "catalogo", t: "Catalogo prodotti", livello: 2 },
  ],
  oggi: "oggi",
  poi: "poi",
  alMese: "€/mese",
  perMesi: `per ${RATE} mesi`,
  oppure: "oppure",
  unaVolta: "una volta",
  blocca: "Blocca questo prezzo",
  preventivoWhatsApp: "Mandami il preventivo su WhatsApp",
  nota: "Prezzo finale: hosting, dominio, modifiche e assistenza dentro.",
};

/** Messaggio WhatsApp con il riepilogo del calcolatore. */
export function messaggioPreventivo(scelte: string, p: Pacchetto) {
  return `Ciao Alex, ho usato il calcolatore di Nolo Studio. Mi serve: ${scelte}. Mi esce il pacchetto ${p.nome}: ${euro(ANTICIPO)} oggi e poi ${euro(p.rata)}/mese per ${RATE} mesi (oppure ${euro(p.subito)} una volta). Mi mandi il preventivo?`;
}

// ---------- SEZIONI ----------

export const PROBLEMA = {
  occhiello: "Il problema",
  titolo: "Un sito fatto bene costa 2.000-3.000 € subito.",
  sotto: "Tu non vuoi bloccare la cassa. E un sito fai-da-te non vende.",
  punti: [
    { t: "Il sito vecchio", d: "È lì da anni, nessuno lo aggiorna e non porta un contatto." },
    { t: "Le agenzie", d: "Care, lente, e per ogni modifica parte un preventivo." },
    { t: "Il freelance", d: "Parte bene, poi non risponde più. E il sito resta a metà." },
  ],
};

export const PROBLEMA_PLUS = {
  prima: { etichetta: "Il sito che hai adesso", righe: ["Lento", "Sul telefono non si legge", "Nessun pulsante per contattarti"] },
  dopo: { etichetta: "Un sito Nolo", righe: ["Veloce", "Perfetto sul telefono", "Prenota e WhatsApp sempre a portata"] },
  trascina: "Trascina",
  /** Notifiche finte sul telefono: illustrano il problema, non sono dati veri. */
  notifiche: [
    { app: "Sito", t: "Il cliente è andato dal concorrente", quando: "adesso" },
    { app: "Email", t: "Nessuna richiesta questa settimana", quando: "2 min fa" },
    { app: "Statistiche", t: "Il tuo sito è lento sul telefono", quando: "1 ora fa" },
    { app: "Telefono", t: "Chiamata persa: «Ho visto il sito, ma...»", quando: "ieri" },
  ],
  cta: "Voglio smettere di perdere clienti",
};

export const PASSI = [
  { t: "Prenoti", d: "Scegli il pacchetto e lasci i tuoi contatti. Ci vuole un minuto." },
  { t: "Ci sentiamo 15 minuti", d: "Una chiamata per capire la tua attività, i tuoi clienti e cosa deve fare il sito." },
  { t: `In ${GIORNI_CONSEGNA} giorni è online`, d: "Design, testi e tecnica li facciamo noi. Tu guardi e dici la tua." },
  { t: "Paghi a rate", d: `${ANTICIPO} € per partire, poi la rata ogni mese. Intanto lo aggiorniamo noi.` },
];

/** Come funziona: il sito che si costruisce davanti agli occhi, una fase per passo. */
export const CANTIERE = {
  fasi: ["Foglio bianco", "Struttura", "Colori e testi", "Online"],
  calendario: { titolo: `${GIORNI_CONSEGNA} giorni`, giorno: "Giorno", primo: "Chiamata", ultimo: "Online" },
  cta: "Il tuo giorno 1 può essere domani",
};

// ---------- PACCHETTI: extra ----------

export const PACCHETTI_UI = {
  domanda: "Fammi una domanda",
  messaggioDomanda: (p: Pacchetto) =>
    `Ciao Alex, ho una domanda sul pacchetto ${p.nome} (${euro(ANTICIPO)} + ${RATE} × ${euro(p.rata)}, oppure ${euro(p.subito)} subito): `,
  confronta: "Confronta i pacchetti voce per voce",
  risparmiSubito: "Pagando subito risparmi",
};

/** Le 3 obiezioni sotto i prezzi: stesse risposte delle domande frequenti. */
export const OBIEZIONI: { d: string; r: string; daConfermare?: boolean }[] = [
  {
    d: "E se smetto di pagare?",
    r: "Hai 2 giorni di tolleranza dopo la scadenza. Poi il sito va in pausa finché non paghi: appena paghi torna online, senza perdere niente.",
  },
  { d: "Il sito è mio?", r: `Sì. Dopo ${RATE} rate il sito è tuo e ci fai quello che vuoi.` },
  { d: "Posso cambiare pacchetto?", r: "Sì, in qualsiasi momento: paghi solo la differenza.", daConfermare: true },
];

/** Garanzia accanto ai pacchetti. NON si vede sul sito finché daConfermare è true (anteprima con ?bozze=1). */
export const GARANZIA = {
  daConfermare: true,
  titolo: "Garanzia: ti piace o non paghi",
  testo: `Vedi il sito finito prima della prima rata. Se non ti convince, ti restituisco i ${ANTICIPO} € e non paghi niente altro.`,
};

// ---------- COSA È INCLUSO ----------
// Tutto preso da Lancio e da SEMPRE_INCLUSI: c'è in ogni pacchetto.

export const INCLUSI = {
  occhiello: "Cosa è incluso",
  titolo: [{ t: "Tutto dentro." }, { t: "In ogni", larga: true }, { t: "pacchetto.", rosso: "pacchetto", corsivo: true }] as Riga[],
  voci: [
    { icona: "dominio", t: "Dominio", d: "Il tuo indirizzo web" },
    { icona: "hosting", t: "Hosting", d: "Il sito sta online, ci pensiamo noi" },
    { icona: "lucchetto", t: "HTTPS sicuro", d: "Il lucchetto nella barra" },
    { icona: "telefono", t: "Perfetto sul telefono", d: "E su tablet e computer" },
    { icona: "lente", t: "SEO di base", d: "Per farti trovare su Google" },
    { icona: "matita", t: "Modifiche incluse", d: "Scrivi su WhatsApp e le facciamo" },
    { icona: "chat", t: "Assistenza", d: `Per tutti i ${RATE} mesi` },
    { icona: "fulmine", t: "Sito veloce", d: "Si apre subito" },
    { icona: "pennello", t: "Design su misura", d: "Niente template" },
    { icona: "penna", t: "Testi per vendere", d: "Scritti da noi" },
    { icona: "scudo", t: "Privacy e cookie", d: "A norma" },
    { icona: "chiave", t: "Il sito è tuo", d: `Dopo ${RATE} rate` },
  ],
};

export const CONFRONTO = {
  colonne: ["Agenzia classica", "Freelance", "Fai-da-te", "Nolo Studio"],
  // true = spunta, false = croce, stringa = testo
  righe: [
    { voce: "Costo iniziale", valori: ["2.000-3.000 €", "Tutto all'inizio", "Abbonamento + il tuo tempo", euro(ANTICIPO)] },
    { voce: "Tempi", valori: ["Settimane o mesi", "Dipende da lui", "Quanto ci metti tu", `${GIORNI_CONSEGNA} giorni`] },
    { voce: "Modifiche incluse", valori: ["A pagamento", "A pagamento", "Le fai tu", true] },
    { voce: "Assistenza", valori: ["A pacchetti", "Se risponde", false, true] },
    { voce: "Il sito alla fine è tuo", valori: [true, true, false, true] },
    { voce: "Pensato per vendere", valori: ["Non sempre", "Non sempre", false, true] },
  ] as { voce: string; valori: (string | boolean)[] }[],
};

export const CHI = {
  occhiello: "Chi c'è dietro",
  titolo: "Una persona che risponde. Una squadra che lavora.",
  testo: [
    "Sono Alex. Nolo Studio è il mio studio per chi ha bisogno di un sito fatto bene ma non vuole spendere 2.000 € in un colpo.",
    "Dietro c'è Apex Media, l'agenzia con cui seguo marketing, siti e campagne per le attività. Stesso metodo, stessa cura: solo con un modo di pagare più leggero.",
    "Mi scrivi su WhatsApp, rispondo io.",
  ],
  apex: { nome: "Apex Media", url: "https://infoapex.eu" },
  /** Metti qui il percorso della foto (es. "/img/alex.webp") quando c'è. Finché è null si vede il logo. */
  foto: null as string | null,
  whatsapp: "Parla direttamente con me su WhatsApp",
};

export const DOMANDE_UI = {
  cerca: "Cerca: rate, dominio, tempi...",
  nessuna: "Nessuna domanda con questa parola. Scrivimi: ti rispondo io.",
  nonTrovi: "Non trovi la risposta?",
  scrivimi: "Scrivimi su WhatsApp",
};

/** daConfermare: risposta da verificare con Alex prima di darla per certa. */
export const FAQ: { d: string; r: string; daConfermare?: boolean }[] = [
  {
    d: "Cosa succede se salto una rata?",
    r: "Hai 2 giorni di tolleranza dopo la scadenza: se la rata scade il 31 e paghi il 2, nessun problema. Se non paghi entro il secondo giorno, dal giorno dopo il sito va in pausa finché non paghi. Appena paghi torna online, senza perdere niente.",
  },
  { d: "Il sito alla fine è mio?", r: `Sì. Dopo ${RATE} rate il sito è tuo e ci fai quello che vuoi.` },
  {
    d: "Cosa è incluso?",
    r: `Hosting, dominio, modifiche e assistenza per tutti i ${RATE} mesi, in tutti i pacchetti.`,
  },
  {
    d: "Posso pagare tutto subito?",
    r: `Sì: ${PACCHETTI.map((p) => p.subito).join(", ").replace(/, (\d+)$/, " o $1")} € e risparmi rispetto alle rate.`,
  },
  {
    d: "Posso passare a un pacchetto più grande?",
    r: "Sì, in qualsiasi momento: paghi solo la differenza.",
    daConfermare: true, // DA CONFERMARE con Alex: come si calcola la differenza a metà rate
  },
  { d: "Quanto ci vuole?", r: `${GIORNI_CONSEGNA} giorni dalla chiamata, se mi mandi i materiali in tempo.` },
  { d: "Devo sapere qualcosa di tecnico?", r: "No. Ci pensiamo noi a tutto." },
  {
    d: "E se poi voglio cambiare qualcosa?",
    r: "Le modifiche sono incluse: scrivi su WhatsApp e le facciamo.",
  },
];

export const CHIUSURA = {
  titolo: [
    { t: "Il tuo sito" },
    { t: "può essere online", larga: true },
    { t: `tra ${GIORNI_CONSEGNA} giorni.`, rosso: `${GIORNI_CONSEGNA} giorni`, corsivo: true },
  ] as Riga[],
  sotto: `Parti con ${ANTICIPO} €, poi da ${LANCIO.rata} € al mese.`,
  posti: "Posti di questo mese",
  scade: "I prezzi del mese valgono ancora",
};

// ---------- MODULO DI PRENOTAZIONE ----------

export const MODULO = {
  passi: ["Come ti chiami?", "Cosa ti serve?", "Che attività hai?", "Quale pacchetto?"],
  /** Microtesto rassicurante sotto ogni passo. */
  rassicura: [
    "Nessun pagamento adesso. Ti rispondo io, non un bot.",
    "Se non lo sai, scegli «consigliami»: ne parliamo nella chiamata.",
    "Due parole bastano. Serve a prepararmi alla chiamata.",
    "Puoi cambiare idea nella chiamata. Nessun pagamento adesso.",
  ],
  riepilogo: "Il tuo sito",
  daScegliere: "Da scegliere insieme",
  tipi: [
    { id: "sito", t: "Sito" },
    { id: "landing", t: "Landing page" },
    { id: "app", t: "App" },
    { id: "consiglio", t: "Non lo so, consigliami" },
  ],
  pacchetti: [
    ...PACCHETTI.map((p) => ({ id: p.id as string, t: p.nome, d: `${euro(ANTICIPO)} + ${euro(p.rata)}/mese` })),
    { id: "consiglio", t: "Consigliami tu", d: "Ne parliamo nella chiamata" },
  ],
};

export const GRAZIE = {
  prossimi: [
    { t: "Ti scrivo su WhatsApp", d: "Per fissare la chiamata di 15 minuti quando ti fa comodo." },
    { t: "Ci sentiamo 15 minuti", d: "Capiamo la tua attività, i tuoi clienti e cosa deve fare il sito." },
    { t: `In ${GIORNI_CONSEGNA} giorni è online`, d: `Paghi ${ANTICIPO} € per partire, poi la rata ogni mese.` },
  ],
  whatsapp: "Scrivimi adesso su WhatsApp",
};

// ---------- LAVORI ----------
// Screenshot veri (Playwright) in public/lavori/<id>-desk.webp e <id>-mob.webp

// lunga: c'è anche la pagina intera (<id>-desk-lunga.webp e -mob-lunga.webp) che scorre nello schermo.

export const FILTRI_LAVORI = [
  { id: "tutti", t: "Tutti" },
  { id: "negozi", t: "Ristoranti e negozi" },
  { id: "servizi", t: "Servizi" },
  { id: "prenotazioni", t: "Prenotazioni" },
] as const;

export type Lavoro = { id: string; nome: string; tipo: string; url: string; categorie: string[]; lunga?: boolean };

export const LAVORI: Lavoro[] = [
  { id: "bagnarino", nome: "Bagnarino Coworking", tipo: "Sito + prenotazioni", url: "https://bagnarinocoworking.it", categorie: ["servizi", "prenotazioni"], lunga: true },
  { id: "essenza-oriente", nome: "Essenza d'Oriente", tipo: "Sito + prenotazioni", url: "https://essenzadoriente.it", categorie: ["servizi", "prenotazioni"], lunga: true },
  { id: "fioreria", nome: "Antica Fioreria del Centro", tipo: "Negozio online", url: "https://anticafioreriadelcentro.it", categorie: ["negozi"], lunga: true },
  { id: "evasioni-di-moda", nome: "Evasioni di Moda", tipo: "Sito + catalogo", url: "", categorie: ["negozi"] },
  { id: "star-clean", nome: "Star Clean", tipo: "Landing preventivi", url: "", categorie: ["servizi"] },
  { id: "arabesque", nome: "Arabesque", tipo: "Negozio online", url: "https://arabesque-busalla.vercel.app", categorie: ["negozi"], lunga: true },
  { id: "bagnarino-prenota", nome: "Bagnarino · Prenota", tipo: "App di prenotazione", url: "https://bagnarinocoworking.it/prenota", categorie: ["prenotazioni"], lunga: true },
];

export const LAVORI_UI = {
  guarda: "Guarda il sito",
  neVoglio: "Ne voglio uno così",
  apri: "Tocca per aprire",
  chiudi: "Chiudi",
};
