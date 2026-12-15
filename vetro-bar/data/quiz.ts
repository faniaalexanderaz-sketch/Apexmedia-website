// "Cosa bevo stasera?": tre domande, ogni risposta sposta i punti verso un cocktail del menu (id in menu.ts).

export type Risposta = { testo: string; punti: Record<string, number> };
export type Domanda = { domanda: string; risposte: [Risposta, Risposta] };

export const DOMANDE: Domanda[] = [
  {
    domanda: "Dolce o secco?",
    risposte: [
      { testo: "Dolce, senza vergogna", punti: { fucsia: 2, tanaro: 2, ultimo: 1 } },
      { testo: "Secco come il mio capo", punti: { crepa: 2, "spritz-rotto": 2, negroni: 1 } },
    ],
  },
  {
    domanda: "Forte o leggero?",
    risposte: [
      { testo: "Leggero, domani lavoro", punti: { "spritz-rotto": 2, tanaro: 1, analcolico: 1 } },
      { testo: "Forte, domani è domani", punti: { ultimo: 2, negroni: 2, crepa: 1, fucsia: 1 } },
    ],
  },
  {
    domanda: "Classico o strano?",
    risposte: [
      { testo: "Classico, non deludermi", punti: { negroni: 2, "spritz-rotto": 1, crepa: 1 } },
      { testo: "Strano, sorprendimi", punti: { ultimo: 2, fucsia: 2, tanaro: 2 } },
    ],
  },
];

/** Colore del drink nel bicchiere animato. */
export const COLORI: Record<string, string> = {
  crepa: "#E9B44C",
  tanaro: "#EDE7DA",
  ultimo: "#5A3020",
  "spritz-rotto": "#8E1E3A",
  fucsia: "#FF2E88",
  negroni: "#B3261E",
  analcolico: "#B9E07A",
};
