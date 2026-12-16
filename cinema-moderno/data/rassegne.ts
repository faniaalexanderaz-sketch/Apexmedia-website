export type Rassegna = {
  id: string;
  titolo: string;
  quando: string;
  periodo: string;
  testo: string;
  film: string[];
};

export const RASSEGNE: Rassegna[] = [
  {
    id: "notte",
    titolo: "Le città di notte",
    quando: "Venerdì e sabato 21:15 · domenica 21:00",
    periodo: "11 dicembre – 31 gennaio",
    testo:
      "Tre film girati quasi tutti dopo il tramonto, in tre città del Nord dove d'inverno il giorno dura sei ore. In lingua originale, con i sottotitoli: si sente la città com'è.",
    film: ["ostenda", "halbe", "cani"],
  },
  {
    id: "registe",
    titolo: "Registe italiane",
    quando: "Lunedì 18:30 e 21:15 · sabato 16:00",
    periodo: "Tutto l'inverno",
    testo:
      "Tre film diretti da donne, usciti negli ultimi due anni e rimasti in sala una settimana sola. Li teniamo il tempo che serve, e il lunedì delle 21:15 ne parliamo dopo i titoli di coda.",
    film: ["ore", "mareggiata", "vetro"],
  },
  {
    id: "muto",
    titolo: "Il muto col pianoforte",
    quando: "Domenica 17:00",
    periodo: "Una domenica sì, una pure",
    testo:
      "Copie restaurate di film muti, con Elena Morra al pianoforte sotto lo schermo. Accompagna a memoria e non suona mai due volte lo stesso film allo stesso modo.",
    film: ["faro", "verrier"],
  },
];
