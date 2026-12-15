// Cascina Valbrina: attività INVENTATA per il portfolio di Apex Media.
// Tutti i dati della cantina stanno qui: per un cliente vero si cambia solo questo file.

export const CANTINA = {
  nome: "Cascina Valbrina",
  famiglia: "famiglia Cerrato",
  dal: 1931,
  via: "Strada Valbrina 7",
  frazione: "fraz. San Lorenzo",
  cap: "15049",
  comune: "Vignale Monferrato",
  provincia: "AL",
  lat: 45.0113,
  lng: 8.3972,
  ettari: 14,
  email: "visite@cascinavalbrina.demo",
  // In una cantina vera qui va il numero. Nella demo non c'è un telefono.
  telefono: null as string | null,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://cascina-valbrina.vercel.app",
} as const;

export const INDIRIZZO = `${CANTINA.via}, ${CANTINA.frazione}, ${CANTINA.cap} ${CANTINA.comune} (${CANTINA.provincia})`;

export const ORARI = [
  { giorni: "Lunedì", ore: "Chiuso" },
  { giorni: "Martedì – sabato", ore: "9:30 – 12:30 · 14:30 – 18:30" },
  { giorni: "Domenica", ore: "10:00 – 13:00, visite su prenotazione anche il pomeriggio" },
] as const;

export const CHIUSURE_TESTO = "Chiusi dal 24 al 26 dicembre, il 31 dicembre, il 1° gennaio e dal 7 al 31 gennaio (potatura).";

export const COME_ARRIVARE = [
  { da: "Alessandria", km: 32, tempo: "35 min", come: "In auto verso Casale Monferrato, poi per Vignale: dopo il paese, a destra al cartello di legno per San Lorenzo." },
  { da: "Asti", km: 38, tempo: "45 min", come: "In auto verso Moncalvo e Ottiglio, poi Vignale e la frazione San Lorenzo." },
  { da: "Milano", km: 105, tempo: "1 h 20", come: "A26 fino all'uscita Casale Monferrato Sud, poi 14 km di colline." },
  { da: "Torino", km: 95, tempo: "1 h 15", come: "A21 fino ad Asti Est, poi verso Moncalvo e Vignale." },
  { da: "In treno", km: 14, tempo: "20 min", come: "Stazione di Casale Monferrato. Il taxi va prenotato: ti diamo noi il numero quando confermi la visita." },
] as const;

export const FAQ = [
  {
    d: "Quanto ci mette una spedizione?",
    r: "Partiamo il giorno lavorativo dopo l'ordine e il corriere consegna in 2 o 3 giorni in tutta Italia. Le bottiglie viaggiano in cartoni con gli alveoli. A luglio e agosto spediamo solo lunedì e martedì, così il vino non passa il fine settimana in un magazzino caldo.",
  },
  {
    d: "Come conservo le bottiglie a casa?",
    r: "Sdraiate, al buio, lontano da termosifoni e frigorifero, tra 12 e 16 °C. Grignolino, Dolcetto e Cortese danno il meglio entro tre anni dalla vendemmia; la Barbera Superiore regge bene otto o dieci anni.",
  },
  {
    d: "Posso venire con bambini?",
    r: "Sì. Per loro c'è succo d'uva della nostra Barbera e la passeggiata in vigna è adatta dai 6 anni. I bambini sotto i 14 anni non pagano; nel turno occupano un posto come gli adulti.",
  },
  {
    d: "E con il cane?",
    r: "In vigna sì, al guinzaglio. In cantina e nell'infernot no: è stretto e ci sono le botti. Se resta con te fuori sotto il portico, gli portiamo una ciotola d'acqua.",
  },
  {
    d: "La cantina è accessibile?",
    r: "La sala degustazione, il bagno e il portico sono al piano terra, senza gradini. L'infernot scavato nella pietra si raggiunge con 22 scalini e non è accessibile in sedia a ruote. La passeggiata segue una strada sterrata in salita: se hai difficoltà a camminare, scrivici e la facciamo in auto fino al Bricco del Pozzo.",
  },
  {
    d: "Posso cambiare o annullare una visita?",
    r: "Fino a 48 ore prima, senza costi. Dopo, se il turno non si riempie con altri ospiti, ti chiediamo metà della quota.",
  },
] as const;
