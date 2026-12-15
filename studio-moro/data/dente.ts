// I quattro passaggi del dente in sezione: stesso testo nella versione 3D e nelle tavole statiche.
export const PASSI_DENTE = [
  {
    id: "smalto",
    titolo: "Smalto",
    testo: "Lo smalto non si rigenera. Per questo la prevenzione conta più di tutto.",
    nota: "È lo strato più duro del corpo, ma è sottile: 1–2 mm.",
  },
  {
    id: "interno",
    titolo: "Dentina e polpa",
    testo: "Sotto lo smalto c'è la dentina, poi la polpa con il nervo. Una carie presa presto si chiude con un'otturazione; presa tardi, serve una devitalizzazione.",
    nota: "Per questo il controllo ogni sei mesi costa meno di tutto il resto.",
  },
  {
    id: "radice",
    titolo: "Radice",
    testo: "La radice tiene il dente nell'osso. Gengive sane la proteggono: è il lavoro dell'igiene professionale.",
    nota: "Se la gengiva sanguina quando ti lavi i denti, è il momento di dircelo.",
  },
  {
    id: "impianto",
    titolo: "Impianto",
    testo: "Se un dente non si può salvare, una vite in titanio prende il posto della radice e una corona in ceramica quello del dente.",
    nota: "Da 1.200 € per impianto con corona. Il preventivo vero dopo la TAC.",
  },
] as const;
