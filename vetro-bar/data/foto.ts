// Foto Unsplash (licenza Unsplash), ritagliate e compresse in public/img. Due set: Giorno e Notte.
export type Foto = { src: string; alt: string };
export type FotoDoppia = { giorno: Foto; notte: Foto };

export const FOTO_HERO: FotoDoppia = {
  giorno: { src: "/img/giorno-hero.webp", alt: "Cappuccino con la foglia disegnata nella schiuma e un cornetto sul bancone di legno" },
  notte: { src: "/img/notte-hero.webp", alt: "La mano del DJ sul mixer, nella luce viola e rossa della console" },
};

export const FOTO_PRENOTA: FotoDoppia = {
  giorno: { src: "/img/giorno-aperitivo.webp", alt: "Due spritz visti dall'alto, con ghiaccio, rosmarino e arancia essiccata" },
  notte: { src: "/img/notte-cocktail.webp", alt: "Una fila di cocktail sul bancone, davanti alle bottiglie illuminate" },
};

export type Ambiente = {
  id: string;
  nome: string;
  didascalia: { giorno: string; notte: string };
  foto: FotoDoppia;
};

export const AMBIENTI: Ambiente[] = [
  {
    id: "bancone",
    nome: "Il bancone",
    didascalia: {
      giorno: "Otto metri di legno. Il primo espresso esce alle 7:00, il cornetto è già lì dalle 6:40.",
      notte: "Due barman, tre file di bottiglie, nessuna attesa sopra i quattro minuti. Ci proviamo.",
    },
    foto: {
      giorno: { src: "/img/giorno-bancone.webp", alt: "Cappuccino e giornale sul bancone vicino alla vetrina" },
      notte: { src: "/img/notte-bancone.webp", alt: "Il barman versa un cocktail nel bicchiere, luce viola sul bancone" },
    },
  },
  {
    id: "cortile",
    nome: "Il cortile",
    didascalia: {
      giorno: "Dodici tavoli tra le piante. D'inverno c'è la stufa a fungo, d'estate l'ombra del glicine.",
      notte: "Il posto dove si parla. La palla a specchi l'ha portata un cliente nel 2019 e non se n'è più andata.",
    },
    foto: {
      giorno: { src: "/img/giorno-cortile.webp", alt: "Cortile interno con tavoli di legno, piante e lampade di vimini" },
      notte: { src: "/img/notte-cortile.webp", alt: "Una palla a specchi appesa tra le piante del cortile, di notte" },
    },
  },
  {
    id: "pista",
    nome: "La sala",
    didascalia: {
      giorno: "Di giorno è la sala con i tavoli di marmo. Il pranzo veloce si mangia qui, in 30 minuti.",
      notte: "Alle 23 spostiamo i tavoli. 140 persone, un impianto che si sente nello stomaco e non nelle orecchie.",
    },
    foto: {
      giorno: { src: "/img/giorno-sala.webp", alt: "La sala di giorno: bancone di marmo e sgabelli in fila" },
      notte: { src: "/img/notte-pista.webp", alt: "La pista piena sotto le luci blu" },
    },
  },
  {
    id: "console",
    nome: "La console",
    didascalia: {
      giorno: "Sotto le lampadine c'è un mobile chiuso a chiave. Il venerdì sera lo apriamo.",
      notte: "Due lettori, un mixer, un DJ diverso ogni sera. Le richieste si accettano, non sempre si suonano.",
    },
    foto: {
      giorno: { src: "/img/giorno-console.webp", alt: "Lampadine a filamento accese sopra le mensole delle bottiglie" },
      notte: { src: "/img/notte-console.webp", alt: "Il mixer del DJ illuminato di blu" },
    },
  },
];
