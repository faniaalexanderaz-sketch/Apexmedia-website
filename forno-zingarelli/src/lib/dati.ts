// Tutti i contenuti del Forno Zingarelli (attività inventata, sito dimostrativo).
// Cambi un prezzo o un orario qui e cambia ovunque, prenotazione e asporto compresi.

export const LOCALE = {
  nome: "Forno Zingarelli",
  via: "Via Milano 41",
  citta: "15121 Alessandria",
  telefono: "0131 000 187",
  telefonoHref: "tel:+39131000187",
  pizzaiolo: "Salvatore Zingarelli",
  detto: "Totò",
  apex: "https://infoapex.eu",
};

export type Categoria = "classiche" | "speciali" | "fritti" | "bevande" | "dolci";

export const CATEGORIE: { id: Categoria; nome: string; nota: string }[] = [
  { id: "classiche", nome: "Classiche", nota: "Quelle che a Napoli non si discutono." },
  { id: "speciali", nome: "Speciali", nota: "Dove Napoli incontra il Monferrato. Cambiano con la stagione." },
  { id: "fritti", nome: "Fritti", nota: "Olio di arachide cambiato ogni sera. Si mangiano subito, scottano." },
  { id: "bevande", nome: "Bevande", nota: "La gassosa è quella col tappo a vite, come una volta." },
  { id: "dolci", nome: "Dolci", nota: "Li fa la signora Anna, la mamma di Totò, il martedì e il venerdì." },
];

export type Voce = {
  id: string;
  categoria: Categoria;
  nome: string;
  ingredienti: string;
  prezzo: number; // in euro
  piccante?: boolean;
  vegetariana?: boolean;
  nota?: string;
  /** mesi in cui c'è (1 = gennaio). Se manca, c'è sempre. */
  mesi?: number[];
  asporto?: boolean; // false = non si porta via
};

export const MENU: Voce[] = [
  // Classiche
  { id: "marinara", categoria: "classiche", nome: "Marinara", ingredienti: "Pomodoro San Marzano DOP, aglio, origano di Sicilia, olio extravergine", prezzo: 6.5, vegetariana: true, nota: "Niente formaggio. Era così nel 1734 ed è così anche adesso." },
  { id: "margherita", categoria: "classiche", nome: "Margherita", ingredienti: "Pomodoro, fiordilatte di Agerola, basilico, pecorino, olio extravergine", prezzo: 7.5, vegetariana: true },
  { id: "bufala", categoria: "classiche", nome: "Margherita con bufala", ingredienti: "Pomodoro, mozzarella di bufala campana DOP messa a crudo all'uscita, basilico", prezzo: 10, vegetariana: true, nota: "La bufala arriva da Caserta il martedì e il venerdì." },
  { id: "cosacca", categoria: "classiche", nome: "Cosacca", ingredienti: "Pomodoro, pecorino romano grattugiato a pioggia, basilico, olio", prezzo: 7, vegetariana: true },
  { id: "diavola", categoria: "classiche", nome: "Diavola", ingredienti: "Pomodoro, fiordilatte, salame piccante calabrese, olio al peperoncino fatto da noi", prezzo: 9, piccante: true },
  { id: "capricciosa", categoria: "classiche", nome: "Capricciosa", ingredienti: "Pomodoro, fiordilatte, prosciutto cotto, funghi, carciofini, olive di Gaeta", prezzo: 10.5 },
  { id: "salsiccia-friarielli", categoria: "classiche", nome: "Salsiccia e friarielli", ingredienti: "Fiordilatte, salsiccia di maiale, friarielli ripassati in padella con aglio e peperoncino", prezzo: 10.5, piccante: true },
  { id: "ripieno", categoria: "classiche", nome: "Ripieno al forno", ingredienti: "Ricotta di pecora, cicoli, fiordilatte, pepe nero, pomodoro sopra", prezzo: 11, nota: "Il calzone. Ci vogliono 4 minuti in più: portate pazienza." },

  // Speciali
  { id: "zingarelli", categoria: "speciali", nome: "La Zingarelli", ingredienti: "Provola affumicata, salsiccia di Bra, friarielli, granella di nocciola Piemonte IGP", prezzo: 13, nota: "L'ha inventata Carmela nel 2019. Totò dice che le nocciole non c'entrano. La ordina ogni sabato." },
  { id: "monferrato", categoria: "speciali", nome: "Monferrato", ingredienti: "Fiordilatte, robiola di Roccaverano DOP, peperoni di Carmagnola arrostiti, basilico", prezzo: 12.5, vegetariana: true },
  { id: "nerano", categoria: "speciali", nome: "Nerano", ingredienti: "Crema di zucchine, zucchine fritte, provolone del Monaco DOP, basilico, pepe", prezzo: 12, vegetariana: true },
  { id: "genovese", categoria: "speciali", nome: "Genovese", ingredienti: "Ragù di cipolle ramate cotto otto ore, fiordilatte, Parmigiano 30 mesi", prezzo: 12, nota: "Nonostante il nome, è napoletanissima." },
  { id: "nduja-miele", categoria: "speciali", nome: "'Nduja e miele", ingredienti: "Fiordilatte, 'nduja di Spilinga, ricotta, miele di castagno delle Langhe", prezzo: 12.5, piccante: true },
  { id: "montanara", categoria: "speciali", nome: "Montanara", ingredienti: "Pizza fritta e poi ripassata nel forno: pomodoro, provola, basilico, pecorino", prezzo: 9.5, vegetariana: true },

  // Fritti
  { id: "frittatina", categoria: "fritti", nome: "Frittatina di pasta", ingredienti: "Bucatini, besciamella, piselli, pancetta, tanto pepe", prezzo: 4 },
  { id: "crocche", categoria: "fritti", nome: "Crocchè", ingredienti: "Patate, fiordilatte filante, prezzemolo", prezzo: 2.5, vegetariana: true },
  { id: "palle-riso", categoria: "fritti", nome: "Pall' e riso", ingredienti: "Riso al ragù, piselli, provola. Il cugino napoletano dell'arancino", prezzo: 3.5 },
  { id: "montanarina", categoria: "fritti", nome: "Montanarine", ingredienti: "Tre pizzette fritte con pomodoro, parmigiano e basilico", prezzo: 4.5, vegetariana: true },
  { id: "zeppole", categoria: "fritti", nome: "Zeppole alle alghe", ingredienti: "Pasta cresciuta con alghe di mare e sale grosso", prezzo: 4.5, vegetariana: true },
  { id: "cuoppo", categoria: "fritti", nome: "Cuoppo della casa", ingredienti: "Frittatina, due crocchè, pall' e riso, zeppole. Nel cartoccio di carta paglia", prezzo: 12, nota: "Per due. Per uno, se è stata una giornata lunga." },

  // Bevande
  { id: "acqua", categoria: "bevande", nome: "Acqua minerale", ingredienti: "Naturale o frizzante, 0,75 l", prezzo: 2.5 },
  { id: "birra-piccola", categoria: "bevande", nome: "Birra chiara alla spina", ingredienti: "Piccola, 0,2 l", prezzo: 3.5, asporto: false },
  { id: "birra-media", categoria: "bevande", nome: "Birra chiara alla spina", ingredienti: "Media, 0,4 l", prezzo: 5.5, asporto: false },
  { id: "birra-artigianale", categoria: "bevande", nome: "Birra artigianale del Monferrato", ingredienti: "Golden ale non filtrata, bottiglia 0,33 l", prezzo: 6 },
  { id: "barbera-calice", categoria: "bevande", nome: "Barbera del Monferrato DOC", ingredienti: "Al calice", prezzo: 5, asporto: false },
  { id: "barbera-bottiglia", categoria: "bevande", nome: "Barbera del Monferrato DOC", ingredienti: "Bottiglia 0,75 l", prezzo: 20 },
  { id: "gassosa", categoria: "bevande", nome: "Gassosa al limone", ingredienti: "Bottiglia di vetro 0,275 l", prezzo: 3.5 },
  { id: "caffe", categoria: "bevande", nome: "Caffè", ingredienti: "Miscela napoletana, ristretto se non dici niente", prezzo: 1.5, asporto: false },

  // Dolci
  { id: "baba", categoria: "dolci", nome: "Babà al rum", ingredienti: "Con panna o senza. Bagnato al momento", prezzo: 5 },
  { id: "pastiera", categoria: "dolci", nome: "Pastiera", ingredienti: "Grano cotto, ricotta, fiori d'arancio", prezzo: 5.5, mesi: [3, 4, 5, 6], nota: "Solo da marzo a giugno. Il resto dell'anno la aspettiamo anche noi." },
  { id: "tiramisu", categoria: "dolci", nome: "Tiramisù", ingredienti: "Savoiardi, mascarpone, caffè della moka, cacao amaro", prezzo: 5 },
  { id: "delizia", categoria: "dolci", nome: "Delizia al limone", ingredienti: "Pan di Spagna, crema al limone di Sorrento", prezzo: 5.5 },
  { id: "sorbetto", categoria: "dolci", nome: "Sorbetto al limone", ingredienti: "Servito nel guscio del limone", prezzo: 4, vegetariana: true },
];

export const NOTE_MENU = [
  "Coperto 2 €. L'acqua del rubinetto è gratis, basta chiederla.",
  "Ogni pizza si può fare con base senza glutine, cotta in teglia a parte: +3 €. Avvisaci quando prenoti.",
  "Allergeni: c'è un quaderno al banco con tutto scritto, ingrediente per ingrediente.",
  "Pizza a metà e metà? Sì, ma dello stesso prezzo o paghi la più cara.",
];

// Orari: 0 = domenica ... 6 = sabato (come Date.getDay)
export type Fascia = { da: string; a: string };
export const ORARI: Record<number, Fascia[]> = {
  0: [{ da: "12:15", a: "14:30" }, { da: "19:00", a: "23:30" }],
  1: [],
  2: [{ da: "19:00", a: "23:30" }],
  3: [{ da: "19:00", a: "23:30" }],
  4: [{ da: "19:00", a: "23:30" }],
  5: [{ da: "19:00", a: "23:30" }],
  6: [{ da: "12:15", a: "14:30" }, { da: "19:00", a: "23:30" }],
};

/** Giorni di chiusura fissi oltre al lunedì (MM-GG). */
export const CHIUSURE = ["12-25", "01-01"];

export function orariDel(data: string, giorno: number): Fascia[] {
  return CHIUSURE.includes(data.slice(5)) ? [] : ORARI[giorno];
}

export const ORARI_TABELLA = [
  { giorni: "Lunedì", ore: "Chiuso", nota: "Il forno riposa. Anche noi." },
  { giorni: "Martedì – venerdì", ore: "19:00 – 23:30" },
  { giorni: "Sabato e domenica", ore: "12:15 – 14:30 · 19:00 – 23:30", nota: "A pranzo solo pizze e fritti." },
];

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

export function euro(n: number) {
  return n.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}
