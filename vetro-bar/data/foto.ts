// Foto del sito. Ritagli (sfondo trasparente) in public/img/ritagli: generati con Higgsfield e scontornati,
// prompt in CREDITS.md. Foto degli ambienti: Unsplash. Quelle di notte sono in bicromia verde bottiglia + ambra
// (file *-verde.webp), così il viola delle luci da club non entra nel sito.
export type Foto = { src: string; alt: string };
export type FotoDoppia = { giorno: Foto; notte: Foto };
export type Ritaglio = Foto & { w: number; h: number };

export const RITAGLI = {
  cappuccino: { src: "/img/ritagli/cappuccino.webp", w: 1652, h: 1357, alt: "Cappuccino in tazza bianca con la foglia disegnata nella schiuma" },
  cornetto: { src: "/img/ritagli/cornetto.webp", w: 1652, h: 1120, alt: "Cornetto sfogliato con zucchero a velo" },
  insalatona: { src: "/img/ritagli/insalatona.webp", w: 1416, h: 1384, alt: "Insalatona vista dall'alto: pomodorini, avocado, ceci, cavolo viola, ravanello e zucca" },
  spritz: { src: "/img/ritagli/spritz.webp", w: 960, h: 1652, alt: "Spritz nel calice con ghiaccio e mezza fetta d'arancia" },
  negroni: { src: "/img/ritagli/negroni.webp", w: 1280, h: 1563, alt: "Negroni nel tumbler con un cubo di ghiaccio e scorza d'arancia" },
  coppa: { src: "/img/ritagli/coppa.webp", w: 1163, h: 1652, alt: "Cocktail bianco con la schiuma in una coppa a stelo" },
  highball: { src: "/img/ritagli/highball.webp", w: 825, h: 1652, alt: "Long drink rosa al pompelmo con rosmarino in un bicchiere alto" },
} satisfies Record<string, Ritaglio>;

export const FOTO_PRENOTA: FotoDoppia = {
  giorno: { src: "/img/giorno-aperitivo.webp", alt: "Due spritz visti dall'alto, con ghiaccio, rosmarino e arancia essiccata" },
  notte: { src: "/img/notte-cocktail-verde.webp", alt: "Una fila di cocktail sul bancone, davanti alle bottiglie" },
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
      notte: { src: "/img/notte-bancone-verde.webp", alt: "Il barman versa un cocktail nel bicchiere sul bancone" },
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
      notte: { src: "/img/notte-cortile-verde.webp", alt: "Una palla a specchi appesa tra le piante del cortile, di notte" },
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
      notte: { src: "/img/notte-pista-verde.webp", alt: "La pista piena sotto le luci" },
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
      notte: { src: "/img/notte-console-verde.webp", alt: "Il mixer del DJ con le luci accese" },
    },
  },
];
