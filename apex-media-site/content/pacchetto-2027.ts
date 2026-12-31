/* =============================================================
   PACCHETTO PARTENZA 2027: tutti i dati dell'offerta e i testi
   della landing /pacchetto-2027 stanno in questo file.
   Prezzi, scadenza, lavori, domande: si cambia solo qui.

   Regole: niente numeri inventati, niente recensioni inventate,
   niente "ultimi posti" finti. Un campo vuoto non compare in pagina.
   ============================================================= */

export const offerta = {
  /** Data vera. Dopo le 23:59 di quel giorno (ora di Roma) l'offerta sparisce da sola. */
  scadenza: "2027-01-31",
  /** Numero vero di posti. Se null non compare nulla. */
  postiDisponibili: null as number | null,
};

export const risultatoClienti = {
  /** Metti true solo con dati reali e documentati. */
  attivo: false,
  /** Es. 38 */
  percentuale: null as number | null,
  /** Es. "tra il terzo e il sesto mese" */
  periodo: "",
  /** Su quante aziende è calcolato */
  numeroAziende: null as number | null,
  /** Es. "Fatturato dichiarato dai clienti, gen-giu 2026" */
  fonte: "",
};

/** I numeri dell'offerta. Tutto il resto (primo mese, totale, risparmio) si calcola da qui. */
export const pacchetto = {
  nome: "Pacchetto Partenza 2027",
  perChi: "piccole e medie imprese",
  mesi: 3,
  /** Gestione social, al mese */
  gestioneMese: 500,
  /** Sito con CRM e area riservata: prezzo in offerta e prezzo normale */
  sitoOfferta: 300,
  sitoNormale: 1000,
  /** Gestione social: cosa si pubblica */
  reelMese: 12,
  postMese: 12,
  storieGiorno: 2,
  /** Ore per mettere online il sito, dal pagamento e dalla consegna dei materiali */
  oreOnline: 48,
} as const;

/** "12 reel, 12 post e 2 storie al giorno" */
export const SOCIAL = `${pacchetto.reelMese} reel, ${pacchetto.postMese} post e ${pacchetto.storieGiorno} storie al giorno`;

/** Condizione da scrivere accanto a ogni "48 ore". */
export const CONDIZIONE_48 = "dal pagamento e dalla consegna dei materiali";
/** La stessa condizione, corta: per la riga unica sotto i bottoni dell'apertura. */
export const CONDIZIONE_48_BREVE = "da pagamento e materiali";
export const MATERIALI = "logo, testi, foto e accessi";

/* ----------------------------------------------------------- calcoli */

/** "1.800 €": punto delle migliaia e spazio che non va a capo. */
export const euro = (n: number) =>
  `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}\u00a0€`;

const MESI_IT = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** "31 gennaio" e "31 gennaio 2027", ricavati dalla data di scadenza. */
export function scadenzaTesto() {
  const [anno, mese, giorno] = offerta.scadenza.split("-").map(Number);
  const breve = `${giorno} ${MESI_IT[mese - 1]}`;
  return { breve, lunga: `${breve} ${anno}` };
}

/** La data di oggi a Roma, "2027-01-31". */
export const oggiARoma = (adesso: Date = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(adesso);

/** Vero fino alle 23:59 (ora di Roma) del giorno di scadenza. */
export const offertaAttiva = (adesso: Date = new Date()) => oggiARoma(adesso) <= offerta.scadenza;

/** I prezzi da mostrare: in offerta oppure, dopo la scadenza, quelli normali. */
export function prezzi(attiva: boolean) {
  const sito = attiva ? pacchetto.sitoOfferta : pacchetto.sitoNormale;
  const gestione = pacchetto.gestioneMese;
  return {
    attiva,
    sito,
    sitoNormale: pacchetto.sitoNormale,
    gestione,
    primoMese: sito + gestione,
    totale: sito + gestione * pacchetto.mesi,
    totaleNormale: pacchetto.sitoNormale + gestione * pacchetto.mesi,
  };
}
export type Prezzi = ReturnType<typeof prezzi>;

/** Il risultato sul fatturato compare solo se è attivo e tutti i campi sono compilati. */
export function risultatoDaMostrare() {
  const r = risultatoClienti;
  if (!r.attivo || !r.percentuale || !r.periodo.trim() || !r.numeroAziende || !r.fonte.trim()) return null;
  return { percentuale: r.percentuale, periodo: r.periodo.trim(), numeroAziende: r.numeroAziende, fonte: r.fonte.trim() };
}

/**
 * La riga gialla della home (components/home/RigaOfferta.tsx): i pezzi scorrono in quest'ordine.
 * `prezzo` è la parte scritta più grande. Tutto si ricava dai numeri e dalla data qui sopra.
 */
export function rigaOfferta(): { prima: string; prezzo?: string; dopo?: string }[] {
  return [
    { prima: `Offerta ${offerta.scadenza.slice(0, 4)}` },
    { prima: "Sito web + CRM", prezzo: euro(pacchetto.sitoOfferta) },
    { prima: "Gestione", prezzo: euro(pacchetto.gestioneMese), dopo: "al mese" },
    { prima: `Contratto minimo ${pacchetto.mesi} mesi` },
    { prima: `Fino al ${scadenzaTesto().lunga}` },
    { prima: "Scopri l'offerta" },
  ];
}

/* ----------------------------------------------------------- apertura: tre versioni, una per annuncio */

export type Variante = "prezzo" | "48ore" | "clienti";
export const VARIANTI_VALIDE: Variante[] = ["prezzo", "48ore", "clienti"];
/** Accetta solo i tre valori di ?v=. Qualsiasi altra cosa è "prezzo". */
export const variante = (v: unknown): Variante =>
  typeof v === "string" && (VARIANTI_VALIDE as string[]).includes(v) ? (v as Variante) : "prezzo";

export const APERTURA: Record<Variante, {
  /**
   * Righe del titolo. Sul computer ogni pezzo è una riga; sul telefono i pezzi dello stesso gruppo
   * stanno sulla stessa riga, così il titolo lungo occupa due righe invece di quattro.
   */
  titolo: string[][];
  /** Titoli lunghi: carattere più piccolo, per restare nel primo schermo */
  lungo?: boolean;
  /** Ritaglio fornito da Alex: persona con lo schermo girato verso chi guarda. Immagine illustrativa. */
  persona: { src: string; width: number; height: number; alt: string };
}> = {
  prezzo: {
    titolo: [["Sito web"], ["+ CRM"]],
    persona: { src: "/pacchetto-2027/persone/portatile.webp", width: 1100, height: 1545, alt: "" },
  },
  "48ore": {
    titolo: [["Il tuo sito"], ["in 48 ore"]],
    persona: { src: "/pacchetto-2027/persone/telefono.webp", width: 1100, height: 1253, alt: "" },
  },
  clienti: {
    titolo: [["Sai quanto", "incasserai"], ["il mese", "prossimo?"]],
    lungo: true,
    persona: { src: "/pacchetto-2027/persone/incredula.webp", width: 1100, height: 1311, alt: "" },
  },
};

/** Le persone nelle foto NON sono clienti: niente nomi, frasi o risultati associati. */
export const NOTA_FOTO = "Immagine illustrativa";

/** Il grafico davanti alla persona: solo forma, nessun numero. Altezze delle 8 barre, da 0 a 100. */
export const GRAFICO_APERTURA = {
  titolo: "Fatturato",
  etichetta: "In crescita",
  avviso: "Dati di esempio",
  barre: [24, 31, 29, 42, 50, 58, 71, 86],
};

/** Le due notifiche accanto alla composizione (solo dal tablet in su). Sono esempi, e lo dicono. */
export const NOTIFICHE = [
  { testo: "Nuova richiesta dal sito", avviso: "Esempio" },
  { testo: "Prenotazione confermata", avviso: "Esempio" },
];

/* ----------------------------------------------------------- social: loghi ufficiali, mai ridisegnati */

/**
 * I file sono quelli ufficiali, scaricati dalle pagine "brand" di ogni azienda e lasciati come sono
 * (public/pacchetto-2027/loghi/, con la provenienza in ORIGINE.md). Si può ruotare l'adesivo che li contiene,
 * mai deformare o ricolorare il logo. Mai scrivere che queste aziende ci consigliano o sono nostre clienti.
 * Un logo senza file ufficiale ha `file: ""` e non compare.
 */
export type Logo = { id: string; nome: string; file: string; width: number; height: number };
export const LOGHI: Record<"instagram" | "facebook" | "tiktok" | "whatsapp" | "google" | "meta", Logo> = {
  instagram: { id: "instagram", nome: "Instagram", file: "/pacchetto-2027/loghi/instagram.webp", width: 256, height: 256 },
  facebook: { id: "facebook", nome: "Facebook", file: "/pacchetto-2027/loghi/facebook.webp", width: 256, height: 256 },
  tiktok: { id: "tiktok", nome: "TikTok", file: "/pacchetto-2027/loghi/tiktok.webp", width: 256, height: 256 },
  whatsapp: { id: "whatsapp", nome: "WhatsApp", file: "/pacchetto-2027/loghi/whatsapp.svg", width: 720, height: 720 },
  google: { id: "google", nome: "Google", file: "/pacchetto-2027/loghi/google.webp", width: 256, height: 256 },
  meta: { id: "meta", nome: "Meta", file: "/pacchetto-2027/loghi/meta.webp", width: 640, height: 276 },
};
const conFile = (v: Logo[]) => v.filter((l) => l.file);
/** Adesivi attorno all'apertura: tutti sul computer, solo i primi quattro sul telefono. */
export const ADESIVI = conFile([LOGHI.instagram, LOGHI.whatsapp, LOGHI.facebook, LOGHI.google, LOGHI.tiktok, LOGHI.meta]);
/** Fascia nera sotto l'apertura. */
export const FASCIA_SOCIAL = {
  titolo: "Lavoriamo dove sono i tuoi clienti",
  loghi: conFile([LOGHI.instagram, LOGHI.facebook, LOGHI.tiktok, LOGHI.google, LOGHI.whatsapp]),
};

/* ----------------------------------------------------------- lavori: solo clienti reali */

type Foto = { src: string; width: number; height: number };

export type Lavoro = {
  slug: string;
  nome: string;
  /** La cosa che fa il sito, in grande sopra la schermata */
  etichetta: string;
  /** Cosa fa il sito, in una frase */
  cosaFa: string;
  url: string;
  dominio: string;
  /** false = il sito vieta l'apertura in un riquadro: si apre in una nuova scheda */
  riquadro: boolean;
  /** Facoltativo, solo con dati veri e documentati. Vuoto = non compare. */
  risultato: string;
  /** Colori presi dal sito stesso: fondo del riquadro, testo che ci si legge sopra, colore dell'etichetta */
  colore: { fondo: string; testo: string; accento: string };
  /** Schermate vere, rifatte nitide (public/pacchetto-2027/siti/): pagina da computer, pagina da telefono, ritaglio per l'apertura */
  pagina: Foto;
  telefono: Foto;
  apertura: Foto;
};

export const LAVORI: Lavoro[] = [
  {
    slug: "bagnarino",
    nome: "Bagnarino Coworking",
    etichetta: "Prenota la scrivania",
    cosaFa: "Prenoti la scrivania online e tieni la card fedeltà sul telefono.",
    url: "https://bagnarinocoworking.it",
    dominio: "bagnarinocoworking.it",
    riquadro: false,
    risultato: "",
    colore: { fondo: "#1b2a3a", testo: "#faf6ee", accento: "#ddb05c" },
    pagina: { src: "/pacchetto-2027/siti/bagnarino-pagina.webp", width: 2160, height: 6750 },
    telefono: { src: "/pacchetto-2027/siti/bagnarino-telefono.webp", width: 780, height: 6400 },
    apertura: { src: "/pacchetto-2027/siti/bagnarino-apertura.webp", width: 900, height: 1620 },
  },
  {
    slug: "essenza",
    nome: "Essenza d\u2019Oriente",
    etichetta: "Prenota il massaggio",
    cosaFa: "Scegli il trattamento dal listino e prenoti online, senza telefonare.",
    url: "https://essenzadoriente.it",
    dominio: "essenzadoriente.it",
    riquadro: true,
    risultato: "",
    colore: { fondo: "#17382c", testo: "#f4efe2", accento: "#e0a33c" },
    pagina: { src: "/pacchetto-2027/siti/essenza-pagina.webp", width: 2160, height: 6750 },
    telefono: { src: "/pacchetto-2027/siti/essenza-telefono.webp", width: 780, height: 6400 },
    apertura: { src: "/pacchetto-2027/siti/essenza-apertura.webp", width: 900, height: 1620 },
  },
  {
    slug: "fioreria",
    nome: "Antica Fioreria del Centro",
    etichetta: "Compra online",
    cosaFa: "Negozio online: scegli la composizione, paghi e la ricevi in tutta Italia.",
    url: "https://anticafioreriadelcentro.it",
    dominio: "anticafioreriadelcentro.it",
    riquadro: false,
    risultato: "",
    colore: { fondo: "#b3202a", testo: "#fcfbf8", accento: "#fcfbf8" },
    pagina: { src: "/pacchetto-2027/siti/fioreria-pagina.webp", width: 2160, height: 6750 },
    telefono: { src: "/pacchetto-2027/siti/fioreria-telefono.webp", width: 780, height: 6400 },
    apertura: { src: "/pacchetto-2027/siti/fioreria-apertura.webp", width: 900, height: 1620 },
  },
];

/**
 * Altri lavori dal portfolio, in miniatura sotto i tre siti (schermate già in public/work).
 * `demo: true` = progetto dimostrativo, attività non reale: in pagina porta l'etichetta "Demo".
 */
export const TITOLO_LAVORI = ["Siti veri.", "Aprili e provali."];
export const TESTO_BOTTONE = "Prenota la videochiamata";
export const MINIATURE: { slug: string; nome: string; settore: string; demo: boolean }[] = [
  { slug: "attounico", nome: "Atto Unico", settore: "Compagnia teatrale", demo: false },
  { slug: "starclean", nome: "Star Clean", settore: "Impresa di pulizie", demo: false },
  { slug: "tondo", nome: "Tondo", settore: "Pizzeria d\u2019asporto", demo: true },
  { slug: "moro", nome: "Studio Moro", settore: "Studio dentistico", demo: true },
  { slug: "officina", nome: "Officina Bormida", settore: "Officina e gommista", demo: true },
  { slug: "studio-nove", nome: "Studio N°9", settore: "Parrucchieri", demo: true },
];

/* ----------------------------------------------------------- gestionale: schermate vere dentro il computer */

/**
 * Le schermate sono vere: vengono da Kinetica, il progetto dimostrativo del portfolio (sito + gestionale + area clienti
 * collegati), riprese da computer a 1920×1080. I dati che si vedono sono di esempio: nessun nome o numero di clienti reali.
 * File in public/pacchetto-2027/gestionale/ (misure del grafico in misure.json).
 */
const G = "/pacchetto-2027/gestionale";
export type Vista = {
  id: "clienti" | "fatturato" | "oggi" | "area";
  /** Scritta sul bottone */
  nome: string;
  /** Una sola frase sotto il computer */
  testo: string;
  alt: string;
  /** Quale schermata tiene il computer (l'area clienti sta sul telefono davanti: dietro resta "clienti") */
  schermo: "clienti" | "fatturato" | "oggi";
  /** Ingrandimento per il telefono: un solo elemento, leggibile senza zoom */
  zoom: { src: string; width: number; height: number; alt: string; didascalia: string; taglio?: string };
};
export const GESTIONALE = {
  titolo: "Tutto quello che succede nella tua attività, in una schermata",
  avviso: "Progetto dimostrativo. Dati di esempio.",
  bottone: "Prenota la videochiamata",
  /** Base dei file: `${base}/${schermo}-1200.avif`, `-2400.avif`, `.webp` */
  base: G,
  schermo: { width: 2400, height: 1350 },
  telefono: { src: `${G}/area-telefono.webp`, width: 780, height: 1688 },
  viste: [
    {
      id: "clienti",
      nome: "Clienti",
      testo: "Chi ti scrive dal sito finisce qui da solo: nome, cosa vuole, quando richiamarlo. Non perdi più un contatto.",
      alt: "Gestionale di Kinetica, pagina CRM: i contatti in colonne, dal primo contatto all\u2019iscrizione.",
      schermo: "clienti",
      zoom: { src: `${G}/zoom-clienti.webp`, width: 624, height: 894, alt: "Scheda di un contatto: da dove arriva, da quanto, e il tasto Scrivi su WhatsApp.", didascalia: "La scheda di un contatto: da dove arriva e il tasto per scrivergli." },
    },
    {
      id: "fatturato",
      nome: "Fatturato",
      testo: "Quanto hai incassato questo mese e nei mesi prima, a colpo d\u2019occhio. Senza fogli Excel.",
      alt: "Gestionale di Kinetica, pagina Incassi: entrate mese per mese e divise per tipo di abbonamento.",
      schermo: "fatturato",
      zoom: { src: `${G}/zoom-fatturato.webp`, width: 640, height: 860, alt: "Totale del mese e grafico delle entrate degli ultimi otto mesi.", didascalia: "Il totale del mese e gli ultimi otto mesi." },
    },
    {
      id: "oggi",
      nome: "Oggi",
      testo: "Apri e sai chi richiamare oggi. Un tocco e gli scrivi su WhatsApp.",
      alt: "Gestionale di Kinetica, pagina di oggi: chi richiamare, abbonamenti in scadenza, corsi quasi pieni.",
      schermo: "oggi",
      zoom: { src: `${G}/zoom-oggi.webp`, width: 640, height: 670, alt: "Elenco dei contatti da richiamare oggi, ognuno con il tasto WhatsApp.", didascalia: "Chi richiamare oggi, con il tasto WhatsApp." },
    },
    {
      id: "area",
      nome: "Area clienti",
      testo: "I tuoi clienti entrano dal telefono: prenotano, vedono l\u2019abbonamento, ricevono gli avvisi.",
      alt: "Area clienti di Kinetica sul telefono: abbonamento, tasto Prenota e prossime prenotazioni.",
      schermo: "clienti",
      zoom: { src: `${G}/area-telefono.webp`, width: 780, height: 1688, taglio: "780 / 1140", alt: "Area clienti sul telefono: abbonamento, tasto Prenota e prossime prenotazioni.", didascalia: "Quello che vede il tuo cliente dal telefono." },
    },
  ] as Vista[],
  /**
   * Il grafico "Entrate per mese" della schermata Fatturato, ricostruito sopra lo screenshot senza barre:
   * posizioni in px della schermata a 1920×1080 (da misure.json). Le barre crescono, poi torna lo screenshot vero.
   */
  grafico: {
    larghezza: 1920,
    altezza: 1080,
    raggio: 5.06,
    font: 16.46,
    barre: [{"mese": "mag", "valore": "3,1k", "x": 465.8, "y": 404.65, "w": 44.31, "h": 134.16, "colore": "#8696ea", "ex": 470.9, "ey": 378.78, "ew": 34.51, "eh": 21}, {"mese": "giu", "valore": "3,3k", "x": 554.41, "y": 396.08, "w": 44.31, "h": 142.72, "colore": "#8696ea", "ex": 559.51, "ey": 370.22, "ew": 34.51, "eh": 21}, {"mese": "lug", "valore": "3,2k", "x": 643.03, "y": 400.77, "w": 44.31, "h": 138.03, "colore": "#8696ea", "ex": 648.12, "ey": 374.91, "ew": 34.51, "eh": 21}, {"mese": "ago", "valore": "3,0k", "x": 731.64, "y": 409.51, "w": 44.31, "h": 129.29, "colore": "#8696ea", "ex": 736.74, "ey": 383.65, "ew": 34.51, "eh": 21}, {"mese": "set", "valore": "3,5k", "x": 820.25, "y": 386.87, "w": 44.31, "h": 151.93, "colore": "#8696ea", "ex": 825.35, "ey": 361.01, "ew": 34.51, "eh": 21}, {"mese": "ott", "valore": "3,8k", "x": 908.87, "y": 374.43, "w": 44.31, "h": 164.37, "colore": "#8696ea", "ex": 913.97, "ey": 348.57, "ew": 34.51, "eh": 21}, {"mese": "nov", "valore": "4,1k", "x": 997.48, "y": 361.52, "w": 44.31, "h": 177.29, "colore": "#8696ea", "ex": 1002.58, "ey": 335.66, "ew": 34.51, "eh": 21}, {"mese": "dic", "valore": "4,4k", "x": 1086.09, "y": 350.16, "w": 44.31, "h": 188.65, "colore": "#2340d9", "ex": 1090.61, "ey": 324.29, "ew": 36.07, "eh": 21}],
  },
};

/* ----------------------------------------------------------- cosa ricevi: due riquadri */

/**
 * I due riquadri della landing: cosa c'è dentro e quanto costa. Sotto, la fascia nera con il conto insieme.
 * `foto` è l'immagine che esce dal riquadro: senza file il riquadro resta senza immagine
 * (in anteprima compare il segnaposto "da fornire", mai sul sito pubblico).
 */
export function riquadri(p: Prezzi) {
  return {
    titolo: "Cosa ricevi",
    sito: {
      nome: "Sito + gestionale",
      voci: [
        `Sito web online in ${pacchetto.oreOnline} ore`,
        "Gestionale clienti (CRM)",
        "Fatturato e previsioni",
        "Tessera fedeltà digitale",
        "Notifiche ai clienti",
        "Invio messaggi WhatsApp",
      ],
      prezzo: euro(p.sito),
      invece: p.attiva ? euro(p.sitoNormale) : "",
      dopo: "",
      /** Il gestionale sul telefono: schermata vera di Kinetica, il progetto dimostrativo, con dati di esempio */
      foto: { src: "/pacchetto-2027/gestionale/zoom-fatturato.webp", width: 640, height: 860 } as Foto,
      fotoAlt: "Il gestionale sul telefono: totale del mese e grafico delle entrate. Progetto dimostrativo, dati di esempio.",
    },
    social: {
      nome: "Gestione social",
      voci: [
        `${pacchetto.reelMese} reel al mese`,
        `${pacchetto.postMese} post al mese`,
        `${pacchetto.storieGiorno} storie al giorno`,
        "Strategia personalizzata",
        "Stile grafico coordinato",
      ],
      prezzo: euro(p.gestione),
      invece: "",
      dopo: `al mese per ${pacchetto.mesi} mesi`,
    },
    insieme: ["Insieme:", euro(p.primoMese), "il primo mese, poi", `${euro(p.gestione)}.`],
    totale: `Totale ${euro(p.totale)}.`,
    nota: `Il prezzo del sito vale con i ${pacchetto.mesi} mesi di gestione. Esclusi budget pubblicitario e costo dei messaggi applicato da WhatsApp. Le ${pacchetto.oreOnline} ore valgono per il sito, da pagamento e materiali ricevuti.`,
  };
}

/**
 * Post e reel veri fatti da noi, per la griglia che esce dal riquadro "Gestione social".
 * Vuoto = la griglia non compare (in anteprima: segnaposto "da fornire"). Mai immagini generate o di altri.
 */
export const POST_SOCIAL: (Foto & { alt: string })[] = [];

/* ----------------------------------------------------------- cosa ricevi (listino) */

export function listino(p: Prezzi) {
  return [
    {
      voce: "Sito web completo",
      spiegazione: "Pagine, testi, moduli, prenotazioni, collegamenti ai tuoi strumenti",
      prezzo: euro(p.sito),
      invece: p.attiva ? euro(p.sitoNormale) : "",
      nota: p.attiva ? `Vale con i ${pacchetto.mesi} mesi di gestione` : "",
    },
    {
      voce: "CRM e area riservata",
      spiegazione: "Clienti, fatturato, crescita, previsioni",
      prezzo: "Compreso nel sito",
      invece: "",
      nota: "",
    },
    {
      voce: "Strategia personalizzata",
      spiegazione: "Cosa pubblicare, a chi rivolgersi, con quale obiettivo",
      prezzo: "Compresa",
      invece: "",
      nota: "",
    },
    {
      voce: "Gestione social",
      spiegazione: `Ogni mese ${SOCIAL}, per ${pacchetto.mesi} mesi`,
      prezzo: `${euro(p.gestione)} al mese`,
      invece: "",
      nota: "",
    },
  ];
}

export const NON_COMPRESO = {
  voce: "Non compreso: budget pubblicitario",
  spiegazione: "Quello che versi a Google o Meta per gli annunci. Lo decidi tu e lo paghi a loro.",
  prezzo: "A parte",
};

/* ----------------------------------------------------------- come funzionano i 3 mesi */

export const TAPPE = [
  { nome: "Videochiamata", testo: "Capiamo la tua attività e dove perdi clienti." },
  {
    nome: "Mese 1",
    testo: `Sito e CRM online in ${pacchetto.oreOnline} ore da pagamento e materiali, poi strategia e si parte con i social: ${SOCIAL}.`,
  },
  { nome: "Mese 2", testo: `Altri ${pacchetto.reelMese} reel e ${pacchetto.postMese} post, corretti in base ai dati raccolti. Le storie continuano ogni giorno.` },
  { nome: "Mese 3", testo: `Altri ${pacchetto.reelMese} reel e ${pacchetto.postMese} post, storie ogni giorno e report finale con i numeri.` },
];

/* ----------------------------------------------------------- domande frequenti */

export type Domanda = { q: string; a: string; costi?: boolean };

/** Finché una risposta contiene "[DA COMPLETARE", quella domanda non compare in pagina. */
export function domande(p: Prezzi): Domanda[] {
  const s = scadenzaTesto();
  const tutte: Domanda[] = [
    {
      q: "Quanto spendo in tutto?",
      a: `${euro(p.totale)} in ${pacchetto.mesi} mesi: ${euro(p.primoMese)} il primo, ${euro(p.gestione)} il secondo e il terzo. Il budget pubblicitario è a parte.`,
      costi: true,
    },
    { q: "Devo pagare tutto subito?", a: "No, si paga ogni mese.", costi: true },
    {
      q: `Dopo i ${pacchetto.mesi} mesi cosa succede?`,
      a: "[DA COMPLETARE: a chi resta il sito e quanto costa mantenerlo]",
      costi: true,
    },
    {
      q: "In quanto tempo è online il sito?",
      a: `In ${pacchetto.oreOnline} ore, da quando riceviamo il pagamento e i materiali: ${MATERIALI}.`,
    },
    ...(p.attiva
      ? [
          {
            q: `Fino a quando vale il prezzo di ${euro(pacchetto.sitoOfferta)}?`,
            a: `Fino al ${s.lunga}. Poi il sito con CRM torna a ${euro(pacchetto.sitoNormale)}.`,
            costi: true,
          },
        ]
      : []),
    {
      q: "Le previsioni di fatturato sono affidabili?",
      a: "Sono stime calcolate sui dati che inserisci. Servono a decidere meglio, non sono una garanzia.",
    },
  ];
  return tutte.filter((d) => !d.a.includes("[DA COMPLETARE"));
}

/* ----------------------------------------------------------- prenotazione */

export const PRENOTA = {
  titolo: "20 minuti per capire se fa per te",
  /** Foto vera di Alex e Federico accanto al calendario. Vuoto = non compare (in anteprima: segnaposto). */
  foto: { src: "", width: 0, height: 0, alt: "Alex e Federico di Apex Media" },
  testo: "Guardiamo insieme la tua attività e ti diciamo cosa faremmo. Se non fa per te, te lo diciamo subito.",
  /** Come viene segnato l'interesse di chi prenota da questa pagina */
  interesse: "Pacchetto Partenza 2027",
  richiamata: "Preferisci che ti chiamiamo noi?",
  informativa: "Usiamo i dati solo per risponderti.",
  durataMinuti: 20,
};

/* ----------------------------------------------------------- piè di pagina e informazioni della pagina */

export const PIEDE = {
  /** Finché contiene "[DA", la partita IVA non compare sul sito pubblico (in anteprima si vede il segnaposto). */
  partitaIva: "[DA INSERIRE]",
};

/** Ultima fascia della pagina, prima del piè di pagina. */
export const CHIUSURA = { titolo: "20 minuti, gratis.", testo: "Ti diciamo cosa faremmo per la tua attività. Poi decidi tu." };

export function informazioni(attiva: boolean) {
  return attiva
    ? {
        title: `Sito con CRM a ${euro(pacchetto.sitoOfferta)}, online in ${pacchetto.oreOnline} ore | Apex Media`,
        description: `Sito con CRM e area riservata, strategia e social: ogni mese ${SOCIAL}. Prenota la videochiamata gratuita.`,
      }
    : {
        title: `Sito con CRM, online in ${pacchetto.oreOnline} ore | Apex Media`,
        description: `Sito con CRM e area riservata, strategia e social: ogni mese ${SOCIAL}. Prenota la videochiamata gratuita.`,
      };
}

/** Striscia sopra l'intestazione. */
export const striscia = (p: Prezzi) =>
  p.attiva
    ? `Sito con CRM a ${euro(p.sito)} invece di ${euro(p.sitoNormale)} \u2014 fino al ${scadenzaTesto().breve}`
    : `Sito con CRM e area riservata \u00b7 strategia \u00b7 gestione social`;

/** Dove portano i tasti: la landing e le pagine dei sitelink. */
export const PERCORSI = {
  landing: "/pacchetto-2027",
  grazie: "/pacchetto-2027/grazie",
  prenota: "/pacchetto-2027/prenota",
  richiamata: "/pacchetto-2027/richiamata",
  prezzi: "/pacchetto-2027/prezzi",
  cosaComprende: "/pacchetto-2027/cosa-comprende",
  portfolio: "/portfolio",
} as const;
