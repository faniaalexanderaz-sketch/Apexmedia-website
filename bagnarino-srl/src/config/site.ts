/**
 * BAGNARINO s.r.l. — unica fonte di verità per i dati del sito.
 *
 * Ogni componente legge da qui: non scrivere mai a mano nomi, numeri o indirizzi
 * nelle pagine. Un dato che manca è un oggetto `{ daCompilare: "..." }`: il sito
 * lo mostra come un riquadro tratteggiato ben visibile (componente <Segnaposto>),
 * così non va online per sbaglio e nessuno lo scambia per un dato vero.
 *
 * Fonte dei dati già compilati: la configurazione del sito del coworking
 * (bagnarino-coworking/config.js), approvata dalla titolare. Da riconfermare con
 * Marcella solo dove c'è scritto DA CONFERMARE.
 */

/* ------------------------------------------------------------------ */
/* PIANO DEL SITO: l'unica riga da cambiare per passare da Plus a Base. */
/*   "plus" = sito + pagina Prodotti + promemoria della verificazione   */
/*   "base" = solo Assistenza e Chi siamo                               */
/* ------------------------------------------------------------------ */
// ("as" serve a TypeScript: senza, con "base" segnalerebbe il confronto qui sotto come inutile)
export const PIANO = "base" as "base" | "plus";
export const isPlus = PIANO === "plus";

/**
 * Ogni quanti mesi va rifatta la verificazione periodica del registratore telematico.
 * 24 = biennale: Provvedimento dell'Agenzia delle Entrate n. 182017 del 28/10/2016, punto 1.7.
 */
export const INTERVALLO_VERIFICA_MESI = 24;
/** Quanti giorni prima della scadenza parte l'avviso al negozio */
export const GIORNI_PREAVVISO = 30;

/**
 * Bozze: i bollini "da confermare" e le card segnaposto si vedono solo in locale e nelle
 * anteprime di Vercel, mai sul sito pubblico. (MOSTRA_BOZZE=1 le forza, per le prove.)
 */
export const MOSTRA_BOZZE = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV !== "production"
  : process.env.NODE_ENV !== "production" || process.env.MOSTRA_BOZZE === "1";

export type DaCompilare = { daCompilare: string };
export type Testo = string | DaCompilare;

export const daCompilare = (nota: string): DaCompilare => ({ daCompilare: nota });
export const isDaCompilare = (v: unknown): v is DaCompilare =>
  typeof v === "object" && v !== null && "daCompilare" in v;

/** Indirizzo pubblico del sito. Su Vercel, senza dominio, usa l'indirizzo di produzione. */
function urlSito(): string {
  const esplicito = process.env.NEXT_PUBLIC_SITO_URL;
  if (esplicito) return esplicito.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

const INDIRIZZO = {
  via: "Corso Lamarmora 46",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  geo: { lat: 44.9112, lng: 8.6215 },
};

const indirizzoInRiga = `${INDIRIZZO.via}, ${INDIRIZZO.cap} ${INDIRIZZO.citta}`;

export const SITO = {
  /** NOME_ATTIVITA: nome del sito e del logo nuovo */
  nome: "Bagnarino s.r.l.",
  /** NOME_BREVE: nei testi discorsivi */
  nomeBreve: "Bagnarino",
  ragioneSociale: "Bagnarino s.r.l.",
  referente: "Marcella Bagnarino",
  referenteNome: "Marcella",
  citta: "Alessandria",
  areaServita: ["Alessandria", "Provincia di Alessandria"],
  indirizzo: INDIRIZZO,
  indirizzoInRiga,

  /**
   * TELEFONO: il numero che risponde (cellulare della titolare), usato da tutti i
   * pulsanti "Chiama". È la stessa scelta del sito del coworking. DA CONFERMARE con
   * Marcella se in evidenza va questo o il fisso del negozio.
   */
  telefono: { visibile: "347 224 9457", e164: "+393472249457" },
  /** Fisso del negozio: solo nel piè di pagina e nella pagina "Chi siamo". */
  telefonoNegozio: { visibile: "0131 444845", e164: "+390131444845" },
  /** WHATSAPP: numero per wa.me (senza +) */
  whatsapp: "393472249457",
  whatsappTesto: "Buongiorno, ho un problema con il registratore di cassa. Mi potete aiutare?",

  email: "info@bagnarino.it",
  /** DOMINIO_NUOVO: si imposta con NEXT_PUBLIC_SITO_URL su Vercel */
  url: urlSito(),
  dominioDeciso: Boolean(process.env.NEXT_PUBLIC_SITO_URL),

  sitoCoworking: "https://bagnarinocoworking.it",
  /** Link verso il coworking con le UTM richieste dal brief */
  sitoCoworkingConUtm: "https://bagnarinocoworking.it/?utm_source=sito_assistenza&utm_medium=referral",

  /** APERTURA. DA CONFERMARE con la cliente (vale anche per l'assistenza?). */
  apertura: "Su appuntamento, tutti i giorni",
  piva: "01588170066",
  /** Anno di apertura del negozio in corso Lamarmora */
  dal: 1983,

  /**
   * RAPPORTO_OLIVETTI. Dal sito del coworking: "Concessionario ufficiale".
   * DA CONFERMARE la dicitura esatta (concessionario / rivenditore autorizzato /
   * centro assistenza autorizzato) prima di andare online.
   */
  rapportoOlivetti: "Concessionario ufficiale Olivetti",

  /** "Rispondiamo in giornata": la frase va online solo con l'ok della cliente. */
  rispondiamoInGiornata: false,

  /** GOOGLE_MAPS_URL: indicazioni stradali verso l'indirizzo (link standard di Google Maps) */
  googleMapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Bagnarino s.r.l., ${indirizzoInRiga}`)}`,
  /** Mappa incorporata, caricata solo dopo il clic */
  googleMapsEmbed: `https://www.google.com/maps?q=${encodeURIComponent(`Bagnarino s.r.l., ${indirizzoInRiga}`)}&output=embed`,

  /** Profili social da mettere nel JSON-LD (sameAs). Nessuno fornito per ora. */
  social: [] as string[],

  credit: { testo: "Sito di Apex Media", url: "https://infoapex.eu" },
} as const;

/* ------------------------------------------------------------------ */
/* Servizi: SERVIZI_CONFERMATI. Con `confermato: false` non compaiono. */
/* ------------------------------------------------------------------ */

export type Servizio = {
  id: string;
  titolo: string;
  testo: string;
  confermato: boolean;
  /** Mostra il logo Olivetti accanto al titolo */
  olivetti?: boolean;
};

export const SERVIZI: Servizio[] = [
  {
    id: "registratori",
    titolo: "Registratori di cassa telematici",
    testo: "Ti aiutiamo a scegliere il modello Olivetti adatto alla tua attività, poi lo installiamo e lo attiviamo.",
    confermato: true,
    olivetti: true,
  },
  {
    id: "assistenza",
    titolo: "Assistenza e riparazione",
    testo: "La cassa si blocca, dà errore o non stampa? Ci dici cosa vedi sul display e capiamo subito se si risolve al telefono o serve un intervento.",
    confermato: true,
  },
  {
    id: "verificazione",
    titolo: "Verificazione periodica",
    testo: "La verifica obbligatoria del registratore telematico, con promemoria della scadenza.",
    confermato: false, // DA CONFERMARE: la fa Bagnarino (laboratorio abilitato)?
  },
  {
    id: "stampanti",
    titolo: "Stampanti e multifunzione",
    testo: "Vendita e assistenza per le stampanti del negozio e dell’ufficio.",
    confermato: false, // tolto su richiesta della titolare (dicembre 2026)
  },
  {
    id: "consumabili",
    titolo: "Rotoli di carta e consumabili",
    testo: "Li trovi in negozio in corso Lamarmora: passi, li prendi e riparti, senza ordinare online e aspettare il corriere.",
    confermato: true,
  },
  {
    id: "pos",
    titolo: "Pagamenti e POS",
    testo: "Collegamento del registratore ai pagamenti elettronici.",
    confermato: false, // DA CONFERMARE
  },
];

export const serviziAttivi = () => SERVIZI.filter((s) => s.confermato);

/* ---------------------------- Come funziona ---------------------------- */

export const PASSI = [
  { titolo: "Chiami o lasci il numero", testo: "Dal telefono basta un tocco. Dal computer scrivi nome e numero: trenta secondi." },
  { titolo: "Capiamo il problema", testo: "Ci racconti cosa fa la cassa e vediamo insieme se si risolve già al telefono." },
  { titolo: "La rimettiamo in funzione", testo: "Prima di iniziare ti diciamo tempi e costo. Nessuna sorpresa a fine lavoro." },
] as const;

/* ------------------------------- FAQ ------------------------------- */

export type Domanda = { domanda: string; risposta: Testo };

export const FAQ: Domanda[] = [
  {
    domanda: "Avete solo registratori Olivetti?",
    risposta: daCompilare("Risposta da chiedere a Marcella: quali marche di registratori seguite?"),
  },
  {
    domanda: "Venite voi in negozio o devo portare la cassa?",
    risposta: daCompilare("Risposta da chiedere a Marcella: intervento a domicilio, in negozio o entrambi?"),
  },
  {
    domanda: "Quanto costa un intervento?",
    risposta:
      "Dipende dal problema: te lo diciamo al telefono prima di fare qualsiasi cosa, così non ci sono sorprese.",
  },
  {
    domanda: "Vendete anche calcolatrici Olivetti?",
    risposta:
      "Sì: in negozio ci sono le calcolatrici scriventi Olivetti Logos 912 e Logos 914T. Trovi i prezzi in questa pagina; scrivici su WhatsApp e ti diciamo se sono disponibili.",
  },
  {
    domanda: "Dove si trova il negozio?",
    risposta:
      "In corso Lamarmora 46 ad Alessandria, dal 1983. Si riceve su appuntamento tutti i giorni: chiama prima di passare, così ti aspettiamo.",
  },
  {
    domanda: "Ogni quanto va fatta la verificazione periodica?",
    // Verificato: Provvedimento Agenzia delle Entrate n. 182017 del 28/10/2016, punto 1.7
    // ("periodicità biennale") e chiarimenti AdE di aprile 2019 (prima verifica all'attivazione).
    risposta:
      "Ogni due anni. Lo prevede il provvedimento dell’Agenzia delle Entrate del 28 ottobre 2016: la verifica la fa un tecnico di un laboratorio abilitato, e la prima volta coincide con l’attivazione del registratore telematico.",
  },
  {
    domanda: "Lavorate anche fuori Alessandria?",
    risposta: daCompilare("Risposta da chiedere a Marcella: fin dove arrivate in provincia?"),
  },
];

/* ------------------------- Pagina /bagnarino ------------------------- */

export const NEGOZIO = {
  /** Cosa si trova in negozio: elenco da compilare con la cliente */
  /* Solo cose già confermate: registratori Olivetti, calcolatrici, rotoli e consumabili.
     Da allargare quando Marcella manda l'elenco completo (marche, accessori…). */
  cosaSiTrova:
    "Registratori di cassa telematici Olivetti, calcolatrici scriventi, rotoli di carta e consumabili per la cassa. Passi, chiedi e lo trovi al banco." as Testo,
};

/* ------------------------ Calcolatrici in vendita ------------------------ */
/* Prezzi dati dalla titolare (dicembre 2026). Foto: le sue calcolatrici, scontornate
   (scripts/prepara-calcolatrici.mjs). Si chiede tutto su WhatsApp: non è un e-commerce. */

export type Calcolatrice = { id: string; nome: string; prezzo: number; tipo: string; foto: string };

export const CALCOLATRICI: Calcolatrice[] = [
  { id: "logos-912", nome: "Olivetti Logos 912", prezzo: 145, tipo: "Calcolatrice scrivente da tavolo", foto: "/calcolatrici/logos-912.jpg" },
  { id: "logos-914t", nome: "Olivetti Logos 914T", prezzo: 170, tipo: "Calcolatrice scrivente da tavolo", foto: "/calcolatrici/logos-914t.jpg" },
];
/** Confermato dalla titolare (dicembre 2026): prezzi IVA compresa. Prezzo, visibilità ed "esaurita" si cambiano dall’app (src/lib/datiTitolare.ts). */
export const NOTA_PREZZI_CALCOLATRICI = "Prezzi IVA compresa";

export const testoWhatsAppCalcolatrice = (c: Calcolatrice) =>
  `Buongiorno, vorrei informazioni sulla calcolatrice ${c.nome} (${c.prezzo} €). È disponibile?`;

/* ------------------------------ Coworking ------------------------------ */
/* Prezzi dati dalla titolare (dicembre 2026), IVA compresa. */
export const PREZZI_COWORKING = [
  { voce: "Mezza giornata", prezzo: 10, unita: "" },
  { voce: "Giornata", prezzo: 20, unita: "" },
  { voce: "Carnet 10 ingressi", prezzo: 180, unita: "" },
  { voce: "Mese", prezzo: 240, unita: "" },
  { voce: "Postazione fissa", prezzo: 280, unita: "al mese" },
] as const;

export const NOTA_PREZZI_COWORKING = "Prezzi IVA compresa";

/* ------------------------------ Form ------------------------------ */

export const TIPI_RICHIESTA = [
  { id: "registratore", etichetta: "Registratore di cassa" },
  { id: "calcolatrice", etichetta: "Calcolatrice" },
  { id: "altro", etichetta: "Altro" },
] as const;

export const FASCE_ORARIE = [
  { id: "mattina", etichetta: "Mattina" },
  { id: "pomeriggio", etichetta: "Pomeriggio" },
  { id: "quando-volete", etichetta: "Quando volete" },
] as const;

/* ------------------------------ Menu ------------------------------ */

/** Voci del menu: "Prodotti" c'è solo nel piano Plus */
export const vociMenu = () => [
  { href: "/", etichetta: "Assistenza" },
  { href: "/#calcolatrici", etichetta: "Calcolatrici" },
  ...(isPlus ? [{ href: "/prodotti", etichetta: "Prodotti" }] : []),
  { href: "/bagnarino", etichetta: "Chi siamo" },
];

/* ------------------------------ Utilità ------------------------------ */

export const linkTel = (n: { e164: string } = SITO.telefono) => `tel:${n.e164}`;
export const linkWhatsApp = (testo: string = SITO.whatsappTesto) =>
  `https://wa.me/${SITO.whatsapp}?text=${encodeURIComponent(testo)}`;

/** Garanzie sotto l'hero: l'ultima voce dipende da cosa ha confermato la cliente */
export const garanzie = () => [
  SITO.rapportoOlivetti,
  "Negozio in corso Lamarmora 46",
  SITO.rispondiamoInGiornata ? "Rispondiamo in giornata" : SITO.apertura,
];
