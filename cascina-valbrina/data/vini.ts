// I sei vini. Importi in centesimi interi.

/** Foto ritagliata della bottiglia: misure del file e riquadri in percentuale (vedi CREDITS.md). */
export type Ritaglio = {
  src: string;
  w: number;
  h: number;
  /** l'etichetta bianca: lì sopra il nome si scrive in HTML */
  etichetta: { x: number; y: number; w: number; h: number };
};

export type Vino = {
  slug: string;
  nome: string;
  /** Nome breve per bottoni e carrello */
  breve: string;
  denominazione: string;
  annata: number;
  vitigno: string;
  parcelle: string[];
  vinificazione: string;
  affinamento: string;
  gradazione: string;
  temperatura: string;
  abbinamenti: string[];
  note: { vista: string; naso: string; bocca: string };
  /** una riga sola, sotto il nome: cos'è e quando aprirlo */
  riga: string;
  prezzo: number;
  bottiglie: number;
  vetro: string;
  capsula: string;
  colore: string;
  /** colore pieno del manifesto di questo vino e colore del testo che ci sta sopra */
  tinta: string;
  suTinta: "carta" | "inchiostro";
  /** il nome come va a capo sull'etichetta e sul manifesto */
  righe: string[];
  ritaglio: Ritaglio;
};

// RITAGLI-INIZIO (scritto da scripts/misura-ritagli.py: non modificare a mano)
const RITAGLI: Record<string, Ritaglio> = {
  grignolino: {
    src: "/foto/ritagli/grignolino.webp",
    w: 759,
    h: 1888,
    etichetta: {
      x: 25.16,
      y: 46.13,
      w: 49.41,
      h: 23.41
    }
  },
  barbera: {
    src: "/foto/ritagli/barbera.webp",
    w: 760,
    h: 1888,
    etichetta: {
      x: 25.26,
      y: 46.35,
      w: 49.34,
      h: 22.3
    }
  },
  superiore: {
    src: "/foto/ritagli/superiore.webp",
    w: 761,
    h: 1888,
    etichetta: {
      x: 25.23,
      y: 46.19,
      w: 49.41,
      h: 25.74
    }
  },
  dolcetto: {
    src: "/foto/ritagli/dolcetto.webp",
    w: 746,
    h: 1888,
    etichetta: {
      x: 25.6,
      y: 46.35,
      w: 48.66,
      h: 22.19
    }
  },
  cortese: {
    src: "/foto/ritagli/cortese.webp",
    w: 734,
    h: 1888,
    etichetta: {
      x: 28.75,
      y: 60.17,
      w: 42.23,
      h: 22.09
    }
  },
  metodo: {
    src: "/foto/ritagli/metodo.webp",
    w: 804,
    h: 1888,
    etichetta: {
      x: 23.76,
      y: 64.88,
      w: 52.36,
      h: 18.17
    }
  }
};
// RITAGLI-FINE

export const VINI: Vino[] = [
  {
    slug: "grignolino",
    nome: "Grignolino del Monferrato Casalese",
    breve: "Grignolino",
    denominazione: "DOC",
    annata: 2025,
    vitigno: "Grignolino 100%",
    parcelle: ["ronchi-san-lorenzo"],
    vinificazione: "Diraspatura, macerazione breve di 6 giorni in acciaio. I vinaccioli del Grignolino sono tanti e amari: si toglie la buccia presto.",
    affinamento: "5 mesi in acciaio, 2 in bottiglia.",
    gradazione: "12,5% vol",
    temperatura: "14 – 16 °C",
    abbinamenti: ["Vitello tonnato", "Agnolotti al sugo d'arrosto", "Salumi del Monferrato", "Bagna cauda"],
    note: {
      vista: "Rosso rubino scarico, con riflessi aranciati.",
      naso: "Rosa canina, pepe bianco, fragolina.",
      bocca: "Asciutto e sottile, tannino un po' ruvido che pulisce la bocca.",
    },
    riga: "Il rosso chiaro del Casalese. Da bere fresco, anche d'estate.",
    prezzo: 1300,
    bottiglie: 6800,
    vetro: "#2B2416",
    capsula: "#A44A3F",
    colore: "#9C3B33",
    tinta: "#C8503F",
    suTinta: "inchiostro",
    righe: ["Grignolino"],
    ritaglio: RITAGLI["grignolino"],
  },
  {
    slug: "barbera-d-asti",
    nome: "Barbera d'Asti",
    breve: "Barbera d'Asti",
    denominazione: "DOCG",
    annata: 2024,
    vitigno: "Barbera 100%",
    parcelle: ["sori-valbrina", "ca-d-rat"],
    vinificazione: "Fermentazione in vasche di cemento con rimontaggi due volte al giorno, macerazione di 10 giorni.",
    affinamento: "10 mesi in cemento, 3 in bottiglia. Niente legno: la Barbera così resta succosa.",
    gradazione: "14% vol",
    temperatura: "16 – 18 °C",
    abbinamenti: ["Tajarin al ragù", "Bollito misto", "Pizza", "Formaggi di media stagionatura"],
    note: {
      vista: "Rosso porpora fitto.",
      naso: "Ciliegia, prugna, un filo di viola.",
      bocca: "Acidità viva, tannino morbido, chiude su note di frutta.",
    },
    riga: "La Barbera di tutti i giorni, quella che apriamo noi a cena.",
    prezzo: 1500,
    bottiglie: 14500,
    vetro: "#221C12",
    capsula: "#5E1A24",
    colore: "#5A1424",
    tinta: "#6B1422",
    suTinta: "carta",
    righe: ["Barbera", "d'Asti"],
    ritaglio: RITAGLI["barbera"],
  },
  {
    slug: "barbera-superiore",
    nome: "Barbera del Monferrato Superiore · Bricco del Pozzo",
    breve: "Barbera Superiore",
    denominazione: "DOCG",
    annata: 2022,
    vitigno: "Barbera 100%, viti del 1958",
    parcelle: ["bricco-del-pozzo"],
    vinificazione: "Diradamento a luglio, vendemmia a mano a metà ottobre. Macerazione di 18 giorni con follature a mano.",
    affinamento: "18 mesi in botti grandi di rovere da 25 ettolitri, 12 mesi in bottiglia.",
    gradazione: "14,5% vol",
    temperatura: "17 – 18 °C",
    abbinamenti: ["Brasato di Fassona", "Finanziera", "Cacciagione", "Toma stagionata"],
    note: {
      vista: "Rosso granato profondo.",
      naso: "Mora, prugna secca, tabacco, cacao.",
      bocca: "Pieno e lungo, l'acidità della Barbera tiene tutto in piedi.",
    },
    riga: "Una vigna sola, la più vecchia. Si può aspettare dieci anni.",
    prezzo: 2400,
    bottiglie: 3200,
    vetro: "#1A150E",
    capsula: "#D9B65B",
    colore: "#4A1019",
    tinta: "#3A0D15",
    suTinta: "carta",
    righe: ["Barbera", "Superiore"],
    ritaglio: RITAGLI["superiore"],
  },
  {
    slug: "dolcetto",
    nome: "Monferrato Dolcetto",
    breve: "Dolcetto",
    denominazione: "DOC",
    annata: 2025,
    vitigno: "Dolcetto 100%",
    parcelle: ["valle-dei-merli"],
    vinificazione: "Macerazione di 7 giorni in acciaio a temperatura controllata.",
    affinamento: "6 mesi in acciaio.",
    gradazione: "13% vol",
    temperatura: "15 – 17 °C",
    abbinamenti: ["Antipasti piemontesi", "Frittata di erbe", "Risotto ai funghi", "Robiola"],
    note: {
      vista: "Rosso violaceo.",
      naso: "Mora, mandorla amara.",
      bocca: "Morbido, poco acido, finale ammandorlato.",
    },
    riga: "Il vino della merenda sinoira: si apre a metà pomeriggio.",
    prezzo: 1200,
    bottiglie: 5400,
    vetro: "#241D14",
    capsula: "#4A2C45",
    colore: "#4C1830",
    tinta: "#3B2A3A",
    suTinta: "carta",
    righe: ["Dolcetto"],
    ritaglio: RITAGLI["dolcetto"],
  },
  {
    slug: "cortese",
    nome: "Piemonte Cortese · Costa Bianca",
    breve: "Cortese",
    denominazione: "DOC",
    annata: 2025,
    vitigno: "Cortese 100%",
    parcelle: ["costa-bianca"],
    vinificazione: "Pressatura soffice dei grappoli interi, fermentazione a 16 °C in acciaio.",
    affinamento: "5 mesi sulle fecce fini, con bâtonnage ogni settimana.",
    gradazione: "12,5% vol",
    temperatura: "9 – 11 °C",
    abbinamenti: ["Trota di torrente", "Acciughe al verde", "Risotto alle erbe", "Formaggi freschi di capra"],
    note: {
      vista: "Giallo paglierino chiaro.",
      naso: "Mela verde, fiori di acacia, pietra bagnata.",
      bocca: "Teso e sapido, chiude amarognolo.",
    },
    riga: "Il bianco che nasce sul versante fresco, a nord-est.",
    prezzo: 1400,
    bottiglie: 4600,
    vetro: "#B9B08A",
    capsula: "#D9B65B",
    colore: "#E4D27E",
    tinta: "#D9C56A",
    suTinta: "inchiostro",
    righe: ["Cortese"],
    ritaglio: RITAGLI["cortese"],
  },
  {
    slug: "metodo-classico",
    nome: "Metodo classico Pas dosé · Bric Cerreto",
    breve: "Metodo classico",
    denominazione: "Vino spumante di qualità",
    annata: 2021,
    vitigno: "Pinot nero 70%, Chardonnay 30%",
    parcelle: ["bric-cerreto", "ciabot-d-la-rosa"],
    vinificazione: "Vendemmia a fine agosto in cassette da 18 kg. Seconda fermentazione in bottiglia.",
    affinamento: "40 mesi sui lieviti, sboccatura a mano a marzo 2025, nessuno zucchero aggiunto.",
    gradazione: "12% vol",
    temperatura: "6 – 8 °C",
    abbinamenti: ["Fritto misto alla piemontese", "Crudo di Fassona", "Ostriche", "Grana a lunga stagionatura"],
    note: {
      vista: "Oro pallido, perlage fine e continuo.",
      naso: "Crosta di pane, agrumi, nocciola.",
      bocca: "Secco e verticale, bolla cremosa.",
    },
    riga: "Il vino più giovane della cascina, da viti piantate nel 2011.",
    prezzo: 2800,
    bottiglie: 2100,
    vetro: "#1E2A1A",
    capsula: "#F2EBDD",
    colore: "#E9D89A",
    tinta: "#E7E0CC",
    suTinta: "inchiostro",
    righe: ["Metodo", "classico"],
    ritaglio: RITAGLI["metodo"],
  },
];

export const vinoDa = (slug: string) => VINI.find((v) => v.slug === slug);

/** L'ordine in cui si assaggiano: bolle, bianco, rosso chiaro, poi i rossi più pieni. È l'ordine della home. */
export const ORDINE_DI_ASSAGGIO = ["metodo-classico", "cortese", "grignolino", "dolcetto", "barbera-d-asti", "barbera-superiore"];
export const VINI_IN_ORDINE: Vino[] = ORDINE_DI_ASSAGGIO.map((s) => VINI.find((v) => v.slug === s)!);
