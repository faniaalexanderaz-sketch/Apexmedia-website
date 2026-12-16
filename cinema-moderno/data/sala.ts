export const SALA = {
  nome: "Cinema Moderno",
  sottotitolo: "Sala d'essai",
  indirizzo: "Via Trotti 27",
  cap: "15121",
  citta: "Alessandria",
  dal: 1938,
  posti: 180,
  file: 12,
  postiPerFila: 15,
  sito: "https://cinema-moderno.vercel.app",
  email: "cassa@cinemamoderno.example",
  cassa: "La cassa apre 40 minuti prima del primo spettacolo e chiude 15 minuti dopo l'inizio dell'ultimo.",
  arrivare: [
    "Otto minuti a piedi dalla stazione: corso Roma, poi via Trotti fino al numero 27.",
    "Parcheggio di piazza Garibaldi a 300 metri, gratuito dopo le 20.",
    "Rastrelliera per le bici nel cortile, coperta.",
  ],
  storia: [
    "Aperto nel 1938 come Cinema Moderno, con le stesse poltrone di velluto che hanno ancora i numeri di ottone sullo schienale. Chiuso nel 1994, riaperto nel 2011 da un'associazione di spettatori che si è comprata i muri un posto alla volta.",
    "Oggi proiettiamo in digitale 4K e, quando la copia esiste, in pellicola 35 mm con il proiettore del 1962 che sta ancora in cabina. Il film parte all'ora scritta: niente pubblicità, al massimo un trailer.",
  ],
  tecnica: [
    ["Schermo", "8 × 3,4 m, telo microforato"],
    ["Proiezione", "Digitale 4K e pellicola 35 mm"],
    ["Audio", "5.1, tarato per la sala vuota a metà"],
    ["Poltrone", "180 in 12 file, corridoio centrale"],
    ["Accessibilità", "4 spazi per carrozzina in fila L, ingresso a raso, anello a induzione per apparecchi acustici"],
  ] as [string, string][],
};

export const TARIFFE = {
  intero: { nome: "Intero", prezzo: 800, nota: "Tutti gli spettacoli" },
  ridotto: { nome: "Ridotto", prezzo: 600, nota: "Under 26 e over 65, con documento" },
  cineforum: { nome: "Cineforum", prezzo: 500, nota: "Il mercoledì alle 21, per tutti" },
  dieci: { nome: "Tessera 10 ingressi", prezzo: 5500, nota: "Valida 12 mesi, anche in due la stessa sera" },
} as const;

export const SOCIO = {
  prezzo: 1500,
  stagione: "2026/27",
  vantaggi: [
    "Il ridotto a 6 € su tutti gli spettacoli, a qualunque età",
    "Un voto sui titoli della stagione del cineforum",
    "Le anteprime per soci, due volte al mese, la domenica mattina",
  ],
};

export const SCUOLE = {
  quando: "Martedì e giovedì alle 9:30",
  prezzo: 400,
  punti: [
    "4 € a studente, docenti accompagnatori gratis",
    "Scheda didattica del film e incontro di 20 minuti dopo la proiezione",
    "Titoli scelti per età: primaria, medie, superiori",
    "Prenotazione per classi entro il venerdì precedente",
  ],
};
