// Le otto parcelle della cascina (14 ettari in tutto).
// La forma sulla mappa nasce dalle colline in `src/lib/terreno.ts`: ogni parcella è una fetta di
// versante tra due quote, vista dalla cima della sua collina (angoli in gradi: 0 = est, 90 = sud).

export type Parcella = {
  id: string;
  nome: string;
  /** come la chiamano in cascina */
  detto?: string;
  vitigno: string;
  vino: string;
  ettari: number;
  esposizione: string;
  quota: [number, number];
  impianto: number;
  terreno: string;
  allevamento: string;
  nota: string;
  collina: "valbrina" | "cerreto" | "sanlorenzo";
  angoli: [number, number];
};

export const PARCELLE: Parcella[] = [
  {
    id: "bricco-del-pozzo",
    nome: "Bricco del Pozzo",
    detto: "'l Bric",
    vitigno: "Barbera",
    vino: "barbera-superiore",
    ettari: 2.1,
    esposizione: "Sud",
    quota: [295, 330],
    impianto: 1958,
    terreno: "Marne calcaree bianche, il «tufo» del Casalese",
    allevamento: "Guyot, 4.200 ceppi/ha",
    nota: "In cima c'è ancora il pozzo di pietra che dà il nome alla vigna. Le viti le ha piantate il nonno Giovanni.",
    collina: "valbrina",
    angoli: [58, 118],
  },
  {
    id: "sori-valbrina",
    nome: "Sorì Valbrina",
    vitigno: "Barbera",
    vino: "barbera-d-asti",
    ettari: 2.4,
    esposizione: "Sud-ovest",
    quota: [265, 300],
    impianto: 1979,
    terreno: "Marne sabbiose",
    allevamento: "Guyot, 4.500 ceppi/ha",
    nota: "«Sorì» in dialetto è il versante dove la neve si scioglie per prima.",
    collina: "valbrina",
    angoli: [122, 162],
  },
  {
    id: "ca-d-rat",
    nome: "Ca' d'Rat",
    vitigno: "Barbera",
    vino: "barbera-d-asti",
    ettari: 1.6,
    esposizione: "Ovest",
    quota: [250, 285],
    impianto: 1997,
    terreno: "Argille con vene di sabbia",
    allevamento: "Guyot, 4.800 ceppi/ha",
    nota: "Prende il nome da un casotto di attrezzi, crollato negli anni Settanta. Vendemmiamo qui per ultimi.",
    collina: "valbrina",
    angoli: [166, 204],
  },
  {
    id: "costa-bianca",
    nome: "Costa Bianca",
    vitigno: "Cortese",
    vino: "cortese",
    ettari: 1.5,
    esposizione: "Nord-est",
    quota: [262, 300],
    impianto: 2004,
    terreno: "Marne bianche, molto calcaree",
    allevamento: "Guyot, 5.000 ceppi/ha",
    nota: "D'estate il sole arriva solo al mattino: per il Cortese è un vantaggio, l'uva tiene l'acidità.",
    collina: "cerreto",
    angoli: [304, 352],
  },
  {
    id: "valle-dei-merli",
    nome: "Valle dei Merli",
    detto: "la Val",
    vitigno: "Dolcetto",
    vino: "dolcetto",
    ettari: 1.7,
    esposizione: "Est",
    quota: [236, 270],
    impianto: 1988,
    terreno: "Argilla e limo",
    allevamento: "Guyot, 4.500 ceppi/ha",
    nota: "La vigna più bassa, vicino al rio. I merli arrivano a settembre: per questo vendemmiamo il Dolcetto per primo.",
    collina: "valbrina",
    angoli: [4, 46],
  },
  {
    id: "ronchi-san-lorenzo",
    nome: "Ronchi di San Lorenzo",
    vitigno: "Grignolino",
    vino: "grignolino",
    ettari: 1.9,
    esposizione: "Sud-est",
    quota: [250, 288],
    impianto: 1971,
    terreno: "Sabbie calcaree sciolte",
    allevamento: "Guyot, 4.200 ceppi/ha",
    nota: "Il Grignolino vuole terra povera e sabbiosa: qui le radici scendono anche per sei metri.",
    collina: "sanlorenzo",
    angoli: [28, 92],
  },
  {
    id: "bric-cerreto",
    nome: "Bric Cerreto",
    vitigno: "Pinot nero",
    vino: "metodo-classico",
    ettari: 1.3,
    esposizione: "Nord",
    quota: [302, 338],
    impianto: 2011,
    terreno: "Marne compatte",
    allevamento: "Guyot, 5.500 ceppi/ha",
    nota: "Il punto più alto della cascina. Lucia l'ha piantato contro il parere di tutti: troppo fresco per la Barbera, giusto per le bolle.",
    collina: "cerreto",
    angoli: [240, 300],
  },
  {
    id: "ciabot-d-la-rosa",
    nome: "Ciabot d'la Rosa",
    vitigno: "Chardonnay",
    vino: "metodo-classico",
    ettari: 1.5,
    esposizione: "Nord-ovest",
    quota: [282, 318],
    impianto: 2012,
    terreno: "Marne e arenarie",
    allevamento: "Guyot, 5.500 ceppi/ha",
    nota: "Il ciabot è il casotto in fondo al filare. La rosa in testa ai filari avvisa prima della vite se arriva l'oidio.",
    collina: "cerreto",
    angoli: [192, 236],
  },
];

export const parcellaDa = (id: string) => PARCELLE.find((p) => p.id === id);
