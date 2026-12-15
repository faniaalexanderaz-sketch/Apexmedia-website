// Tutti i testi che cambiano tra Giorno e Notte. Una voce sola: ironica, notturna, mai da brochure.

export type Doppio = { giorno: string; notte: string };

export const TESTI = {
  hero: {
    occhiello: { giorno: "Bar caffetteria · aperitivo · Alessandria", notte: "Venerdì e sabato · DJ set dalle 23:30" },
    titolo: {
      giorno: ["Caffè alle 7.", "Spritz alle 18."],
      notte: ["Sabato si spegne", "la luce. Si alza", "il volume."],
    },
    testo: {
      giorno:
        "Di giorno siamo il bar sotto casa: cornetti sfornati alle 6:40, espresso a 1,30 €, un tagliere che arriva da solo con lo spritz.",
      notte:
        "Venerdì e sabato spostiamo i tavoli, abbassiamo le luci e il bancone diventa console. In lista entri a 10 € con un drink.",
    },
    cta: { giorno: "Prenota un tavolo per l'aperitivo", notte: "Mettiti in lista" },
    secondario: { giorno: "Vedi il menu", notte: "Le prossime serate" },
  },
  serate: {
    occhiello: { giorno: "Il weekend", notte: "In lista" },
    titolo: { giorno: "Quando chiude il bar, apre il resto", notte: "Prossime serate" },
    testo: {
      giorno: "Venerdì e sabato dalle 23:30 il bancone fa da console. Mettiti in lista adesso: alle 23 sarai occupato a scegliere la camicia.",
      notte: "Sei date, sei DJ. La lista chiude alle 23:30 o quando finiscono i posti: di solito succede prima la seconda.",
    },
  },
  menu: {
    occhiello: { giorno: "Il menu", notte: "Il bancone" },
    titolo: { giorno: "Si comincia col cornetto", notte: "Cosa si beve" },
  },
  quiz: {
    titolo: { giorno: "Non sai cosa ordinare alle 18?", notte: "Cosa bevo stasera?" },
  },
  spazio: {
    occhiello: { giorno: "Lo spazio", notte: "Lo spazio" },
    titolo: { giorno: "Un bar, un cortile, una pista", notte: "Stesso posto, altra luce" },
  },
  prenota: {
    occhiello: { giorno: "Prenota", notte: "Prenota" },
    titolo: { giorno: "Due modi per avere un tavolo", notte: "Un tavolo, o un privé" },
  },
  info: {
    titolo: { giorno: "Dove siamo", notte: "Come ci trovi" },
  },
  stato: {
    apertoFino: "Aperto · chiude alle",
  },
} as const;
