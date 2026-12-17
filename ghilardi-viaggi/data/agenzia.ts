/* Dati dell'agenzia (inventata). Tutto quello che compare nel sito su sede, orari e persone sta qui. */

export const AGENZIA = {
  nome: "Ghilardi Viaggi",
  ragione: "Ghilardi Viaggi S.r.l.",
  fondazione: 1986,
  fondatore: "Piero Ghilardi",
  via: "Piazza Garibaldi 31",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  telefono: "0131 000 186",
  telefonoLink: "+390131000186",
  email: "agenzia@ghilardiviaggi.example",
  sito: "https://apex-demo-ghilardi-viaggi.vercel.app",
  licenza: "Aut. Prov. AL n. 86/1986",
  garanzia: "Polizza RC e fondo di garanzia, art. 47 Codice del Turismo",
  codice: "GV1986AL",
  lat: 44.9087,
  lng: 8.6147,
  orari: [
    { giorni: "Lunedì – venerdì", ore: "9:00 – 12:30 · 15:00 – 19:00" },
    { giorni: "Sabato", ore: "9:00 – 12:30" },
    { giorni: "Giovedì sera", ore: "fino alle 21:00, su appuntamento" },
  ],
  arrivo: [
    "Sotto i portici di piazza Garibaldi, lato sud, a 350 metri dalla stazione.",
    "Parcheggio interrato di piazza Garibaldi: ingresso a 60 metri dalla porta.",
    "Autobus 2 e 5, fermata Garibaldi.",
  ],
} as const;

export type IdConsulente = "laura" | "stefano" | "martina";

export type Consulente = {
  id: IdConsulente;
  titolo: string;
  nome: string;
  ruolo: string;
  dal: number;
  segue: string;
  lingue: string;
  riceve: string;
  sigla: string;
};

export const CONSULENTI: Consulente[] = [
  {
    id: "laura",
    titolo: "Sig.ra",
    nome: "Laura Ghilardi",
    ruolo: "Titolare e direttrice tecnica",
    dal: 1994,
    segue: "Viaggi su misura a lungo raggio: Giappone, Perù, Africa australe.",
    lingue: "Inglese, francese",
    riceve: "Dal martedì al venerdì. Videochiamata il giovedì dalle 18:30.",
    sigla: "LG",
  },
  {
    id: "stefano",
    titolo: "Sig.",
    nome: "Stefano Ricci",
    ruolo: "Gruppi, crociere e biglietteria",
    dal: 2003,
    segue: "Tour accompagnati e crociere. Accompagna di persona quattro partenze all'anno.",
    lingue: "Inglese, spagnolo",
    riceve: "Dal lunedì al sabato mattina. Videochiamata martedì e giovedì dalle 13:00.",
    sigla: "SR",
  },
  {
    id: "martina",
    titolo: "Dott.ssa",
    nome: "Martina Bosio",
    ruolo: "Viaggi di nozze",
    dal: 2015,
    segue: "Viaggi di nozze e liste nozze: Oceano Indiano, Sud-est asiatico, Polinesia.",
    lingue: "Inglese, tedesco",
    riceve: "Lunedì, mercoledì, venerdì e sabato mattina. Videochiamata dal lunedì al giovedì dalle 18:00.",
    sigla: "MB",
  },
];

export const SERVIZI = [
  {
    voce: "Viaggi su misura",
    testo: "Itinerario scritto per voi dopo un colloquio di 45 minuti. Prima proposta entro 5 giorni lavorativi, due revisioni comprese.",
    pagina: "su-misura",
  },
  {
    voce: "Viaggi di nozze",
    testo: "Progetto del viaggio e lista nozze con quote. Gli invitati contribuiscono in agenzia o dal sito.",
    pagina: "nozze",
  },
  {
    voce: "Tour di gruppo accompagnati",
    testo: "Da 12 a 24 persone, partenza in pullman da Alessandria, un accompagnatore dell'agenzia dal primo all'ultimo giorno.",
    pagina: "gruppi",
  },
  {
    voce: "Crociere",
    testo: "Fiordi, Mediterraneo e fluviali. Scelta della cabina sulla pianta della nave, voli e trasferimenti nella stessa pratica.",
    pagina: "visti-1",
  },
  {
    voce: "Biglietteria",
    testo: "Aerea, ferroviaria e marittima. Emissione in giornata per le richieste arrivate entro le 17:00.",
    pagina: "sede",
  },
] as const;

/* Come lavora la consulenza su misura: tre tempi veri, non uno slogan. */
export const METODO = [
  { tempo: "45 minuti", titolo: "Primo colloquio", testo: "In agenzia o in videochiamata, con il consulente che seguirà la pratica. È gratuito." },
  { tempo: "5 giorni lavorativi", titolo: "Proposta scritta", testo: "Itinerario giorno per giorno, strutture con alternative, costo per persona voce per voce." },
  { tempo: "7 giorni prima", titolo: "Documenti di viaggio", testo: "Biglietti, voucher e numeri di emergenza in una cartella, stampata e in PDF." },
] as const;
