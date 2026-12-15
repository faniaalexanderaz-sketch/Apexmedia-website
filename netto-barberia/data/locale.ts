// Dati della bottega. Tutto inventato: è un sito dimostrativo di Apex Media.

export const LOCALE = {
  nome: "Netto Barberia",
  breve: "Netto",
  via: "Corso Roma 88",
  cap: "15121",
  citta: "Alessandria",
  telefono: "0131 488 120",
  telefonoLink: "+390131488120",
  mappa: "https://www.google.com/maps/search/?api=1&query=Corso+Roma+88+Alessandria",
  coordinate: { lat: 44.9133, lng: 8.6155 },
  apex: "https://infoapex.eu",
  sito: process.env.NEXT_PUBLIC_SITE_URL ?? "https://netto-barberia.vercel.app",
};

export const COME_ARRIVARE = [
  { come: "A piedi", testo: "Corso Roma è la via dei negozi: siamo a metà, lato portici, tra Piazza della Libertà e Piazzetta della Lega." },
  { come: "In macchina", testo: "Parcheggio Piazza della Libertà, poi quattro minuti a piedi. Corso Roma è zona pedonale." },
  { come: "In treno", testo: "Dalla stazione dodici minuti a piedi, sempre dritto per Corso Roma." },
];

export const REGOLE = [
  "Lavoriamo solo su appuntamento: niente sala d'attesa, la poltrona è pronta quando arrivi.",
  "Se arrivi con più di dieci minuti di ritardo accorciamo il servizio, così chi viene dopo non aspetta.",
  "Per spostare o annullare basta un messaggio entro due ore prima.",
];

export const PRODOTTI = [
  { tipo: "Fissaggio", cosa: "Pasta opaca, cera all'acqua, crema leggera per capelli fini" },
  { tipo: "Barba", cosa: "Olio senza profumo, balsamo, pettine in legno" },
  { tipo: "Pelle", cosa: "Dopobarba senza alcol, crema lenitiva dopo la lama" },
];
