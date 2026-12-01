// Portfolio: i video veri, divisi per tipo di attività.
// File in public/portfolio/: <slug>.mp4 (completo, con audio), <slug>-anteprima.mp4 (8 s muti), <slug>.jpg.
// Per aggiungerne uno: metti i tre file e aggiungi una riga qui sotto.

export type Settore = "ristoranti" | "beauty" | "negozi" | "tech" | "professionisti";

export const SETTORI: { id: Settore; nome: string; breve: string }[] = [
  { id: "ristoranti", nome: "Ristoranti e bar", breve: "Menu, prezzi, fidelizzazione, conti del locale" },
  { id: "beauty", nome: "Parrucchieri e beauty", breve: "Prezzi, agenda piena, clienti che tornano" },
  { id: "negozi", nome: "Negozi ed e-commerce", breve: "Sconti, offerte, listini, scelta del cliente" },
  { id: "tech", nome: "Tech, app e lanci", breve: "Prodotti, prezzi, lanci e annunci" },
  { id: "professionisti", nome: "Consulenti e professionisti", breve: "Spiegare concetti difficili in modo semplice" },
];

export type Lavoro = {
  slug: string;
  titolo: string;
  settore: Settore;
  stile: string; // slug di STILI
  durata: number; // secondi
};

export const PORTFOLIO: Lavoro[] = [
  { slug: "menu-ristorante", titolo: "Come un menu ti fa spendere di più", settore: "ristoranti", stile: "3d-morbido", durata: 54 },
  { slug: "incasso-bar", titolo: "Quanto guadagna davvero un bar", settore: "ristoranti", stile: "dati-e-numeri", durata: 45 },
  { slug: "tessera-fedelta", titolo: "La tessera fedeltà che funziona", settore: "ristoranti", stile: "explainer", durata: 48 },
  { slug: "caramella", titolo: "La caramella col conto", settore: "ristoranti", stile: "3d-morbido", durata: 54 },
  { slug: "vicino-a-me", titolo: "Ti cercano qui vicino: ti trovano?", settore: "ristoranti", stile: "3d-morbido", durata: 47 },
  { slug: "parrucchiere-prezzi", titolo: "Alzare i prezzi senza perdere clienti", settore: "beauty", stile: "flat-2d", durata: 52 },
  { slug: "barbiere-prezzi", titolo: "Il barbiere che alza a 25 €", settore: "beauty", stile: "3d-morbido", durata: 56 },
  { slug: "secchio-bucato", titolo: "Il secchio bucato dei clienti", settore: "beauty", stile: "3d-morbido", durata: 51 },
  { slug: "black-friday", titolo: "Black Friday: lo sconto è vero?", settore: "negozi", stile: "dati-e-numeri", durata: 62 },
  { slug: "troppa-scelta", titolo: "Troppa scelta fa vendere meno", settore: "negozi", stile: "explainer", durata: 55 },
  { slug: "temu-gioco", titolo: "La ruota che ti fa comprare", settore: "negozi", stile: "3d-morbido", durata: 64 },
  { slug: "sconti-finti", titolo: "Perché i saldi funzionano", settore: "negozi", stile: "3d-morbido", durata: 57 },
  { slug: "sconto-doppio", titolo: "Lo sconto che ti fa guadagnare", settore: "negozi", stile: "dati-e-numeri", durata: 42 },
  { slug: "prezzo-ancora", titolo: "Il primo prezzo che vedi", settore: "tech", stile: "interfaccia-app", durata: 60 },
  { slug: "apple-trucchi", titolo: "5 trucchi per farti spendere", settore: "tech", stile: "prodotto-in-scena", durata: 94 },
  { slug: "sito-3-secondi", titolo: "Il sito che perde clienti in 3 secondi", settore: "tech", stile: "explainer", durata: 54 },
  { slug: "lancio-gioco", titolo: "Un lancio atteso 13 anni", settore: "tech", stile: "tipografia-cinetica", durata: 56 },
  { slug: "inflazione", titolo: "Quanto valgono i tuoi soldi tra 10 anni", settore: "professionisti", stile: "dati-e-numeri", durata: 65 },
  { slug: "bernays", titolo: "Il trucco di Bernays", settore: "professionisti", stile: "explainer", durata: 97 },
];

/** Il lavoro che fa da esempio per uno stile (il primo che lo usa), se c'è. */
export function esempioPerStile(stile: string) {
  return PORTFOLIO.find((l) => l.stile === stile);
}

export const durataTesto = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} min` : `${s} s`);
