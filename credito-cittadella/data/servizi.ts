export type IdServizioCoda = "cassa" | "rapida" | "assegni";

export type ServizioCoda = {
  id: IdServizioCoda;
  lettera: string;
  nome: string;
  riga: string;
  minutiMedi: number;
  sportelli: number[];
  attesa: [number, number];
};

/** Eliminacode finto: persone in attesa e tempi sono simulati. */
export const SERVIZI_CODA: ServizioCoda[] = [
  { id: "cassa", lettera: "C", nome: "Cassa", riga: "Versamenti, prelievi, pagamenti di bollettini e F24.", minutiMedi: 4, sportelli: [1, 2], attesa: [3, 8] },
  { id: "rapida", lettera: "R", nome: "Consulenza rapida", riga: "Domande brevi su carte, app e conto: una decina di minuti.", minutiMedi: 9, sportelli: [4], attesa: [1, 4] },
  { id: "assegni", lettera: "A", nome: "Assegni e bonifici", riga: "Versare un assegno, fare o ritirare un bonifico allo sportello.", minutiMedi: 6, sportelli: [3], attesa: [2, 5] },
];

export const servizioCoda = (id: string) => SERVIZI_CODA.find((s) => s.id === id)!;

export type StatoAtm = "ok" | "solo-prelievi";
export const ATM: { id: string; dove: string; stato: StatoAtm; nota: string }[] = [
  { id: "atm-1", dove: "Sotto il portico, a sinistra dell'ingresso", stato: "ok", nota: "Prelievi, versamenti di contanti e assegni, ricariche." },
  { id: "atm-2", dove: "Nell'atrio, accessibile anche in carrozzina", stato: "solo-prelievi", nota: "Prelievi funzionanti. Versamenti non disponibili fino a domani: usa l'altro bancomat." },
];

export const CASSETTE = [
  { taglia: "Piccola", misure: "7 × 27 × 50 cm", adatta: "Documenti, gioielli, chiavette", canone: 120 },
  { taglia: "Media", misure: "15 × 27 × 50 cm", adatta: "Faldoni, orologi, piccoli oggetti di famiglia", canone: 180 },
  { taglia: "Grande", misure: "30 × 27 × 50 cm", adatta: "Argenteria, collezioni, archivi", canone: 290 },
];

export const VALUTE = [
  { codice: "USD", nome: "Dollaro statunitense" },
  { codice: "GBP", nome: "Sterlina britannica" },
  { codice: "CHF", nome: "Franco svizzero" },
  { codice: "JPY", nome: "Yen giapponese" },
];
