// Tutto quello che YBD Studio vende: piani, stili, domande. Un solo posto da cambiare.

export type IdPiano = "start" | "growth" | "scale" | "youtube";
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
    mensile: 190,
    videoMese: 3,
    allaVolta: 1,
    consegna: "48 ore lavorative",
    punti: ["3 video al mese, da 30 o 60 secondi a scelta", "Formati 9:16 e 1:1", "Consegna in 48 ore", "Revisioni illimitate"],
  },
  {
    id: "growth",
    nome: "Growth",
    mensile: 290,
    videoMese: 6,
    allaVolta: 1,
    consegna: "48 ore lavorative",
    consigliato: true,
    punti: [
      "6 video al mese, da 30 o 60 secondi a scelta",
      "Tutti i formati (9:16, 1:1, 4:5, 16:9)",
      "Sottotitoli inclusi",
      "2 varianti di gancio per i test A/B",
      "Revisioni illimitate",
    ],
  },
  {
    id: "scale",
    nome: "Pro",
    mensile: 490,
    videoMese: 12,
    allaVolta: 2,
    consegna: "24 ore, con priorità",
    punti: [
      "12 video al mese, da 30 o 60 secondi a scelta",
      "2 video in lavorazione insieme",
      "Consegna prioritaria in 24 ore",
      "Canale diretto con chi anima",
      "Tutto quello che c'è in Growth",
    ],
  },
];

/** Durata dei video dei piani social. */
export const DURATE = {
  base: 30,
  lunga: 60,
  nota: "Scegli tu la durata di ogni video: 30 o 60 secondi, senza costi in più. È un tasto nel modulo quando prenoti il video.",
};

/**
 * Pacchetto YouTube: video lunghi (oltre 10 minuti) per un canale. Separato dai piani social,
 * è il servizio premium. Si cambia qui (prezzo, quantità, cosa include).
 */
export const YOUTUBE: Piano = {
  id: "youtube",
  nome: "YouTube",
  mensile: 1990,
  videoMese: 8,
  allaVolta: 2,
  consegna: "2 video a settimana, a calendario",
  punti: [
    "8 video al mese da oltre 10 minuti",
    "Ricerca e scrittura del copione",
    "Voce fuori campo e montaggio animato",
    "Miniatura, titolo e descrizione per ogni video",
    "Pensati per la monetizzazione: oltre 8 minuti puoi inserire le pubblicità a metà video",
    "2 giri di revisione per video",
  ],
};

/** Tutti i piani che si possono comprare (social + YouTube). */
export const TUTTI_I_PIANI: Piano[] = [...PIANI, YOUTUBE];

/** Servizi fuori abbonamento, su preventivo. */
export const SU_RICHIESTA = [
  { nome: "Explainer singoli", d: "Un video da 1-3 minuti per spiegare un servizio o un'app passo per passo." },
  { nome: "Voce fuori campo professionale", d: "Speaker italiano o inglese, registrato in studio." },
  { nome: "Versioni in altre lingue", d: "Testi, sottotitoli e voce adattati per l'estero." },
  { nome: "Sigla e logo animato completo", d: "Il tuo marchio in movimento, con apertura e chiusura dei video." },
  { nome: "Più video al mese", d: "Oltre i 12 del piano Pro, per lanci e periodi di saldi." },
  { nome: "Per agenzie", d: "Video senza il nostro nome, da rivendere ai tuoi clienti." },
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
  if (video <= 3) return PIANI[0];
  if (video <= 6) return PIANI[1];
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

export const FAQ: { d: string; r: string }[] = [
  {
    d: "E se mi servono più video o qualcosa di speciale?",
    r: "Scrivici: oltre ai piani facciamo su richiesta video lunghi, voce fuori campo, versioni in altre lingue, sigle animate e pacchetti con più video al mese. Ti mandiamo un preventivo in giornata.",
  },
  {
    d: "Quanto sono lunghi i video?",
    r: "Li scegli tu, video per video: 30 secondi, la misura che funziona meglio su Reels, TikTok e negli annunci, oppure 60 secondi quando c'è più da raccontare. Puoi sceglierli da 30 o da 60 secondi: quando prenoti il video c'è un tasto, lo tocchi e basta, senza costi in più. Per video lunghi da YouTube c'è il pacchetto YouTube.",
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
