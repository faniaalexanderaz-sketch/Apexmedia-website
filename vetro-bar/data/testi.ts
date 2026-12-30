// Tutti i testi che cambiano tra Giorno e Notte. Frasi corte, con un fatto dentro: un'ora, un prezzo, una via.

export type Doppio = { giorno: string; notte: string };

export const TESTI = {
  hero: {
    // Ogni riga del titolo è larga quanto la colonna: parole corte.
    titolo: {
      giorno: ["Bar", "caffetteria", "in Via Vochieri"],
      notte: ["Venerdì", "e sabato", "si balla"],
    },
    testo: {
      giorno: "Cornetti sfornati alle 6:40, pranzo servito in 30 minuti, spritz con il piattino dalle 18.",
      notte: "Dalle 23:30 spostiamo i tavoli e la sala diventa pista. La lista chiude alle 23:30.",
    },
    cta: { giorno: "Prenota un tavolo", notte: "Mettiti in lista" },
    secondario: { giorno: "Vedi il listino", notte: "Vedi le serate" },
  },
  serate: {
    titolo: { giorno: "Il weekend", notte: "Prossime serate" },
    testo: {
      giorno: "Venerdì e sabato dalle 23:30 la sala diventa pista.",
      notte: "Venerdì e sabato, più le date speciali. In lista entri fino alle 23:30, dopo si paga alla porta.",
    },
  },
  menu: {
    titolo: { giorno: "Cosa si beve e si mangia", notte: "Cosa si beve" },
  },
  quiz: {
    titolo: { giorno: "Non sai cosa ordinare alle 18?", notte: "Cosa bevo stasera?" },
  },
  spazio: {
    titolo: { giorno: "Un bar, un cortile, una sala", notte: "Stesso posto, altra luce" },
  },
  prenota: {
    titolo: { giorno: "Un tavolo per l'aperitivo", notte: "Tavoli e privé" },
  },
  info: {
    titolo: { giorno: "Dove siamo", notte: "Come ci trovi" },
  },
  ponte: {
    testo: {
      giorno: "Venerdì e sabato dalle 23:30 la sala diventa pista.",
      notte: "Dalle 7 del mattino siamo un bar: cornetti, pranzo veloce, aperitivo.",
    },
    tasto: { giorno: "Accendi la notte", notte: "Torna al giorno" },
  },
  stato: {
    apertoFino: "Aperto · chiude alle",
  },
} as const;
