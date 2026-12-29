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

/* ----------------------------------------------------------- apertura: tre versioni, una per annuncio */

export type Variante = "prezzo" | "48ore" | "clienti";
export const VARIANTI_VALIDE: Variante[] = ["prezzo", "48ore", "clienti"];
/** Accetta solo i tre valori di ?v=. Qualsiasi altra cosa è "prezzo". */
export const variante = (v: unknown): Variante =>
  typeof v === "string" && (VARIANTI_VALIDE as string[]).includes(v) ? (v as Variante) : "prezzo";

export const APERTURA: Record<Variante, {
  /** Righe del titolo, una per riga a schermo */
  titolo: string[];
  /** Titoli lunghi: carattere più piccolo, per restare nel primo schermo */
  lungo?: boolean;
  persona: { src: string; width: number; height: number; alt: string };
}> = {
  prezzo: {
    titolo: ["Sito web", "+ CRM"],
    persona: { src: "/pacchetto-2027/persona-portatile.webp", width: 1030, height: 1414, alt: "" },
  },
  "48ore": {
    titolo: ["Il tuo sito", "in 48 ore"],
    persona: { src: "/pacchetto-2027/persona-telefono.webp", width: 1030, height: 1415, alt: "" },
  },
  clienti: {
    titolo: ["Sai quanto", "incasserai", "il mese", "prossimo?"],
    lungo: true,
    persona: { src: "/pacchetto-2027/persona-incredula.webp", width: 1030, height: 1197, alt: "" },
  },
};

/** Le persone nelle foto NON sono clienti: niente nomi, frasi o risultati associati. */
export const NOTA_FOTO = "Immagine illustrativa";

/* ----------------------------------------------------------- lavori: solo clienti reali */

export type Lavoro = {
  slug: string;
  nome: string;
  /** Cosa fa il sito, in una frase */
  cosaFa: string;
  url: string;
  dominio: string;
  /** false = il sito vieta l'apertura in un riquadro: si apre in una nuova scheda */
  riquadro: boolean;
  /** Facoltativo, solo con dati veri e documentati. Vuoto = non compare. */
  risultato: string;
  /** Screenshot già presenti in public/work */
  pagina: { src: string; width: number; height: number };
  telefono: { src: string; width: number; height: number };
};

export const LAVORI: Lavoro[] = [
  {
    slug: "bagnarino",
    nome: "Bagnarino Coworking",
    cosaFa: "Prenoti la scrivania online e tieni la card fedeltà sul telefono.",
    url: "https://bagnarinocoworking.it",
    dominio: "bagnarinocoworking.it",
    riquadro: false,
    risultato: "",
    pagina: { src: "/work/bagnarino-full.webp", width: 1200, height: 10338 },
    telefono: { src: "/work/bagnarino-mobile.webp", width: 640, height: 1385 },
  },
  {
    slug: "essenza",
    nome: "Essenza d\u2019Oriente",
    cosaFa: "Scegli il trattamento dal listino e prenoti online, senza telefonare.",
    url: "https://essenzadoriente.it",
    dominio: "essenzadoriente.it",
    riquadro: true,
    risultato: "",
    pagina: { src: "/work/essenza-full.webp", width: 1200, height: 6690 },
    telefono: { src: "/work/essenza-mobile.webp", width: 640, height: 1385 },
  },
  {
    slug: "fioreria",
    nome: "Antica Fioreria del Centro",
    cosaFa: "Negozio online: scegli la composizione, paghi e la ricevi in tutta Italia.",
    url: "https://anticafioreriadelcentro.it",
    dominio: "anticafioreriadelcentro.it",
    riquadro: false,
    risultato: "",
    pagina: { src: "/work/fioreria-full.webp", width: 1200, height: 5813 },
    telefono: { src: "/work/fioreria-mobile.webp", width: 640, height: 1385 },
  },
];

/* ----------------------------------------------------------- area riservata: schermate vere */

/**
 * Le schermate sono vere: vengono da Kinetica, il progetto dimostrativo del portfolio (sito + CRM + area clienti
 * collegati). I dati che si vedono sono di esempio: niente nomi o numeri di clienti reali. Si rifanno dalla
 * cartella `kinetica/` (vedi README, "Schermate del CRM").
 */
const schermata = (nome: string, altaTelefono: number) => ({
  grande: { src: `/pacchetto-2027/crm/${nome}.webp`, width: 2080, height: 1043 },
  /** Sul telefono: un ritaglio ingrandito su una cosa sola, così si legge senza sforzo */
  telefono: { src: `/pacchetto-2027/crm/${nome}-vicino.webp`, width: 1040, height: altaTelefono },
});

export const AREA = {
  titolo: "Tutto quello che succede nella tua attività, in una schermata",
  progetto: "Kinetica",
  avviso: "Progetto dimostrativo",
  nota: "Schermate vere di Kinetica, la palestra dimostrativa del nostro portfolio: sito, CRM e area clienti collegati. I dati sono di esempio.",
  passi: [
    {
      nome: "Clienti",
      dove: "CRM",
      testo: "Chi ti scrive dal sito finisce qui da solo: nome, cosa vuole, quando richiamarlo. Non perdi più un contatto.",
      alt: "CRM di Kinetica: i contatti arrivati da sito, Instagram e passaparola, in colonne dal primo contatto all\u2019iscrizione.",
      ...schermata("clienti", 1164),
    },
    {
      nome: "Fatturato",
      dove: "Incassi",
      testo: "Quanto hai incassato questo mese e nei mesi prima, a colpo d\u2019occhio. Senza fogli Excel.",
      alt: "Incassi di Kinetica: entrate mese per mese e divise per tipo di abbonamento.",
      ...schermata("fatturato", 1029),
    },
    {
      nome: "Oggi",
      dove: "Cruscotto",
      testo: "Apri e sai chi richiamare oggi. Un tocco e gli scrivi su WhatsApp.",
      alt: "Cruscotto di Kinetica: i contatti da richiamare oggi e gli abbonamenti in scadenza.",
      ...schermata("oggi", 1040),
    },
    {
      nome: "Area riservata",
      dove: "Area clienti",
      testo: "Si entra con la password, anche dal telefono. Qui l\u2019area clienti di Kinetica: prenotazioni e abbonamento.",
      alt: "Area clienti di Kinetica sul telefono: abbonamento, tasto Prenota e prossime prenotazioni.",
      ...schermata("area", 1067),
    },
  ],
};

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
  { nome: "Videocall", testo: "Capiamo la tua attività e dove perdi clienti." },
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
  testo: "Guardiamo insieme la tua attività e ti diciamo cosa faremmo. Se non fa per te, te lo diciamo subito.",
  /** Come viene segnato l'interesse di chi prenota da questa pagina */
  interesse: "Pacchetto Partenza 2027",
  richiamata: "Preferisci che ti chiamiamo noi?",
  informativa: "Usiamo i dati solo per risponderti.",
  durataMinuti: 20,
};

/* ----------------------------------------------------------- piè di pagina e informazioni della pagina */

export const PIEDE = {
  /** Finché contiene "[DA", la partita IVA non compare in pagina. */
  partitaIva: "[DA INSERIRE]",
};

export function informazioni(attiva: boolean) {
  return attiva
    ? {
        title: `Sito con CRM a ${euro(pacchetto.sitoOfferta)}, online in ${pacchetto.oreOnline} ore | Apex Media`,
        description: `Sito con CRM e area riservata, strategia e social: ogni mese ${SOCIAL}. Prenota la videocall gratuita.`,
      }
    : {
        title: `Sito con CRM, online in ${pacchetto.oreOnline} ore | Apex Media`,
        description: `Sito con CRM e area riservata, strategia e social: ogni mese ${SOCIAL}. Prenota la videocall gratuita.`,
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
