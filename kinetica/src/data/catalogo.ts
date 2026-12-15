// Contenuti fissi di Kinetica: corsi, trainer, orario settimanale, prezzi, FAQ, contatti.
// Attività inventata: indirizzo, telefono e persone non esistono.

import type { Corso, IdCorso, SlotSettimana, Trainer, TipoAbbonamento } from "@/lib/tipi";

export const STUDIO = {
  nome: "Kinetica",
  sottotitolo: "Functional Training Studio",
  via: "Via Dante 38",
  cap: "15121",
  citta: "Alessandria",
  telefono: "0131 555 042",
  whatsapp: "", // in un progetto vero: numero dello studio per i messaggi in uscita
  email: "ciao@kinetica-demo.it",
  orari: [
    { giorni: "Lunedì – venerdì", ore: "7:00 – 21:00" },
    { giorni: "Sabato", ore: "9:00 – 13:00" },
    { giorni: "Domenica", ore: "Chiuso" },
  ],
  parcheggio: "Parcheggio libero in piazza Turati, a 3 minuti a piedi.",
};

export const TRAINER: Trainer[] = [
  {
    id: "giulia",
    nome: "Giulia Repetto",
    breve: "Giulia",
    specializzazione: "Functional e kettlebell",
    certificazioni: [
      "Laurea magistrale in Scienze e tecniche dello sport",
      "Istruttrice kettlebell, 2° livello",
      "Primo soccorso BLSD",
    ],
    foto: "/img/trainer-giulia.webp",
    bio: "Dieci anni di sala. Ti guarda la schiena prima del bilanciere.",
  },
  {
    id: "marco",
    nome: "Marco Ghiglione",
    breve: "Marco",
    specializzazione: "Boxe fit e condizionamento",
    certificazioni: ["Tecnico di pugilato, 1° livello federale", "Preparatore atletico", "Primo soccorso BLSD"],
    foto: "/img/trainer-marco.webp",
    bio: "Ex dilettante. Insegna il colpo giusto prima di quello forte.",
  },
  {
    id: "sara",
    nome: "Sara Cavanna",
    breve: "Sara",
    specializzazione: "Mobility, pilates e respirazione",
    certificazioni: ["Laurea in Scienze motorie", "Insegnante pilates matwork, corso da 300 ore", "Primo soccorso BLSD"],
    foto: "/img/trainer-sara.webp",
    bio: "Lavora con chi ha mal di schiena e con chi corre maratone.",
  },
];

export const CORSI: Record<IdCorso, Corso> = {
  functional: {
    id: "functional",
    nome: "Functional",
    durata: 45,
    livello: "Per tutti",
    descrizione: "Spinte, trazioni, squat, trasporti. Circuiti a tempo con carichi scelti su di te.",
    cosaPortare: "Scarpe da ginnastica pulite, asciugamano, borraccia.",
    capienza: 12,
  },
  mobility: {
    id: "mobility",
    nome: "Mobility",
    durata: 50,
    livello: "Per tutti",
    descrizione: "Anche, spalle e colonna: esercizi lenti per guadagnare movimento senza dolore.",
    cosaPortare: "Abiti comodi e calze antiscivolo. I tappetini sono nostri.",
    capienza: 12,
  },
  kettlebell: {
    id: "kettlebell",
    nome: "Kettlebell",
    durata: 45,
    livello: "Intermedio",
    descrizione: "Swing, clean, press, get-up. Serve aver fatto almeno un mese di Functional.",
    cosaPortare: "Scarpe piatte o calze, asciugamano. Il gesso lo mettiamo noi.",
    capienza: 12,
  },
  boxe: {
    id: "boxe",
    nome: "Boxe fit",
    durata: 55,
    livello: "Per tutti",
    descrizione: "Tecnica ai sacchi e ai colpitori, a coppie, senza contatto. Si finisce col fiato corto.",
    cosaPortare: "Fasce o guanti se li hai, altrimenti te li prestiamo. Asciugamano.",
    capienza: 12,
  },
  pilates: {
    id: "pilates",
    nome: "Pilates matwork",
    durata: 50,
    livello: "Base",
    descrizione: "Pilates a corpo libero sul tappetino: controllo, postura, addome profondo.",
    cosaPortare: "Abiti comodi e calze antiscivolo.",
    capienza: 12,
  },
  core: {
    id: "core",
    nome: "Core & Breath",
    durata: 30,
    livello: "Per tutti",
    descrizione: "Mezz'ora di addome e respirazione. Ci sta in pausa pranzo.",
    cosaPortare: "Niente di speciale: si fa scalzi sul tappetino.",
    capienza: 12,
  },
  hiit: {
    id: "hiit",
    nome: "HIIT",
    durata: 30,
    livello: "Intermedio",
    descrizione: "Intervalli brevi e intensi su bike, vogatore e corpo libero. Trenta minuti, niente pause lunghe.",
    cosaPortare: "Scarpe da ginnastica, asciugamano, borraccia piena.",
    capienza: 12,
  },
  personal: {
    id: "personal",
    nome: "Personal",
    durata: 60,
    livello: "Per tutti",
    descrizione: "Un'ora solo con il trainer, con un programma scritto per te e i carichi segnati a ogni seduta.",
    cosaPortare: "Quello che usi di solito. Il programma lo prepariamo noi.",
    capienza: 1,
  },
};

export const ELENCO_CORSI: IdCorso[] = ["functional", "mobility", "kettlebell", "boxe", "pilates", "core", "hiit", "personal"];

// Orario fisso: lunedì–venerdì 7–21, sabato 9–13.
const s = (giorno: number, ora: string, corso: IdCorso, trainer: string): SlotSettimana => ({
  id: `${giorno}-${ora.replace(":", "")}-${corso}`,
  giorno,
  ora,
  corso,
  trainer,
});

export const SETTIMANA: SlotSettimana[] = [
  s(1, "07:00", "functional", "giulia"),
  s(1, "09:30", "pilates", "sara"),
  s(1, "12:30", "hiit", "marco"),
  s(1, "14:30", "personal", "marco"),
  s(1, "17:30", "mobility", "sara"),
  s(1, "18:30", "functional", "giulia"),
  s(1, "19:45", "boxe", "marco"),
  s(2, "07:00", "hiit", "marco"),
  s(2, "09:30", "mobility", "sara"),
  s(2, "12:30", "core", "sara"),
  s(2, "15:00", "personal", "giulia"),
  s(2, "17:30", "kettlebell", "giulia"),
  s(2, "18:30", "boxe", "marco"),
  s(2, "19:45", "pilates", "sara"),
  s(3, "07:00", "functional", "giulia"),
  s(3, "09:30", "pilates", "sara"),
  s(3, "12:30", "functional", "giulia"),
  s(3, "14:30", "personal", "sara"),
  s(3, "17:30", "core", "sara"),
  s(3, "18:30", "kettlebell", "giulia"),
  s(3, "19:45", "hiit", "marco"),
  s(4, "07:00", "kettlebell", "giulia"),
  s(4, "09:30", "mobility", "sara"),
  s(4, "12:30", "hiit", "marco"),
  s(4, "15:00", "personal", "marco"),
  s(4, "17:30", "pilates", "sara"),
  s(4, "18:30", "functional", "giulia"),
  s(4, "19:45", "boxe", "marco"),
  s(5, "07:00", "functional", "giulia"),
  s(5, "09:30", "pilates", "sara"),
  s(5, "12:30", "core", "sara"),
  s(5, "14:30", "personal", "giulia"),
  s(5, "17:30", "hiit", "marco"),
  s(5, "18:30", "mobility", "sara"),
  s(6, "09:00", "functional", "giulia"),
  s(6, "10:15", "boxe", "marco"),
  s(6, "11:30", "mobility", "sara"),
];

/** Fasce orarie del calendario del gestionale (inizi possibili di una lezione). */
export const FASCE = ["07:00", "09:00", "09:30", "10:15", "11:30", "12:30", "14:30", "15:00", "17:30", "18:30", "19:45"];

export type Prezzo = {
  id: TipoAbbonamento | "personal";
  nome: string;
  prezzo: number;
  unita: string;
  dettaglio: string[];
  consigliato?: string;
};

export const PREZZI: Prezzo[] = [
  {
    id: "mensile",
    nome: "Mensile",
    prezzo: 79,
    unita: "al mese",
    dettaglio: ["Corsi illimitati", "Prenoti dall'app", "Disdici fino a 2 ore prima"],
  },
  {
    id: "trimestrale",
    nome: "Trimestrale",
    prezzo: 210,
    unita: "ogni 3 mesi",
    dettaglio: ["Corsi illimitati", "Una seduta di valutazione col trainer", "Prenoti dall'app"],
    consigliato: "Viene 70 € al mese: in tre mesi risparmi 27 € rispetto al mensile.",
  },
  {
    id: "dieci",
    nome: "10 ingressi",
    prezzo: 120,
    unita: "valido 3 mesi",
    dettaglio: ["Per chi viene una volta a settimana", "Qualsiasi corso", "Nessun rinnovo automatico"],
  },
  {
    id: "personal",
    nome: "Personal",
    prezzo: 45,
    unita: "a seduta da 60'",
    dettaglio: ["Programma scritto per te", "Orario da concordare", "Con uno dei tre trainer"],
  },
];

export const PREZZO_ABBONAMENTO: Record<TipoAbbonamento, number> = { mensile: 79, trimestrale: 210, dieci: 120 };
export const NOME_ABBONAMENTO: Record<TipoAbbonamento | "personal", string> = {
  mensile: "Mensile",
  trimestrale: "Trimestrale",
  dieci: "10 ingressi",
  personal: "Personal",
};
export const DURATA_ABBONAMENTO: Record<TipoAbbonamento, number> = { mensile: 30, trimestrale: 91, dieci: 91 };

export const OBIETTIVI = [
  "Ricominciare a muovermi",
  "Diventare più forte",
  "Meno rigidità e mal di schiena",
  "Perdere peso",
  "Allenarmi per uno sport",
];

export const FAQ = [
  {
    d: "Non mi alleno da anni. Riesco a stare al passo?",
    r: "Sì. Alla prova ti segue un trainer per tutta la lezione e ti dà una versione più semplice di ogni esercizio. I carichi li scegliamo insieme e salgono solo quando la tecnica è a posto.",
  },
  {
    d: "Quanto costa la prova e cosa succede dopo?",
    r: "La prima lezione è gratuita e non serve iscriversi prima. Dopo la prova ti diciamo quale corso e quale abbonamento ti convengono. Se non ti va di continuare, finisce lì: nessun contratto.",
  },
  {
    d: "Serve il certificato medico?",
    r: "Per la prova no. Per iscriverti serve il certificato medico per attività sportiva non agonistica: lo fa il tuo medico di base.",
  },
  {
    d: "Posso disdire una lezione prenotata?",
    r: "Sì, dall'app fino a 2 ore prima dell'inizio. Se il corso è pieno puoi metterti in lista d'attesa: quando si libera un posto entri tu.",
  },
  {
    d: "Avete docce e spogliatoi?",
    r: "Due spogliatoi con docce, armadietti con lucchetto a codice e asciugacapelli. L'asciugamano grande portalo tu.",
  },
];
