// Testi dell'interfaccia. I contenuti del catalogo restano nei dati prodotto.
export const it = {
  nav: { boutique: "Boutique", caviale: "Caviale", iberico: "Ibérico", italia: "Italia", tartufo: "Tartufo", mare: "Dal mare", cofanetti: "Cofanetti", riserva: "Riserva", regali: "Regali aziendali", maison: "La Maison" },
  carrello: {
    titolo: "Il tuo carrello",
    vuoto: "Il carrello è vuoto.",
    vuotoCta: "Scopri l'Oro Nero",
    aggiungi: "Aggiungi",
    aggiunto: "Aggiunto",
    rimuovi: "Rimuovi",
    subtotale: "Subtotale",
    spedizione: "Spedizione",
    totale: "Totale",
    cta: "Procedi all'ordine",
    gratis: "Gratuita",
    soglia: (mancano: string) => `Ancora ${mancano} per la spedizione refrigerata gratuita`,
    sogliaRaggiunta: "Spedizione refrigerata gratuita",
    upsell: "Completa il rito",
    spedizioni: (n: number) => (n === 1 ? "1 spedizione" : `${n} spedizioni separate`),
  },
  fiducia: {
    provenienza: "Provenienza tracciata",
    freddo: "Catena del freddo 0–4 °C",
    consegna: "Consegna refrigerata 24/48 h",
    pagamenti: "Pagamenti sicuri",
  },
  concierge: { bottone: "Parla con il Concierge", breve: "Concierge" },
  intro: { salta: "Salta" },
  cookie: {
    testo: "Usiamo cookie tecnici per il carrello e, solo con il tuo consenso, cookie di analisi e marketing per misurare e migliorare le campagne.",
    accetta: "Accetta tutti",
    rifiuta: "Rifiuta",
    personalizza: "Personalizza",
    salva: "Salva le scelte",
    analisi: "Analisi (Google Analytics 4)",
    marketing: "Marketing (Meta Pixel e Conversions API)",
  },
};
export type Dizionario = typeof it;
