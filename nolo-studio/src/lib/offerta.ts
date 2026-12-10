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
};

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

export const PASSI = [
  { t: "Prenoti", d: "Scegli il pacchetto e lasci i tuoi contatti. Ci vuole un minuto." },
  { t: "Ci sentiamo 15 minuti", d: "Una chiamata per capire la tua attività, i tuoi clienti e cosa deve fare il sito." },
  { t: `In ${GIORNI_CONSEGNA} giorni è online`, d: "Design, testi e tecnica li facciamo noi. Tu guardi e dici la tua." },
  { t: "Paghi a rate", d: `${ANTICIPO} € per partire, poi la rata ogni mese. Intanto lo aggiorniamo noi.` },
];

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
    { t: "Il tuo sito." },
    { t: `Da ${LANCIO.rata} €`, rosso: `${LANCIO.rata} €`, larga: true },
    { t: "al mese.", corsivo: true },
  ] as Riga[],
};

// ---------- MODULO DI PRENOTAZIONE ----------

export const MODULO = {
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

// ---------- LAVORI ----------
// Screenshot veri (Playwright) in public/lavori/<id>-desk.webp e <id>-mob.webp

export const LAVORI = [
  { id: "bagnarino", nome: "Bagnarino Coworking", tipo: "Sito + prenotazioni", url: "https://bagnarinocoworking.it" },
  { id: "essenza-oriente", nome: "Essenza d'Oriente", tipo: "Sito + prenotazioni", url: "https://essenzadoriente.it" },
  { id: "fioreria", nome: "Antica Fioreria del Centro", tipo: "Negozio online", url: "https://anticafioreriadelcentro.it" },
  { id: "evasioni-di-moda", nome: "Evasioni di Moda", tipo: "Sito + catalogo", url: "" },
  { id: "star-clean", nome: "Star Clean", tipo: "Landing preventivi", url: "" },
  { id: "arabesque", nome: "Arabesque", tipo: "Negozio online", url: "https://arabesque-busalla.vercel.app" },
  { id: "bagnarino-prenota", nome: "Bagnarino · Prenota", tipo: "App di prenotazione", url: "https://bagnarinocoworking.it/prenota" },
];
