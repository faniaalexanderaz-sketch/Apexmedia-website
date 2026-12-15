// Il menu: prezzi in euro, iva compresa.

export type Voce = { nome: string; prezzo: number; nota?: string; firma?: boolean; id?: string };
export type Scheda = { id: string; nome: string; quando: string; voci: Voce[]; piede?: string };

export const MENU: Scheda[] = [
  {
    id: "colazione",
    nome: "Colazione",
    quando: "7:00 – 11:30 · domenica fino alle 12",
    voci: [
      { nome: "Espresso", prezzo: 1.3 },
      { nome: "Macchiato", prezzo: 1.4 },
      { nome: "Cappuccino", prezzo: 1.6, nota: "Latte d'avena o di soia senza sovrapprezzo" },
      { nome: "Marocchino", prezzo: 1.8 },
      { nome: "Orzo in tazza grande", prezzo: 1.6 },
      { nome: "Cornetto vuoto, crema o albicocca", prezzo: 1.4, nota: "Sfornati da noi alle 6:40. Alle 10 di solito restano quelli vuoti." },
      { nome: "Cornetto integrale ai frutti rossi", prezzo: 1.6 },
      { nome: "Spremuta d'arancia", prezzo: 3.5 },
      { nome: "Toast prosciutto e formaggio", prezzo: 3.5 },
      { nome: "Yogurt greco, miele e noci", prezzo: 4.5 },
    ],
    piede: "Il caffè è una miscela 70/30 tostata a Novi Ligure. La chiediamo noi, a te resta solo il cucchiaino.",
  },
  {
    id: "pranzo",
    nome: "Pranzo veloce",
    quando: "12:00 – 14:30 · dal lunedì al sabato",
    voci: [
      { nome: "Insalatona del giorno", prezzo: 9, nota: "Scritta sulla lavagna, cambia ogni mattina" },
      { nome: "Focaccia farcita", prezzo: 6.5, nota: "Mortadella, stracciatella e pistacchio, oppure verdure grigliate" },
      { nome: "Piatto caldo del giorno", prezzo: 10 },
      { nome: "Tagliere piccolo di salumi e formaggi", prezzo: 8 },
      { nome: "Menu pranzo: piatto, acqua e caffè", prezzo: 12, nota: "Fuori in 30 minuti, ci teniamo" },
      { nome: "Acqua 50 cl", prezzo: 1.5 },
    ],
  },
  {
    id: "aperitivo",
    nome: "Aperitivo",
    quando: "18:00 – 21:00 · tutti i giorni",
    voci: [
      { nome: "Spritz Aperol o Campari", prezzo: 6 },
      { nome: "Spritz al Select", prezzo: 6.5 },
      { nome: "Hugo", prezzo: 6 },
      { nome: "Calice di Gavi o Barbera del Monferrato", prezzo: 5 },
      { nome: "Birra alla spina, media", prezzo: 5.5 },
      { nome: "Analcolico della casa", prezzo: 5, nota: "Chinotto, pompelmo rosa e rosmarino" },
    ],
    piede: "Con ogni drink arriva un piattino: patatine fatte da noi, olive, focaccia. Il tagliere grande per due è a 12 €.",
  },
  {
    id: "cocktail",
    nome: "Cocktail",
    quando: "Dalle 18:00 · fino a chiusura",
    voci: [
      { id: "crepa", nome: "La Crepa", prezzo: 10, firma: true, nota: "Gin, bitter al pompelmo, sciroppo di rosmarino. Amaro quanto basta per tenere il punto." },
      { id: "tanaro", nome: "Nebbia sul Tanaro", prezzo: 10, firma: true, nota: "Vodka, sambuco, lime, albume. Bianco, morbido, un po' misterioso. Come la città a novembre." },
      { id: "ultimo", nome: "Ultimo giro", prezzo: 10, firma: true, nota: "Rum scuro, caffè freddo, vermouth. Sembra un'idea pessima alle 2, invece no." },
      { id: "spritz-rotto", nome: "Spritz rotto", prezzo: 9, firma: true, nota: "Spritz col Barbera al posto del prosecco. In Piemonte si fa così, se non ci vede nessuno." },
      { id: "fucsia", nome: "Fucsia", prezzo: 9, firma: true, nota: "Tequila, lampone, lime, peperoncino. Lo ordini per il colore, lo riordini per il resto." },
      { id: "negroni", nome: "Negroni", prezzo: 9 },
      { id: "margarita", nome: "Margarita", prezzo: 9 },
      { id: "gin-tonic", nome: "Gin tonic", prezzo: 9, nota: "Con un gin della casa; quelli speciali da 11 €" },
      { id: "moscow", nome: "Moscow mule", prezzo: 9 },
      { id: "mojito", nome: "Mojito", prezzo: 9 },
      { id: "analcolico", nome: "Vetro pulito (analcolico)", prezzo: 7, nota: "Cetriolo, lime, sciroppo di sambuco, soda" },
    ],
    piede: "In serata i drink costano uguale. Prima delle 23:30 il primo è compreso nell'ingresso in lista.",
  },
  {
    id: "bottiglie",
    nome: "Bottiglie",
    quando: "Solo venerdì e sabato · al tavolo o nel privé",
    voci: [
      { nome: "Prosecco Valdobbiadene DOCG", prezzo: 45 },
      { nome: "Franciacorta brut", prezzo: 70 },
      { nome: "Gin, vodka o rum con 6 mixer", prezzo: 120 },
      { nome: "Champagne brut", prezzo: 130 },
      { nome: "Gin premium con 6 mixer", prezzo: 160 },
      { nome: "Magnum di Franciacorta", prezzo: 150 },
    ],
    piede: "Le bottiglie si servono solo al tavolo. Il ghiaccio e la frutta li portiamo noi, il resto è compreso.",
  },
];

export const DEFAULT_GIORNO = "colazione";
export const DEFAULT_NOTTE = "cocktail";
