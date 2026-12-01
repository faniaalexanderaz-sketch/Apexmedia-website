// Tutto quello che YBD Studio vende: piani, stili, domande. Un solo posto da cambiare.

export type IdPiano = "start" | "growth" | "scale";
export type Periodo = "mensile" | "annuale";

export const PROVA = {
  id: "prova" as const,
  nome: "Prova",
  prezzo: 49,
  cosa: "1 video da 15 secondi nello stile che scegli",
  nota: "I 49 € ti vengono scalati se ti abboni entro 14 giorni.",
};

export type Piano = {
  id: IdPiano;
  nome: string;
  mensile: number;
  videoMese: number | "illimitati";
  allaVolta: number;
  consegna: string;
  punti: string[];
  consigliato?: boolean;
};

export const PIANI: Piano[] = [
  {
    id: "start",
    nome: "Start",
    mensile: 290,
    videoMese: 4,
    allaVolta: 1,
    consegna: "48 ore lavorative",
    punti: ["4 video al mese", "1 video alla volta", "Formati 9:16 e 1:1", "Revisioni illimitate"],
  },
  {
    id: "growth",
    nome: "Growth",
    mensile: 590,
    videoMese: 10,
    allaVolta: 1,
    consegna: "48 ore lavorative",
    consigliato: true,
    punti: [
      "10 video al mese",
      "Tutti i formati (9:16, 1:1, 4:5, 16:9)",
      "Sottotitoli inclusi",
      "2 varianti di gancio per i test A/B",
      "Revisioni illimitate",
    ],
  },
  {
    id: "scale",
    nome: "Scale",
    mensile: 990,
    videoMese: "illimitati",
    allaVolta: 2,
    consegna: "24 ore, con priorità",
    punti: [
      "Video illimitati",
      "2 video alla volta",
      "Canale diretto con chi anima",
      "Consegna prioritaria in 24 ore",
      "Tutto quello che c'è in Growth",
    ],
  },
];

/** Annuale: 2 mesi gratis, cioè 10 mensilità. */
export const prezzoAnnuo = (p: Piano) => p.mensile * 10;
export const equivalenteMese = (p: Piano) => Math.round(prezzoAnnuo(p) / 12);

export const euro = (n: number) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" }).format(n);

export const POSTI_FONDATORI_TOTALI = 20;
/** Lo cambi da Vercel con NEXT_PUBLIC_POSTI_FONDATORI (numero di posti ancora liberi). */
export function postiFondatori(): number {
  const n = Number(process.env.NEXT_PUBLIC_POSTI_FONDATORI ?? POSTI_FONDATORI_TOTALI);
  return Number.isFinite(n) ? Math.max(0, Math.min(POSTI_FONDATORI_TOTALI, Math.round(n))) : POSTI_FONDATORI_TOTALI;
}

export const VIDEOMAKER_A_VIDEO = 500;

export function pianoGiusto(video: number): Piano {
  if (video <= 4) return PIANI[0];
  if (video <= 10) return PIANI[1];
  return PIANI[2];
}

export const GARANZIA =
  "Se il primo video non ti piace, te lo rifacciamo. Se ancora non va, ti rimborsiamo.";

export type Stile = {
  slug: string;
  nome: string;
  breve: string;
  idealePer: string;
  esempio: string;
  marchio: string;
  colore: string; // colore dominante della copertina, per il riempimento mentre carica
};

export const STILI: Stile[] = [
  {
    slug: "tipografia-cinetica",
    nome: "Tipografia cinetica",
    breve: "Parole che si muovono a tempo e portano l'offerta in 3 secondi.",
    idealePer: "Saldi, lanci, frasi forti, annunci senza prodotto da mostrare.",
    esempio: "Un annuncio Meta per un'app di fitness: tre parole a ritmo, poi il prezzo e il pulsante.",
    marchio: "Volta, app di allenamento",
    colore: "#16121F",
  },
  {
    slug: "flat-2d",
    nome: "Flat 2D illustrato",
    breve: "Forme piatte e colori pieni: simpatico, leggibile, mai serioso.",
    idealePer: "Attività locali, cibo, servizi da spiegare con il sorriso.",
    esempio: "Un Reel per una gelateria: il cono si riempie dei gusti nuovi del venerdì.",
    marchio: "Gelateria Nuvola",
    colore: "#FFD7E0",
  },
  {
    slug: "3d-morbido",
    nome: "3D morbido",
    breve: "Oggetti tondi e luci morbide che girano e si posano in scena.",
    idealePer: "Prodotti fisici, packaging, brand giovani.",
    esempio: "Una borraccia che ruota, cambia colore e mostra i tre colori disponibili.",
    marchio: "Sorso, borracce termiche",
    colore: "#BFE3FF",
  },
  {
    slug: "prodotto-in-scena",
    nome: "Prodotto in scena",
    breve: "Pack shot animato, prezzo e offerta: pensato per vendere subito.",
    idealePer: "E-commerce, schede prodotto, campagne di retargeting.",
    esempio: "Una sneaker entra in scena, compaiono prezzo e sconto, poi \"Acquista ora\".",
    marchio: "Passo, sneaker",
    colore: "#FF5A4E",
  },
  {
    slug: "logo-animato",
    nome: "Logo animato",
    breve: "La sigla del tuo brand: 3 secondi da mettere in apertura o in chiusura.",
    idealePer: "Inizio e fine dei video, storie, presentazioni.",
    esempio: "Il logo di una pizzeria si accende come un forno e si posa con il nome.",
    marchio: "Fornace, pizzeria",
    colore: "#2A1A12",
  },
  {
    slug: "explainer",
    nome: "Explainer",
    breve: "Come funziona il tuo servizio o la tua app, in 20-30 secondi.",
    idealePer: "App, servizi nuovi, tutto quello che va spiegato prima di vendere.",
    esempio: "Un'app di lavanderia a domicilio in tre passi: prenoti, ritirano, riconsegnano.",
    marchio: "Bolla, lavanderia a domicilio",
    colore: "#E8F4FF",
  },
  {
    slug: "dati-e-numeri",
    nome: "Dati e numeri",
    breve: "Grafici e cifre che crescono sotto gli occhi.",
    idealePer: "Risultati, report, software, consulenti, B2B.",
    esempio: "Un gestionale per negozi: le vendite salgono del 38% in un grafico che si disegna.",
    marchio: "Cassa Viva, gestionale",
    colore: "#0F1A2E",
  },
  {
    slug: "ugc-grafiche",
    nome: "UGC + grafiche",
    breve: "Il video \"da telefono\" con sottotitoli e pulsante animati sopra.",
    idealePer: "Annunci TikTok e Reels che devono sembrare contenuti, non pubblicità.",
    esempio: "Un video verticale di una crema con i sottotitoli che saltano e lo sconto in chiusura.",
    marchio: "Erba Viva, cosmetici naturali",
    colore: "#3A2F28",
  },
  {
    slug: "retro-vhs",
    nome: "Retro / glitch / VHS",
    breve: "Righe, disturbi e colori da cassetta: fa fermare chi scorre.",
    idealePer: "Eventi, musica, moda, locali notturni.",
    esempio: "La serata del sabato annunciata come un vecchio nastro che si riavvolge.",
    marchio: "Notte Neon, serate",
    colore: "#1B0F2A",
  },
  {
    slug: "collage",
    nome: "Collage e ritagli",
    breve: "Carta, ritagli e scotch: artigianale, caldo, diverso dal solito.",
    idealePer: "Librerie, artigiani, eventi culturali, brand con una storia.",
    esempio: "La rassegna di una libreria costruita con ritagli che si incollano a tempo.",
    marchio: "Libreria Margine",
    colore: "#EDE3CF",
  },
  {
    slug: "minimal-lusso",
    nome: "Minimal lusso",
    breve: "Bianco, nero e oro. Pochi movimenti, lenti e precisi.",
    idealePer: "Moda, gioielli, immobiliare di pregio, hotel.",
    esempio: "Un attico in vendita presentato con linee d'oro, prezzo e \"Prenota una visita\".",
    marchio: "Casa Aurea, immobiliare",
    colore: "#0D0D0D",
  },
  {
    slug: "interfaccia-app",
    nome: "Interfaccia app",
    breve: "Schermate vere e un dito che tocca: si capisce l'app senza scaricarla.",
    idealePer: "App, SaaS, siti di prenotazione.",
    esempio: "Un'app per prenotare dal parrucchiere: scegli l'orario, tocchi, è fatto.",
    marchio: "Ritmo, prenotazioni",
    colore: "#F2EEFF",
  },
];

/**
 * Stili che hanno già il video vero nel portfolio. Per aggiungerne uno: metti
 * public/demo/<slug>.mp4 (verticale 9:16, muto, max ~2 MB) e public/demo/<slug>.jpg (copertina),
 * poi aggiungi lo slug qui. Gli altri mostrano la copertina grafica dello stile.
 */
export const VIDEO_PRONTI: string[] = [];

export const FAQ: { d: string; r: string }[] = [
  {
    d: "Cosa vuol dire \"illimitati\" nel piano Scale?",
    r: "Che non c'è un tetto mensile: ci mandi tutte le richieste che vuoi e noi le lavoriamo due alla volta, in ordine. Appena ne consegniamo una, parte la successiva.",
  },
  {
    d: "Quanto sono lunghi i video?",
    r: "Da 6 a 30 secondi, la durata che funziona su Reels, TikTok, Shorts e negli annunci. Gli explainer arrivano a 30 secondi. Per durate più lunghe scrivici prima.",
  },
  {
    d: "Posso mettere in pausa l'abbonamento?",
    r: "Sì, quando vuoi, dalla tua area cliente. Mentre è in pausa non paghi e non lavoriamo nuove richieste. Riprendi con un clic.",
  },
  {
    d: "Di chi sono i video?",
    r: "Tuoi. Quando te li consegniamo puoi usarli dove vuoi, anche nelle pubblicità, per sempre, anche se poi disdici.",
  },
  {
    d: "Mi servono foto, riprese o materiali?",
    r: "No. Bastano il tuo logo e il link al sito o al prodotto. Se hai foto o colori del brand li usiamo, altrimenti pensiamo a tutto noi.",
  },
  {
    d: "Come chiedo una modifica?",
    r: "Dalla tua area cliente, sotto il video consegnato: tocchi \"Chiedi una modifica\" e scrivi cosa cambiare. Le revisioni sono illimitate.",
  },
  {
    d: "Posso disdire quando voglio?",
    r: "Sì. Niente vincoli e niente penali: disdici dall'area cliente e l'abbonamento resta attivo fino alla fine del periodo già pagato.",
  },
  {
    d: "E se il primo video non mi piace?",
    r: GARANZIA,
  },
];
