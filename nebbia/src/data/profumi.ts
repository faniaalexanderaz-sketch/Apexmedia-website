// Tutti i contenuti dei profumi. Attività inventata: nessuna recensione, nessun numero di clienti.

export type Formato = "50" | "100" | "2";

export const FORMATI: { id: Formato; nome: string; prezzo: number; nota: string }[] = [
  { id: "50", nome: "50 ml", prezzo: 9500, nota: "Il flacone da portare con sé" },
  { id: "100", nome: "100 ml", prezzo: 14000, nota: "Per chi lo ha già scelto" },
  { id: "2", nome: "Campioncino 2 ml", prezzo: 600, nota: "Circa 25 spruzzi, per provarlo" },
];

export type Profumo = {
  slug: string;
  nome: string;
  numero: string; // capitolo del libretto
  luogo: string;
  ora: string;
  frase: string;
  racconto: string[];
  note: { testa: string[]; cuore: string[]; fondo: string[] };
  intensita: 1 | 2 | 3 | 4 | 5;
  durata: string;
  abbinaA: string[];
  tono: string; // colore del liquido, solo per l'ombra del flacone
};

export const PROFUMI: Profumo[] = [
  {
    slug: "prima-nebbia",
    nome: "Prima Nebbia",
    numero: "I",
    luogo: "La pianura fuori città",
    ora: "alle sette di un martedì di novembre",
    frase: "Il primo giorno dell'anno in cui la pianura sparisce.",
    racconto: [
      "Si esce di casa e i campi non ci sono più. Restano i pali della luce, uno ogni tanto, e un odore di terra fredda che non si sente in nessun altro mese.",
      "È il profumo da cui è partito tutto: morbido, vicino alla pelle, quasi un silenzio.",
    ],
    note: { testa: ["aldeidi", "pera acerba"], cuore: ["iris", "riso"], fondo: ["muschio bianco", "terra bagnata"] },
    intensita: 2,
    durata: "6–8 ore",
    abbinaA: ["brina", "argine"],
    tono: "#cfcdc6",
  },
  {
    slug: "cittadella",
    nome: "Cittadella",
    numero: "II",
    luogo: "I bastioni della Cittadella",
    ora: "nel primo pomeriggio, dentro le mura",
    frase: "Pietra che non si asciuga mai del tutto.",
    racconto: [
      "Dentro i bastioni l'aria è più fresca che fuori. I mattoni tengono l'umidità della notte e la restituiscono piano, insieme a un odore di polvere e di legno vecchio delle porte.",
      "Un profumo asciutto e serio, che dura fino a sera.",
    ],
    note: { testa: ["pepe nero", "menta secca"], cuore: ["pietra bagnata", "incenso"], fondo: ["cedro", "cuoio"] },
    intensita: 4,
    durata: "oltre 10 ore",
    abbinaA: ["feltro", "prima-nebbia"],
    tono: "#a7a59f",
  },
  {
    slug: "argine",
    nome: "Argine",
    numero: "III",
    luogo: "L'argine del Tanaro",
    ora: "all'alba, quando l'erba è ancora piegata dall'acqua",
    frase: "Il fiume non si vede, ma si sente.",
    racconto: [
      "Sopra l'argine si cammina in fila, il fiume a sinistra, i pioppi a destra. L'erba bagna le scarpe, le foglie cadute sanno di ferro e di verde.",
      "Fresco e minerale, con un fondo di legno umido che resta addosso.",
    ],
    note: { testa: ["foglie bagnate", "bergamotto"], cuore: ["vetiver", "giunco"], fondo: ["muschio di quercia", "legno bagnato"] },
    intensita: 3,
    durata: "7–9 ore",
    abbinaA: ["prima-nebbia", "sabato"],
    tono: "#a9ad86",
  },
  {
    slug: "feltro",
    nome: "Feltro",
    numero: "IV",
    luogo: "Il quartiere delle vecchie fabbriche di cappelli",
    ora: "a fine giornata, quando si accendono i lampioni",
    frase: "Vapore, lana pressata e un tabacco biondo.",
    racconto: [
      "Il quartiere dove per un secolo si sono fatti cappelli ha ancora i muri delle fabbriche. Ci si immagina il vapore delle presse e il feltro caldo appena tolto dalla forma.",
      "Il più avvolgente dei sei: violetta, tabacco e una dolcezza di fava tonka.",
    ],
    note: { testa: ["violetta", "cardamomo"], cuore: ["feltro", "tabacco biondo"], fondo: ["fava tonka", "ambra"] },
    intensita: 4,
    durata: "oltre 10 ore",
    abbinaA: ["cittadella", "brina"],
    tono: "#8c5a33",
  },
  {
    slug: "sabato",
    nome: "Sabato",
    numero: "V",
    luogo: "Il mercato di piazza Garibaldi",
    ora: "il sabato mattina, tra i banchi",
    frase: "Arance sbucciate, basilico, carta da pacchi.",
    racconto: [
      "Il sabato la piazza si riempie di banchi. Qualcuno sbuccia un'arancia per farla assaggiare, c'è il basilico nelle cassette e il fieno sotto le uova.",
      "Il più luminoso della collezione: agrumi, erbe e un fondo leggero di carta.",
    ],
    note: { testa: ["buccia d'arancia", "finocchio selvatico"], cuore: ["basilico", "fieno"], fondo: ["carta", "muschio"] },
    intensita: 2,
    durata: "5–7 ore",
    abbinaA: ["argine", "prima-nebbia"],
    tono: "#d8c46a",
  },
  {
    slug: "brina",
    nome: "Brina",
    numero: "VI",
    luogo: "I campi gelati di dicembre",
    ora: "alle sei, prima del sole",
    frase: "Il respiro che si vede.",
    racconto: [
      "A dicembre la nebbia si posa sui campi e diventa brina: ogni filo d'erba bianco, il terreno che scricchiola. Fa freddo, ma è un freddo pulito.",
      "Ginepro, pera fredda e legni chiari. Si porta bene anche d'estate.",
    ],
    note: { testa: ["ginepro", "pera fredda"], cuore: ["neve", "fiori d'arancio"], fondo: ["legni chiari", "ambretta"] },
    intensita: 3,
    durata: "6–8 ore",
    abbinaA: ["prima-nebbia", "feltro"],
    tono: "#c9d2d6",
  },
];

export const SET_CAMPIONI = {
  id: "set-campioni",
  nome: "Set dei sei campioncini",
  prezzo: 2400,
  descrizione: "Sei fialette da 2 ml, una per profumo, in una scatola di cartone grigio.",
  scalabile: "I 24 € tornano indietro: nella scatola c'è un codice che li scala dal primo flacone che compri.",
};

export function trovaProfumo(slug: string) {
  return PROFUMI.find((p) => p.slug === slug);
}
