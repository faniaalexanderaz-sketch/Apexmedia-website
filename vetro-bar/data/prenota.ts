// Prenotazione tavoli: aperitivo e privé.

export const SLOT_APERITIVO = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];
export const SLOT_SERATA = ["23:00", "23:30", "00:30"];

export const APERITIVO = {
  nome: "Tavolo aperitivo",
  orario: "18:00 – 21:00",
  quando: "Tutti i giorni",
  costo: 0,
  aTesta: 8,
  testo: "Prenotare è gratis. Al tavolo spendi quello che bevi: in media 8 € a testa, piattino compreso.",
  persone: { min: 2, max: 10 },
};

export const PRIVE = {
  nome: "Tavolo o privé per la serata",
  orario: "dalle 23:00",
  quando: "Venerdì e sabato",
  testo: "Il tavolo è tuo per tutta la notte, l'ingresso è compreso per tutti. Si prenota con una bottiglia.",
  persone: { min: 4, max: 14 },
};

export type Pacchetto = { id: string; nome: string; prezzo: number; persone: number; cosa: string; scelto?: boolean };

export const PACCHETTI: Pacchetto[] = [
  { id: "tavolo", nome: "Tavolo", prezzo: 150, persone: 6, cosa: "Una bottiglia di gin, vodka o rum con 6 mixer. Tavolo alto vicino al bancone." },
  { id: "prive", nome: "Privé", prezzo: 280, persone: 10, cosa: "Due bottiglie a scelta con mixer, divanetto rialzato vicino alla console.", scelto: true },
  { id: "console", nome: "Privé console", prezzo: 450, persone: 14, cosa: "Magnum di Franciacorta e due bottiglie, il privé di fianco al DJ. Si vede tutto, si sente tutto." },
];
