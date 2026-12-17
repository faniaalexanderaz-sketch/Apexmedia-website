/** Dati della clinica. Attività inventata: i numeri di telefono sono dimostrativi. */
export const CLINICA = {
  nome: "Clinica Veterinaria Rossetti",
  nomeBreve: "Clinica Rossetti",
  anno: 1994,
  via: "Corso Acqui 118",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  lat: 44.9009,
  lng: 8.6002,
  telefono: "0131 000 142",
  telefonoLink: "+390131000142",
  prontoSoccorso: "0131 000 194",
  prontoSoccorsoLink: "+390131000194",
  sito: "https://apex-demo-clinica-rossetti.vercel.app",
  parcheggio: "Sei posti auto riservati nel cortile interno, ingresso dal civico 118.",
} as const;

export type FasciaOraria = { giorni: string; orari: string };

export const ORARI: FasciaOraria[] = [
  { giorni: "Da lunedì a venerdì", orari: "8:30–12:30 e 15:00–19:30" },
  { giorni: "Sabato", orari: "8:30–12:30" },
  { giorni: "Domenica e festivi", orari: "Solo pronto soccorso" },
];

/** Reperibilità del pronto soccorso, fuori dall'orario di apertura. */
export const REPERIBILITA: FasciaOraria[] = [
  { giorni: "Da lunedì a venerdì", orari: "dalle 19:30 alle 8:30" },
  { giorni: "Sabato", orari: "dalle 12:30" },
  { giorni: "Domenica e festivi", orari: "24 ore" },
];

export type Sala = {
  id: string;
  nome: string;
  fatto: string;
  dettagli: string[];
  foto: string;
};

export const SALE: Sala[] = [
  {
    id: "attesa",
    nome: "Accettazione e sala d'attesa",
    fatto: "Due zone d'attesa separate, una per i cani e una per i gatti.",
    dettagli: ["Bilancia a pavimento fino a 150 kg", "Accettazione aperta dalle 8:15", "Ingresso a raso, senza gradini"],
    foto: "clinica-attesa",
  },
  {
    id: "ambulatori",
    nome: "Tre ambulatori",
    fatto: "Tavoli in acciaio ad altezza regolabile. Un ambulatorio è riservato ai gatti e ai piccoli animali.",
    dettagli: ["Visite di 30 minuti, 45 la prima", "Lettore di microchip in ogni sala", "Cartella clinica digitale"],
    foto: "clinica-ambulatorio",
  },
  {
    id: "chirurgia",
    nome: "Sala chirurgica",
    fatto: "Anestesia gassosa e monitoraggio continuo di cuore, respiro, pressione e temperatura.",
    dettagli: ["Interventi dal martedì al venerdì, al mattino", "Visita e analisi prima di ogni anestesia", "Dimissione in giornata nella maggior parte dei casi"],
    foto: "clinica-chirurgia",
  },
  {
    id: "immagini",
    nome: "Ecografia e radiologia digitale",
    fatto: "La radiografia è sul monitor in 8 secondi. L'ecografo ha due sonde, per addome e cuore.",
    dettagli: ["Ecografia addominale 70 €", "Radiografia, due proiezioni, 55 €", "Immagini consegnate su richiesta in formato digitale"],
    foto: "clinica-ecografo",
  },
  {
    id: "laboratorio",
    nome: "Laboratorio analisi",
    fatto: "Emocromo e profilo biochimico si eseguono in sede. Il referto è pronto in 20 minuti.",
    dettagli: ["Analisi del sangue 60 €", "Esame delle urine 25 €", "Esame delle feci 20 €"],
    foto: "clinica-laboratorio",
  },
  {
    id: "degenza",
    nome: "Degenza",
    fatto: "Otto box in due locali distinti, uno per i cani e uno per i gatti.",
    dettagli: ["Controllo ogni 2 ore durante il ricovero", "Aggiornamento telefonico al proprietario alle 12 e alle 18", "Visite ai ricoverati dalle 17 alle 18"],
    foto: "clinica-degenza",
  },
];

/** Le cinque situazioni in cui telefonare subito. Testi prudenti: non sostituiscono la visita. */
export const URGENZE: { titolo: string; testo: string }[] = [
  {
    titolo: "Respiro affannoso",
    testo: "Respiro a bocca aperta nel gatto, respiro rumoroso o molto rapido a riposo, gengive pallide o bluastre.",
  },
  {
    titolo: "Addome gonfio e teso",
    testo: "Soprattutto nel cane di taglia grande, con tentativi di vomito a vuoto e agitazione.",
  },
  {
    titolo: "Sospetta ingestione di sostanze tossiche",
    testo: "Esche per topi, antigelo, farmaci, cioccolato, uva. Portare con sé la confezione, se disponibile.",
  },
  {
    titolo: "Trauma",
    testo: "Investimento, caduta dall'alto o morso profondo, anche se l'animale cammina e sembra stare bene.",
  },
  {
    titolo: "Convulsioni o mancata minzione",
    testo: "Convulsioni che durano più di 3 minuti o che si ripetono. Gatto maschio che tenta di urinare senza riuscirci.",
  },
];
