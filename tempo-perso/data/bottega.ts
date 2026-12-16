// Tutti i contenuti fissi della bottega. Attività inventata: demo Apex Media.
export const BOTTEGA = {
  nome: "Tempo Perso",
  sottotitolo: "orologiai dal 1962",
  famiglia: "famiglia Rossetti",
  via: "Via San Lorenzo 27",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  telefono: "0131 000 1962",
  telefonoLink: "+390131001962",
  email: "bottega@tempoperso.demo",
  sito: "https://apex-demo-apex-demo-tempo-perso.vercel.app",
  lat: 44.9128,
  lng: 8.6153,
  orari: [
    { giorni: "Martedì – Venerdì", ore: "9:30–12:30 · 15:30–19:00" },
    { giorni: "Sabato", ore: "9:30–12:30" },
    { giorni: "Domenica e lunedì", ore: "chiuso: si lavora al banco" },
  ],
};

export type Capitolo = {
  id: string;
  ora: number; // posizione sul quadrante del menu (1–12)
  numero: string;
  parte: string;
  titolo: string;
  testo: string;
  dettagli: { k: string; v: string }[];
  link?: { href: string; testo: string };
};

// Ordine dell'energia: si carica il bariletto... ma il racconto parte dal centro.
export const CAPITOLI: Capitolo[] = [
  {
    id: "bottega",
    ora: 12,
    numero: "I",
    parte: "Ruota di centro",
    titolo: "La bottega",
    testo:
      "Nel 1962 Aldo Rossetti apre un banco di tre metri sotto i portici di via San Lorenzo. Oggi ci lavorano sua figlia Marta e il nipote Luca: stesso banco, stessa lampada di ottone, un tornio in più. La ruota di centro fa un giro ogni ora. Qui dentro le ore passano così.",
    dettagli: [
      { k: "Dal", v: "1962" },
      { k: "Banco", v: "3 metri" },
      { k: "Orologi revisionati", v: "~600 l'anno" },
    ],
  },
  {
    id: "metodo",
    ora: 2,
    numero: "II",
    parte: "Bilanciere",
    titolo: "Come lo facciamo",
    testo:
      "Il bilanciere oscilla cinque volte al secondo, 432.000 volte al giorno. Per questo ogni movimento lo smontiamo tutto, lo laviamo in tre bagni, lo lubrifichiamo in undici punti e lo regoliamo in sei posizioni. Poi lo teniamo al polso di una macchina per sette giorni prima di dire che è pronto.",
    dettagli: [
      { k: "Frequenza", v: "18.000 alt/h" },
      { k: "Punti di olio", v: "11" },
      { k: "Collaudo", v: "7 giorni" },
    ],
  },
  {
    id: "collezione",
    ora: 4,
    numero: "III",
    parte: "Ruota dei secondi",
    titolo: "La collezione",
    testo:
      "Cinque orologi, cinque nomi di qui. Casse in acciaio 316L tornite a Lecco, quadranti disegnati al nostro banco, movimenti svizzeri meccanici che smontiamo, decoriamo e regoliamo uno per uno. Ne finiamo una ventina al mese, non di più.",
    dettagli: [
      { k: "Da", v: "890 €" },
      { k: "Garanzia", v: "3 anni" },
      { k: "Spedizione", v: "assicurata, gratis" },
    ],
    link: { href: "/collezione", testo: "Vedi i cinque orologi" },
  },
  {
    id: "revisione",
    ora: 7,
    numero: "IV",
    parte: "Bariletto",
    titolo: "Revisione",
    testo:
      "Nel bariletto c'è la molla che dà energia a tutto. Dopo cinque o sei anni l'olio si secca e l'orologio comincia a perdere minuti. Lo porti in bottega o lo spedisci con il nostro kit: preventivo scritto prima di toccare qualsiasi cosa, e lo segui fase per fase.",
    dettagli: [
      { k: "Revisione completa", v: "da 180 €" },
      { k: "Cronografo", v: "da 280 €" },
      { k: "Tempi", v: "3–6 settimane" },
    ],
    link: { href: "/revisione", testo: "Prenota la revisione" },
  },
  {
    id: "contatti",
    ora: 10,
    numero: "V",
    parte: "Scappamento",
    titolo: "Contatti",
    testo:
      "Lo scappamento è dove l'energia diventa tic-tac: il punto in cui tutto si incontra. Il nostro è sotto i portici, a due passi da piazza della Libertà. Suona il campanello anche se ci vedi chini sul banco.",
    dettagli: [
      { k: "Indirizzo", v: "Via San Lorenzo 27, Alessandria" },
      { k: "Telefono", v: "0131 000 1962" },
      { k: "Orari", v: "mar–sab, mattina e pomeriggio" },
    ],
  },
];
