// La linea Tempo Perso: cinque orologi inventati, prezzi finali IVA inclusa.
export type Orologio = {
  slug: string;
  nome: string;
  riga: string; // frase di apertura
  descrizione: string;
  prezzo: number; // euro
  diametro: number; // mm
  spessore: number; // mm
  cassa: string;
  movimento: string;
  calibro: string;
  riserva: number; // ore
  impermeabilita: string;
  vetro: string;
  cinturinoBase: string;
  quadrante: string;
  // colori per il modello 3D (solo palette)
  tono: "acciaio" | "sabbiato";
  pulsanti?: boolean;
  corona: "zigrinata" | "cipolla";
  // scala del quadrante nella texture (0–1): quanta parte del ritaglio è la cassa
  scalaQuadrante: number;
  // posizione dei piccoli secondi per la lente (frazioni del ritaglio frontale)
  pezzi: number; // pezzi al mese
  centroX: number; // centro della cassa nel ritaglio frontale (frazione della larghezza)
  ansa: number; // larghezza del cinturino rispetto al ritaglio
};

export const OROLOGI: Orologio[] = [
  {
    slug: "nebbia",
    nome: "Nebbia",
    riga: "Il più sottile. Si carica a mano ogni mattina, come si faceva.",
    descrizione:
      "Quadrante avorio smaltato a fuoco, lancette a foglia in acciaio azzurrato alla fiamma sul nostro banco, piccoli secondi a ore 6. Per chi vuole sentire la corona sotto le dita.",
    prezzo: 890,
    diametro: 36,
    spessore: 8.9,
    cassa: "Acciaio 316L lucido e satinato",
    movimento: "Meccanico a carica manuale",
    calibro: "TP-01, base svizzera, 17 rubini",
    riserva: 42,
    impermeabilita: "3 atm (spruzzi)",
    vetro: "Zaffiro bombato, antiriflesso interno",
    cinturinoBase: "Pelle di vitello, 18 mm",
    quadrante: "Avorio smaltato",
    tono: "acciaio",
    corona: "zigrinata",
    scalaQuadrante: 0.94,
    pezzi: 6,
    centroX: 0.489,
    ansa: 0.45,
  },
  {
    slug: "tanaro",
    nome: "Tanaro",
    riga: "Nero come l'acqua del fiume di sera. Automatico, da tutti i giorni.",
    descrizione:
      "Quadrante nero soleil, indici e lancette dauphine in ottone spazzolato a mano. Rotore decorato a perlage, visibile dal fondello in zaffiro.",
    prezzo: 1190,
    diametro: 38,
    spessore: 10.4,
    cassa: "Acciaio 316L satinato, smussi lucidi",
    movimento: "Meccanico automatico",
    calibro: "TP-21, base svizzera, 25 rubini",
    riserva: 56,
    impermeabilita: "5 atm",
    vetro: "Zaffiro piatto, antiriflesso",
    cinturinoBase: "Pelle di vitello, 20 mm",
    quadrante: "Nero soleil",
    tono: "acciaio",
    corona: "zigrinata",
    scalaQuadrante: 0.95,
    pezzi: 5,
    centroX: 0.471,
    ansa: 0.43,
  },
  {
    slug: "bormida",
    nome: "Bormida",
    riga: "Robusto, leggibile, sabbiato. Fatto per stare fuori.",
    descrizione:
      "Cassa sabbiata opaca, corona a cipolla grande per i guanti, quadrante granulato grigio con lancette a spada e luminescente color crema.",
    prezzo: 1290,
    diametro: 40,
    spessore: 11.2,
    cassa: "Acciaio 316L microsabbiato",
    movimento: "Meccanico automatico",
    calibro: "TP-21, base svizzera, 25 rubini",
    riserva: 56,
    impermeabilita: "10 atm",
    vetro: "Zaffiro piatto, antiriflesso",
    cinturinoBase: "Camoscio, 20 mm",
    quadrante: "Grigio granulato",
    tono: "sabbiato",
    corona: "cipolla",
    scalaQuadrante: 0.93,
    pezzi: 4,
    centroX: 0.457,
    ansa: 0.4,
  },
  {
    slug: "cittadella",
    nome: "Cittadella",
    riga: "Il quadrante guilloché inciso a mano, raggio dopo raggio.",
    descrizione:
      "Quadrante in ottone champagne con il motivo a raggiera inciso al tornio a ghigliottina, piccoli secondi a cerchi concentrici, cassa lucida a gradino. Ne facciamo tre al mese.",
    prezzo: 1690,
    diametro: 39,
    spessore: 9.6,
    cassa: "Acciaio 316L lucido, lunetta a gradino",
    movimento: "Meccanico automatico, piccoli secondi",
    calibro: "TP-24, base svizzera, 26 rubini",
    riserva: 60,
    impermeabilita: "5 atm",
    vetro: "Zaffiro bombato, antiriflesso interno",
    cinturinoBase: "Pelle di vitello, 20 mm",
    quadrante: "Ottone guilloché",
    tono: "acciaio",
    corona: "zigrinata",
    scalaQuadrante: 0.84,
    pezzi: 3,
    centroX: 0.483,
    ansa: 0.43,
  },
  {
    slug: "marengo",
    nome: "Marengo",
    riga: "Il cronografo a carica manuale. Due contatori, nessuna fretta.",
    descrizione:
      "Cronografo a ruota a colonne, quadrante avorio con contatori neri incassati (il classico panda), pulsanti tondi. Si ferma il tempo con un click che si sente.",
    prezzo: 2400,
    diametro: 41,
    spessore: 13.1,
    cassa: "Acciaio 316L satinato e lucido",
    movimento: "Cronografo meccanico a carica manuale",
    calibro: "TP-C3, ruota a colonne, 21 rubini",
    riserva: 48,
    impermeabilita: "5 atm",
    vetro: "Zaffiro bombato, antiriflesso",
    cinturinoBase: "Bracciale in acciaio, 20 mm",
    quadrante: "Avorio panda",
    tono: "acciaio",
    pulsanti: true,
    corona: "zigrinata",
    scalaQuadrante: 0.95,
    pezzi: 2,
    centroX: 0.472,
    ansa: 0.42,
  },
];

export const trovaOrologio = (slug: string) => OROLOGI.find((o) => o.slug === slug);

// Cinturini: materiale × colore. I colori sono toni di cuoio reale, mostrati sulla foto.
export type Materiale = "pelle" | "camoscio" | "acciaio";
export const MATERIALI: { id: Materiale; nome: string; nota: string; extra: number }[] = [
  { id: "pelle", nome: "Pelle", nota: "Vitello conciato al vegetale, cucito a mano", extra: 0 },
  { id: "camoscio", nome: "Camoscio", nota: "Morbido dal primo giorno, fodera in pelle", extra: 0 },
  { id: "acciaio", nome: "Acciaio", nota: "Bracciale a tre maglie, chiusura deployante", extra: 240 },
];
export const COLORI: Record<Materiale, { id: string; nome: string; tinta: string }[]> = {
  pelle: [
    { id: "nero", nome: "Nero", tinta: "#1d1b1a" },
    { id: "moro", nome: "Testa di moro", tinta: "#4a3223" },
    { id: "cuoio", nome: "Cuoio", tinta: "#8a5a34" },
    { id: "avorio", nome: "Avorio", tinta: "#e9e1d2" },
  ],
  camoscio: [
    { id: "fumo", nome: "Fumo", tinta: "#5d5b57" },
    { id: "tabacco", nome: "Tabacco", tinta: "#7a5638" },
    { id: "sabbia", nome: "Sabbia", tinta: "#b7a27f" },
    { id: "notte", nome: "Notte", tinta: "#24252a" },
  ],
  acciaio: [
    { id: "satinato", nome: "Satinato", tinta: "#d8d8d8" },
    { id: "lucido", nome: "Lucido", tinta: "#f4f4f4" },
    { id: "brunito", nome: "Brunito", tinta: "#6c6c70" },
    { id: "ottone", nome: "Ottonato", tinta: "#d9c391" },
  ],
};

export const INCISIONE_MAX = 20;
export const PREZZO_INCISIONE = 0; // inclusa
