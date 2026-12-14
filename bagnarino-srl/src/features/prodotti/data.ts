/**
 * PRODOTTI (piano Plus) — catalogo Olivetti di Bagnarino.
 *
 * I testi vengono dal catalogo attuale del negozio, riscritti in modo chiaro: non
 * aggiungere caratteristiche che non sono qui. Tutti i prodotti partono con
 * `daVerificare: true` finché la titolare non conferma che li vende ancora: in locale e
 * nelle anteprime la card mostra il bollino "da confermare", sul sito pubblico no.
 *
 * Una card con `segnaposto` è un modello ancora da compilare: si vede solo in locale e
 * nelle anteprime. Il prezzo compare solo se c'è il campo `prezzo`.
 * Le foto stanno in public/prodotti/<slug>.webp (vedi scripts/prepara-foto.mjs).
 */

export type Categoria = "bn" | "colori" | "cassa";

export type Prodotto = {
  slug: string;
  nome: string;
  categoria: Categoria;
  formato?: "A4" | "A3";
  perChi: string;
  /** massimo 3 */
  puntiChiave: string[];
  schedaTecnica: string[];
  /** /prodotti/<slug>.webp */
  foto: string;
  inEvidenza?: boolean;
  prezzo?: string;
  /** true finché la cliente non conferma che lo vende ancora */
  daVerificare?: boolean;
  /** Modello ancora da compilare: il testo dice che cosa manca */
  segnaposto?: string;
};

export const CATEGORIE: { id: Categoria; filtro: string; etichetta: string }[] = [
  { id: "bn", filtro: "Multifunzione bianco e nero", etichetta: "Multifunzione bianco e nero" },
  { id: "colori", filtro: "Multifunzione a colori", etichetta: "Multifunzione a colori" },
  { id: "cassa", filtro: "Registratori di cassa", etichetta: "Registratore di cassa" },
];

const foto = (slug: string) => `/prodotti/${slug}.webp`;

const PER_CHI_GRANDI = "Per uffici e aziende con tanti documenti ogni giorno, che vogliono una macchina sola per copiare, stampare e scansionare.";
const schedaGrandi = (pagine: number) => [
  `Copia e stampa in A4 a ${pagine} pagine al minuto`,
  "Due alimentatori di documenti, alternativi tra loro",
  "Piattaforma software Java per l’integrazione in rete",
  "Pannello programmabile con schermo LCD da 8,5\"",
  "Stampa e scansione diretta da chiavetta USB",
  "Protocolli di rete avanzati per sicurezza e velocità",
  "Kit opzionale con filigrana per impedire copia e scansione di documenti riservati",
  "Consumabili a lunga durata per costi di gestione ridotti",
];

const PER_CHI_MEDI = "Per gruppi di lavoro piccoli e medi che cercano una macchina affidabile e ampliabile.";
const schedaMedi = (a4: number, a3: number) => [
  "Adatta a flussi di lavoro continui",
  "Prima copia in 5,7 secondi",
  `${a4} pagine al minuto in A4, ${a3} in A3`,
  "Cassetti da 300 fogli, gestione carta ampliabile",
  "Fronte-retro ed espansione di memoria fino a 1152 MB",
  "Stampante di rete PCL/PostScript di serie, risoluzione 600 dpi",
  "Scanner e fax di rete opzionali",
  "Componenti a lunga durata e materiali riciclabili",
];

export const PRODOTTI: Prodotto[] = [
  /* ---------------- Multifunzione bianco e nero ---------------- */
  {
    slug: "d-copia-5200mf",
    nome: "d-Copia 5200MF",
    categoria: "bn",
    formato: "A3",
    perChi: PER_CHI_GRANDI,
    puntiChiave: ["52 pagine/min", "Formato fino ad A3", "Schermo di controllo da 8,5\""],
    schedaTecnica: schedaGrandi(52),
    foto: foto("d-copia-5200mf"),
    inEvidenza: true,
    daVerificare: true,
  },
  {
    slug: "d-copia-4200mf",
    nome: "d-Copia 4200MF",
    categoria: "bn",
    formato: "A3",
    perChi: PER_CHI_GRANDI,
    puntiChiave: ["42 pagine/min", "Formato fino ad A3", "Schermo di controllo da 8,5\""],
    schedaTecnica: schedaGrandi(42),
    foto: foto("d-copia-4200mf"),
    daVerificare: true,
  },
  {
    slug: "d-copia-2200mf",
    nome: "d-Copia 2200MF",
    categoria: "bn",
    formato: "A3",
    perChi: PER_CHI_MEDI,
    puntiChiave: ["Prima copia in 5,7 secondi", "22 pagine/min in A4", "Stampante di rete di serie"],
    schedaTecnica: schedaMedi(22, 10),
    foto: foto("d-copia-2200mf"),
    daVerificare: true,
  },
  {
    slug: "d-copia-1800mf",
    nome: "d-Copia 1800MF",
    categoria: "bn",
    formato: "A3",
    perChi: PER_CHI_MEDI,
    puntiChiave: ["Prima copia in 5,7 secondi", "18 pagine/min in A4", "Stampante di rete di serie"],
    schedaTecnica: schedaMedi(18, 8),
    foto: foto("d-copia-1800mf"),
    daVerificare: true,
  },

  /* ------------------- Multifunzione a colori ------------------- */
  {
    slug: "d-color-mf220-mf280-mf360",
    nome: "d-Color MF220 · MF280 · MF360",
    categoria: "colori",
    formato: "A3",
    perChi: "Per uffici strutturati che stampano molto e vogliono colori di qualità e documenti protetti.",
    puntiChiave: ["Scanner fino a 70 originali/min", "Fino a 3.650 fogli di carta", "Formati fino ad A3"],
    schedaTecnica: [
      "Particolare attenzione alla sicurezza e alla protezione dei documenti",
      "Scanner ad alte prestazioni, fino a 70 originali al minuto",
      "Fax digitale e analogico, anche direttamente dal computer senza stampare",
      "Tutti i formati standard fino ad A3, più formati personalizzati",
      "Cassetti fino a 3.650 fogli",
      "Funzioni di risparmio energetico e materiali riciclabili",
    ],
    foto: foto("d-color-mf220-mf280-mf360"),
    inEvidenza: true,
    daVerificare: true,
  },
  {
    slug: "d-color-mf201plus-mf250-mf350",
    nome: "d-Color MF201plus · MF250 · MF350",
    categoria: "colori",
    formato: "A3",
    perChi: "Per uffici che vogliono stampe a colori di alta qualità in una macchina compatta.",
    puntiChiave: ["A3 a colori", "Ingombro compatto", "Pensata per uffici con esigenze avanzate"],
    schedaTecnica: [
      "Sistemi multifunzione A3 a colori compatti",
      "Alta qualità di stampa",
      "Numerose funzioni integrate per le esigenze di stampa a colori dell’ufficio",
    ],
    foto: foto("d-color-mf201plus-mf250-mf350"),
    daVerificare: true,
  },
  {
    slug: "d-color-mf3000",
    nome: "d-Color MF3000",
    categoria: "colori",
    formato: "A4",
    perChi: "Per piccoli uffici e negozi che vogliono copia, stampa, scansione e fax a colori in poco spazio.",
    puntiChiave: ["30 pagine/min a colori e in b/n", "Touch screen da 4,3\"", "Fino a 1.350 fogli"],
    schedaTecnica: [
      "Copia, stampa, scansione e fax di serie",
      "Dimensioni compatte, da scrivania",
      "Pannello touch screen orientabile da 4,3\"",
      "Scanner a colori da 30 originali al minuto",
      "30 pagine al minuto a colori e in bianco e nero, costanti anche in fronte-retro",
      "Capacità carta fino a 1.350 fogli, con due cassetti opzionali da 500",
      "Funzioni di sicurezza in locale e in rete",
      "Software per controllare la macchina e i costi di gestione",
      "Toner a polimeri che riduce il riscaldamento e i consumi",
    ],
    foto: foto("d-color-mf3000"),
    inEvidenza: true,
    daVerificare: true,
  },
  {
    // Ultimo modello della pagina attuale del sito: lì c'è solo il nome e una frase.
    slug: "d-color-mf3200",
    nome: "d-Color MF3200",
    categoria: "colori",
    perChi: "",
    puntiChiave: [],
    schedaTecnica: [],
    foto: foto("d-color-mf3200"),
    daVerificare: true,
    segnaposto:
      "modello d-Color MF3200, ultimo della pagina attuale: sul vecchio sito c’è solo «tecnologia LED a singolo passaggio, per gruppi di lavoro di medie dimensioni». Servono formato, per chi è e 3 punti chiave",
  },

  /* -------------------- Registratori di cassa -------------------- */
  {
    slug: "registratore-1",
    nome: "",
    categoria: "cassa",
    perChi: "",
    puntiChiave: [],
    schedaTecnica: [],
    foto: foto("registratori-di-cassa"),
    daVerificare: true,
    segnaposto: "modelli di registratori telematici venduti (1 di 2): nome, per chi è, 3 punti chiave, foto",
  },
  {
    slug: "registratore-2",
    nome: "",
    categoria: "cassa",
    perChi: "",
    puntiChiave: [],
    schedaTecnica: [],
    foto: foto("registratori-di-cassa"),
    daVerificare: true,
    segnaposto: "modelli di registratori telematici venduti (2 di 2): nome, per chi è, 3 punti chiave, foto",
  },
];

/** Sul sito pubblico i segnaposto non compaiono; in locale e nelle anteprime sì */
export const prodottiVisibili = (bozze: boolean) => PRODOTTI.filter((p) => bozze || !p.segnaposto);

/** Una categoria senza prodotti visibili non ha nemmeno il suo filtro */
export const categorieVisibili = (bozze: boolean) => {
  const visibili = prodottiVisibili(bozze);
  return CATEGORIE.filter((c) => visibili.some((p) => p.categoria === c.id));
};

export const prodottiInEvidenza = () => PRODOTTI.filter((p) => p.inEvidenza && !p.segnaposto).slice(0, 3);

/** MULTIFUNZIONE A COLORI · A3 */
export const etichettaProdotto = (p: Prodotto) => {
  const c = CATEGORIE.find((x) => x.id === p.categoria)!.etichetta;
  return p.formato ? `${c} · ${p.formato}` : c;
};

/** Porta al modulo "Richiamami" con il tipo già scelto e il modello già scritto */
export const linkInformazioni = (p: Prodotto) => {
  const tipo = p.categoria === "cassa" ? "registratore" : "stampante";
  return `/?tipo=${tipo}&modello=${encodeURIComponent(p.nome)}#richiamami`;
};

/** Consulenza generica dalla pagina Prodotti */
export const LINK_CONSULENZA = "/?tipo=stampante&consulenza=1#richiamami";
