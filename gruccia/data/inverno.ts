// I testi e le composizioni della home (attività NON reale: demo Apex Media).
// Collezione Inverno 2026-27: campagna in studio, capi appesi alla stanga.
// Prezzi, nomi e laboratori vengono SEMPRE da collezione.ts: qui ci sono solo testi e posizioni.

export type Ritaglio = { src: string; w: number; h: number };

/** Le due figure della campagna: ritagli a figura intera con la loro ombra a terra. */
export const FIGURE = {
  lei: {
    slug: "cappotto-scrivia",
    img: { src: "/img/ritagli/modella.webp", w: 776, h: 1700 } as Ritaglio,
    ombra: "/img/ritagli/modella-ombra.webp",
    alt: "Una modella cammina di profilo con il cappotto Scrivia a vestaglia color tabacco e pantaloni neri larghi",
  },
  lui: {
    slug: "cappotto-marengo",
    img: { src: "/img/ritagli/modello.webp", w: 736, h: 1690 } as Ritaglio,
    ombra: "/img/ritagli/modello-ombra.webp",
    alt: "Un modello in piedi con il cappotto Marengo doppiopetto color cammello, dolcevita grigio perla e pantaloni di flanella",
  },
};

export const CAMPAGNA = {
  nome: "GRUCCIA",
  riga: "Boutique di lusso in Corso Roma 112, Alessandria.",
  cosa: "Cappotti, sartoria e cashmere cuciti da sette laboratori italiani.",
  stagione: "Inverno 2026-27",
  azione: "Guardate la collezione",
};

/** Un capo appeso: quale capo e dove sta nella foto della stanga (frazioni della larghezza, da 0 a 1; gancio = centro della gruccia). */
export type Appeso = { slug: string; da: number; a: number; gancio: number };
export type Stanga = {
  id: string;
  titolo: string;
  /** Il fondale di carta dietro la stanga. */
  fondo: "avorio" | "tortora" | "rosso";
  /** Chi li cuce: chiavi di LABORATORI. */
  lab: string[];
  img: Ritaglio;
  alt: string;
  capi: Appeso[];
};

export const STANGHE: Stanga[] = [
  {
    id: "cappotti",
    fondo: "avorio",
    titolo: "Cappotti",
    lab: ["valcerrina", "caprile"],
    img: { src: "/img/ritagli/stanga-cappotti.webp", w: 2420, h: 1187 },
    alt: "Quattro cappotti appesi alle grucce di legno: cammello doppiopetto, antracite, tabacco a vestaglia e caban blu notte",
    capi: [
      { slug: "cappotto-marengo", da: 0, a: 0.25, gancio: 0.123 },
      { slug: "cappotto-bormida", da: 0.25, a: 0.5, gancio: 0.375 },
      { slug: "cappotto-scrivia", da: 0.5, a: 0.755, gancio: 0.626 },
      { slug: "cappotto-orba", da: 0.755, a: 1, gancio: 0.879 },
    ],
  },
  {
    id: "sartoria",
    fondo: "tortora",
    titolo: "Giacche, abiti e cashmere",
    lab: ["lanza", "caprile", "sesia"],
    img: { src: "/img/ritagli/stanga-sartoria.webp", w: 2400, h: 988 },
    alt: "Sei capi appesi: giacca di tweed, abito grigio fumo, blazer principe di Galles, cardigan cioccolato, dolcevita grigio perla e maglione avena",
    capi: [
      { slug: "giacca-tanaro", da: 0, a: 0.19, gancio: 0.110 },
      { slug: "abito-cittadella", da: 0.19, a: 0.345, gancio: 0.265 },
      { slug: "blazer-gagliaudo", da: 0.345, a: 0.5, gancio: 0.423 },
      { slug: "cardigan-fubine", da: 0.5, a: 0.655, gancio: 0.581 },
      { slug: "dolcevita-nebbia", da: 0.655, a: 0.805, gancio: 0.731 },
      { slug: "maglia-pietra", da: 0.805, a: 1, gancio: 0.882 },
    ],
  },
  {
    id: "camicie",
    fondo: "rosso",
    titolo: "Camicie, pantaloni e gonne",
    lab: ["morando", "ghiglione", "caprile"],
    img: { src: "/img/ritagli/stanga-camicie.webp", w: 2354, h: 1042 },
    alt: "Sei capi appesi: gilet a trecce écru, camicia bianca, camicia di seta crema, pantalone di flanella grigia, pantalone nero largo e gonna spigata",
    capi: [
      { slug: "gilet-piovera", da: 0, a: 0.17, gancio: 0.085 },
      { slug: "camicia-orti", da: 0.17, a: 0.33, gancio: 0.251 },
      { slug: "camicia-rovereto", da: 0.33, a: 0.5, gancio: 0.418 },
      { slug: "pantalone-spalto", da: 0.5, a: 0.665, gancio: 0.583 },
      { slug: "pantalone-valenza", da: 0.665, a: 0.825, gancio: 0.745 },
      { slug: "gonna-lobbi", da: 0.825, a: 1, gancio: 0.863 },
    ],
  },
];

/** Le due borse stanno sulla mensola, non sulla stanga. */
export const MENSOLA = {
  id: "pelletteria",
  titolo: "Pelletteria",
  lab: ["ardizzone"],
  borse: [
    { slug: "borsa-cittadella", img: { src: "/img/ritagli/borsa-cittadella.webp", w: 548, h: 524 } as Ritaglio, ombra: "/img/ritagli/borsa-cittadella-ombra.webp" },
    { slug: "borsa-solero", img: { src: "/img/ritagli/borsa-solero.webp", w: 698, h: 750 } as Ritaglio, ombra: "/img/ritagli/borsa-solero-ombra.webp" },
  ],
};

/** Il capo raccontato da vicino: il Marengo sulla sua gruccia. */
export const DA_VICINO = {
  slug: "cappotto-marengo",
  img: { src: "/img/ritagli/cappotto-marengo.webp", w: 594, h: 1182 } as Ritaglio,
  alt: "Il cappotto Marengo color cammello appeso alla gruccia di legno",
  macro: "foto/macro-cappotto-marengo",
  macroAlt: "Il bottone in corno del cappotto Marengo, da vicino",
  azione: "Guardate il Marengo",
};

export const NOME = {
  titolo: "Il nome viene da una gruccia di legno",
  img: { src: "/img/ritagli/gruccia-legno.webp", w: 1200, h: 740 } as Ritaglio,
  alt: "Una gruccia di legno di faggio con il gancio d'ottone",
  laboratori: "Sette laboratori, tutti a meno di un giorno di strada",
};

export const SCATOLA = {
  titolo: "Parte nella sua scatola, piegato nella velina",
  alt: "La scatola della maison vista dall'alto, con il coperchio appoggiato di lato",
  voci: [
    { titolo: "Spedizione assicurata gratuita", testo: "In 2–3 giorni lavorativi, in tutta Italia." },
    { titolo: "Confezione regalo", testo: "Con il biglietto scritto a mano: la scegliete alla cassa." },
    { titolo: "Resi entro 30 giorni", testo: "Anche in boutique, dove la sartoria sistema orli e maniche." },
  ],
};

export const BOUTIQUE = {
  titolo: "Un’ora, la boutique chiusa al pubblico",
  testo: "Scegliete i capi online: quando arrivate sono già nel camerino, nella vostra taglia. La consulente è solo per voi.",
  foto: "foto/boutique-sera",
  alt: "La boutique di sera: luci basse e cappotti appesi alla stanga accanto alla vetrina",
  azione: "Scegliete giorno e ora",
};
