import type { IdPiano } from "./palazzo";

export type Inquadratura = {
  /** Nome della foto in src/lib/foto.json */
  foto: string;
  /** "Ingresso", "Letto", "Finestra" */
  quadro: string;
  /** Il dettaglio che si nota in quella inquadratura. */
  dettaglio: string;
};

export type Camera = {
  id: string; // numero sulla porta
  slug: string;
  nome: string; // in corsivo
  piano: IdPiano;
  categoria: "Classica" | "Affrescata" | "Suite";
  mq: number;
  letto: string;
  vista: string;
  /** Una riga che dice perché scegliere proprio questa. */
  segno: string;
  descrizione: string;
  /** Prezzo base per notte per 2 adulti, colazione inclusa, in euro. */
  base: number;
  /** Persone in tutto (adulti + bambini dai 3 anni). */
  capienza: number;
  culla: boolean;
  dotazioni: string[];
  inquadrature: [Inquadratura, Inquadratura, Inquadratura];
};

const q = (id: string, a: string, b: string, c: string): Camera["inquadrature"] => [
  { foto: `camera-${id}-a`, quadro: "Ingresso", dettaglio: a },
  { foto: `camera-${id}-b`, quadro: "Letto", dettaglio: b },
  { foto: `camera-${id}-c`, quadro: "Finestra", dettaglio: c },
];

const BASE = ["Colazione in cortile", "Wi-Fi", "Aria condizionata silenziosa", "Bagno con doccia a pioggia", "Lenzuola di lino"];

export const CAMERE: Camera[] = [
  {
    id: "101",
    slug: "la-tessitrice",
    nome: "La Tessitrice",
    piano: "1",
    categoria: "Classica",
    mq: 18,
    letto: "Matrimoniale in ferro battuto, 160 cm",
    vista: "Via Plana",
    segno: "Il letto in ferro battuto con la testiera a volute.",
    descrizione:
      "Era la stanza del laboratorio di cucito della casa: è rimasto il tavolino con i rocchetti. Letto in ferro battuto, parquet a spina di pesce, la luce del mattino che entra di taglio dalla via.",
    base: 128,
    capienza: 2,
    culla: true,
    dotazioni: BASE,
    inquadrature: q(
      "101",
      "Dalla porta: il parquet a spina di pesce del 1890, mai levigato a fondo.",
      "La testiera a volute e il tavolino da cucito con i rocchetti.",
      "Persiane verdi sulla via, il gancio per il cappotto accanto.",
    ),
  },
  {
    id: "102",
    slug: "il-notaio",
    nome: "Il Notaio",
    piano: "1",
    categoria: "Classica",
    mq: 16,
    letto: "Matrimoniale, 160 cm",
    vista: "Via Plana, con ringhiera",
    segno: "Lo scrittoio in noce con il piano in pelle verde.",
    descrizione:
      "Per chi viene ad Alessandria a lavorare: uno scrittoio vero, in noce con il piano in pelle, una lampada d'ottone e una piccola libreria. Pavimento in cotto, coperta di lana verde.",
    base: 118,
    capienza: 2,
    culla: false,
    dotazioni: [...BASE, "Scrittoio con lampada"],
    inquadrature: q(
      "102",
      "Lo scrittoio sotto la finestra e la coperta di lana verde.",
      "La pelle verde consumata, la lampada d'ottone accesa.",
      "La ringhiera sulla via e i libri lasciati dagli ospiti.",
    ),
  },
  {
    id: "103",
    slug: "la-cortina",
    nome: "La Cortina",
    piano: "1",
    categoria: "Classica",
    mq: 20,
    letto: "Matrimoniale, 160 cm · letto aggiunto",
    vista: "Cortile interno",
    segno: "La portafinestra ad arco sul cortile.",
    descrizione:
      "La camera più silenziosa del piano: guarda il cortile da una portafinestra ad arco con le tende di lino. C'è una poltrona di velluto verde per leggere il giornale che ti lasciamo fuori dalla porta.",
    base: 138,
    capienza: 3,
    culla: true,
    dotazioni: [...BASE, "Giornale al mattino"],
    inquadrature: q(
      "103",
      "La portafinestra ad arco e le tende di lino che si muovono.",
      "La poltrona di velluto verde con il giornale del mattino.",
      "Il cortile visto dall'alto, tra le tende.",
    ),
  },
  {
    id: "104",
    slug: "il-gelso",
    nome: "Il Gelso",
    piano: "1",
    categoria: "Classica",
    mq: 19,
    letto: "Matrimoniale in castagno, 160 cm · letto aggiunto",
    vista: "Il gelso del cortile",
    segno: "La graniglia originale e il ramo del gelso alla finestra.",
    descrizione:
      "Il pavimento in graniglia è quello del 1871, con il disegno un po' consumato dove si cammina di più. Dalla finestra entra il ramo del gelso del cortile: a giugno si può allungare la mano.",
    base: 132,
    capienza: 3,
    culla: true,
    dotazioni: BASE,
    inquadrature: q(
      "104",
      "La graniglia ocra e verde, consumata davanti al letto.",
      "Il letto in castagno visto da terra, sopra il disegno delle cementine.",
      "Il gelso alla finestra e la poltroncina di vimini.",
    ),
  },
  {
    id: "105",
    slug: "la-ringhiera",
    nome: "La Ringhiera",
    piano: "1",
    categoria: "Classica",
    mq: 14,
    letto: "Alla francese, 140 cm",
    vista: "Balconcino su Via Plana",
    segno: "Il balconcino in ferro sulla via.",
    descrizione:
      "La più piccola, la più cercata da chi viaggia da solo: una portafinestra che si apre su un balconcino in ferro battuto, le facciate color ocra di fronte e i gerani dei vicini.",
    base: 108,
    capienza: 2,
    culla: false,
    dotazioni: BASE,
    inquadrature: q(
      "105",
      "Il cotto, il letto alla francese e la portafinestra spalancata.",
      "Il lino stropicciato e l'applique d'ottone accesa.",
      "Il balconcino in ferro e le facciate ocra di fronte.",
    ),
  },
  {
    id: "201",
    slug: "il-cielo",
    nome: "Il Cielo",
    piano: "2",
    categoria: "Affrescata",
    mq: 24,
    letto: "Matrimoniale in ferro battuto, 160 cm",
    vista: "Via Plana",
    segno: "Il soffitto dipinto a cielo con le nuvole.",
    descrizione:
      "Sopra il letto c'è un cielo dipinto nel 1871, con le nuvole e una cornice a girali. La crepa che lo attraversa l'abbiamo lasciata: il restauratore ha detto che fa parte del cielo.",
    base: 178,
    capienza: 2,
    culla: true,
    dotazioni: [...BASE, "Soffitto affrescato"],
    inquadrature: q(
      "201",
      "Il cielo del 1871 con la sua crepa, visto dalla porta.",
      "Il letto in ferro e la lampada d'ottone, un angolo di nuvole.",
      "Le strisce di sole che le persiane disegnano sul parquet.",
    ),
  },
  {
    id: "202",
    slug: "le-rondini",
    nome: "Le Rondini",
    piano: "2",
    categoria: "Affrescata",
    mq: 22,
    letto: "Matrimoniale, 160 cm, testiera in lino",
    vista: "Cortile interno",
    segno: "Le rondini dipinte che volano sul soffitto.",
    descrizione:
      "Undici rondini dipinte su un fondo color ocra, chiuse da una greca. Sotto, una testiera imbottita in lino, un comò con il piano di marmo e una lampada a sospensione d'ottone.",
    base: 168,
    capienza: 2,
    culla: true,
    dotazioni: [...BASE, "Soffitto affrescato"],
    inquadrature: q(
      "202",
      "La greca e le rondini, con la sospensione d'ottone.",
      "La testiera in lino sotto il volo delle rondini.",
      "Il comò di marmo con i fiori del giorno.",
    ),
  },
  {
    id: "203",
    slug: "il-pergolato",
    nome: "Il Pergolato",
    piano: "2",
    categoria: "Affrescata",
    mq: 26,
    letto: "Matrimoniale, 160 cm · letto aggiunto",
    vista: "Tetti verso il Duomo",
    segno: "La volta dipinta a pergolato di vite.",
    descrizione:
      "Una volta a padiglione dipinta come un pergolato: tralci, foglie e un cielo chiaro in mezzo. Un grande armadio in rovere, il copriletto verde salvia, il pavimento in cotto con un vecchio tappeto.",
    base: 186,
    capienza: 3,
    culla: true,
    dotazioni: [...BASE, "Soffitto affrescato"],
    inquadrature: q(
      "203",
      "La volta a pergolato che scende negli angoli.",
      "Il copriletto verde salvia sotto le foglie dipinte.",
      "La finestra accanto all'armadio in rovere.",
    ),
  },
  {
    id: "204",
    slug: "la-vasca",
    nome: "La Vasca",
    piano: "2",
    categoria: "Affrescata",
    mq: 28,
    letto: "Matrimoniale, 160 cm",
    vista: "Via Plana",
    segno: "La vasca in ghisa sotto la finestra.",
    descrizione:
      "La vasca in ghisa con i piedi a zampa sta sotto la finestra, in camera, dove arriva il sole del mattino. Sul soffitto ghirlande di fiori e nastri. Il bagno con la doccia è dietro la porta di legno.",
    base: 198,
    capienza: 2,
    culla: false,
    dotazioni: [...BASE, "Vasca in ghisa in camera", "Soffitto affrescato"],
    inquadrature: q(
      "204",
      "La vasca in ghisa al sole, il letto più in là.",
      "Il lino sul letto e le ghirlande dipinte in alto.",
      "La vasca sotto le persiane, l'asciugamano sullo sgabello.",
    ),
  },
  {
    id: "301",
    slug: "suite-dei-tetti",
    nome: "Suite dei Tetti",
    piano: "3",
    categoria: "Suite",
    mq: 38,
    letto: "Matrimoniale, 180 cm · divano letto",
    vista: "Tetti e comignoli",
    segno: "Le travi a vista e due finestre sui tetti.",
    descrizione:
      "Un soggiorno con il divano di lino e due poltrone di pelle, il letto sotto le travi di castagno e due finestre sui coppi del centro. Con il divano letto ci dormono in quattro.",
    base: 248,
    capienza: 4,
    culla: true,
    dotazioni: [...BASE, "Soggiorno", "Macchina per il caffè", "Divano letto"],
    inquadrature: q(
      "301",
      "Il soggiorno sotto le travi, le due finestre sui tetti.",
      "Il letto da 180 e la poltrona di pelle al bordo.",
      "I tetti di Alessandria dal divano.",
    ),
  },
  {
    id: "302",
    slug: "suite-della-terrazza",
    nome: "Suite della Terrazza",
    piano: "3",
    categoria: "Suite",
    mq: 34,
    letto: "Matrimoniale, 180 cm · letto aggiunto",
    vista: "Terrazza privata di 18 m²",
    segno: "La terrazza privata con i limoni.",
    descrizione:
      "La portafinestra si apre su 18 metri quadri di terrazza privata: limoni in vaso, due poltrone di vimini, il campanile in fondo. Dentro, un tavolo tondo in noce dove ti lasciamo la caraffa d'acqua.",
    base: 285,
    capienza: 3,
    culla: true,
    dotazioni: [...BASE, "Terrazza privata 18 m²", "Macchina per il caffè"],
    inquadrature: q(
      "302",
      "Dalla porta, dritto fino ai limoni della terrazza.",
      "Il tavolo in noce con la caraffa e il libro lasciato a metà.",
      "La portafinestra aperta e le poltrone di vimini.",
    ),
  },
  {
    id: "303",
    slug: "suite-del-camino",
    nome: "Suite del Camino",
    piano: "3",
    categoria: "Suite",
    mq: 42,
    letto: "A baldacchino in ferro, 180 cm",
    vista: "Cortile e tetti",
    segno: "Il camino di marmo e il letto a baldacchino.",
    descrizione:
      "La camera dei proprietari del palazzo: un camino di marmo bianco con lo specchio antico sopra, il letto a baldacchino in ferro con i veli di lino e una chaise longue di velluto verde.",
    base: 310,
    capienza: 2,
    culla: true,
    dotazioni: [...BASE, "Camino (da novembre a marzo)", "Macchina per il caffè"],
    inquadrature: q(
      "303",
      "Il camino e il baldacchino nella stessa luce.",
      "I veli di lino del baldacchino in ferro.",
      "Lo specchio antico sopra il camino, la finestra accanto.",
    ),
  },
];

export const cameraDaSlug = (slug: string) => CAMERE.find((c) => c.slug === slug);
export const cameraDaId = (id: string) => CAMERE.find((c) => c.id === id);
export const cameraDelPiano = (piano: IdPiano) => CAMERE.filter((c) => c.piano === piano);
