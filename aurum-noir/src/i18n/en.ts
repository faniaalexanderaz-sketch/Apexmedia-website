import type { Dizionario } from "./it";

export const en: Dizionario = {
  nav: { boutique: "Boutique", caviale: "Caviar", iberico: "Ibérico", italia: "Italy", tartufo: "Truffle", mare: "From the sea", cofanetti: "Gift boxes", riserva: "Reserve", regali: "Corporate gifts", maison: "The Maison" },
  carrello: {
    titolo: "Your bag",
    vuoto: "Your bag is empty.",
    vuotoCta: "Discover Black Gold",
    aggiungi: "Add",
    aggiunto: "Added",
    rimuovi: "Remove",
    subtotale: "Subtotal",
    spedizione: "Shipping",
    totale: "Total",
    cta: "Checkout",
    gratis: "Free",
    soglia: (mancano: string) => `${mancano} away from free chilled delivery`,
    sogliaRaggiunta: "Free chilled delivery",
    upsell: "Complete the ritual",
    spedizioni: (n: number) => (n === 1 ? "1 shipment" : `${n} separate shipments`),
  },
  fiducia: {
    provenienza: "Traced origin",
    freddo: "Cold chain 0–4 °C",
    consegna: "Chilled delivery 24/48 h",
    pagamenti: "Secure payments",
  },
  concierge: { bottone: "Talk to the Concierge", breve: "Concierge" },
  intro: { salta: "Skip" },
  cookie: {
    testo: "We use technical cookies for your bag and, only with your consent, analytics and marketing cookies to measure and improve our campaigns.",
    accetta: "Accept all",
    rifiuta: "Reject",
    personalizza: "Customise",
    salva: "Save choices",
    analisi: "Analytics (Google Analytics 4)",
    marketing: "Marketing (Meta Pixel and Conversions API)",
  },
};
