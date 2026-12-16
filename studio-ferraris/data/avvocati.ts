// I quattro avvocati (inventati) e le loro agende di ricevimento.

export type IdAvvocato = "ferraris" | "bianchi" | "ghilardi" | "cuttica";

export type Avvocato = {
  id: IdAvvocato;
  nome: string;
  titolo: "Avv.";
  genere: "f" | "m";
  ruolo: string;
  materie: string;
  iscrizione: number;
  bio: string;
  lingue?: string;
  foto: string;
  alt: string;
  /** Giorni di ricevimento: 1 = lunedì … 5 = venerdì. */
  giorni: number[];
  /** Orari d'inizio delle prime consulenze (45 minuti + 15 di margine). */
  orari: string[];
  ricevimento: string;
};

export const AVVOCATI: Avvocato[] = [
  {
    id: "ferraris",
    nome: "Giulia Ferraris",
    titolo: "Avv.",
    genere: "f",
    ruolo: "Fondatrice",
    materie: "Famiglia e separazioni",
    iscrizione: 1995,
    bio: "Segue separazioni, divorzi, affidamento e mantenimento dei figli. È mediatrice familiare: prima di ogni causa prova la strada dell'accordo.",
    foto: "avv-ferraris",
    alt: "L'avvocata Giulia Ferraris seduta alla scrivania, di tre quarti, alla luce di una finestra",
    giorni: [1, 3, 4],
    orari: ["9:00", "10:00", "11:00", "12:00"],
    ricevimento: "Lunedì, mercoledì e giovedì mattina",
  },
  {
    id: "bianchi",
    nome: "Paolo Bianchi",
    titolo: "Avv.",
    genere: "m",
    ruolo: "Fondatore",
    materie: "Lavoro",
    iscrizione: 1998,
    bio: "Assiste lavoratori e piccoli datori di lavoro: licenziamenti, dimissioni, differenze di stipendio, TFR, contestazioni disciplinari.",
    foto: "avv-bianchi",
    alt: "L'avvocato Paolo Bianchi di profilo vicino alla finestra mentre legge alcuni fogli",
    giorni: [2, 4, 5],
    orari: ["14:30", "15:30", "16:30", "17:30"],
    ricevimento: "Martedì, giovedì e venerdì pomeriggio",
  },
  {
    id: "ghilardi",
    nome: "Marta Ghilardi",
    titolo: "Avv.",
    genere: "f",
    ruolo: "Associata",
    materie: "Condominio, locazioni ed eredità",
    iscrizione: 2013,
    bio: "Si occupa di casa in tutti i sensi: affitti e sfratti, liti condominiali, successioni, testamenti e divisioni tra eredi.",
    lingue: "Riceve anche in inglese",
    foto: "avv-ghilardi",
    alt: "L'avvocata Marta Ghilardi al tavolo riunioni con una penna stilografica, sguardo verso l'obiettivo",
    giorni: [1, 2, 3, 5],
    orari: ["9:30", "10:30", "11:30"],
    ricevimento: "Lunedì, martedì, mercoledì e venerdì mattina",
  },
  {
    id: "cuttica",
    nome: "Andrea Cuttica",
    titolo: "Avv.",
    genere: "m",
    ruolo: "Associato",
    materie: "Recupero crediti per le imprese",
    iscrizione: 2019,
    bio: "Recupera fatture non pagate per artigiani, negozi, professionisti e piccole aziende: diffide, decreti ingiuntivi, pignoramenti, procedure concorsuali.",
    lingue: "Riceve anche in inglese e francese",
    foto: "avv-cuttica",
    alt: "L'avvocato Andrea Cuttica appoggiato a una libreria di faldoni, braccia conserte",
    giorni: [1, 2, 4, 5],
    orari: ["15:00", "16:00", "17:00"],
    ricevimento: "Lunedì, martedì, giovedì e venerdì pomeriggio",
  },
];

export const avvocato = (id: IdAvvocato) => AVVOCATI.find((a) => a.id === id)!;
