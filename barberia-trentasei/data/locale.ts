// Dati della bottega. Per un cliente vero si cambia solo questo file (e gli altri in /data).

export const LOCALE = {
  nome: "Barberia Trentasei",
  breve: "Trentasei",
  // Si chiama come il numero civico.
  via: "Via San Lorenzo 36",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  telefono: "0131 252 836",
  telefonoLink: "+390131252836",
  mappa: "https://www.google.com/maps/search/?api=1&query=Via+San+Lorenzo+36+Alessandria",
  coordinate: { lat: 44.9128, lng: 8.6146 },
  apex: "https://infoapex.eu",
  sito: process.env.NEXT_PUBLIC_SITE_URL ?? "https://barberia-trentasei.vercel.app",
} as const;

export const COME_ARRIVARE = [
  { titolo: "A piedi", testo: "Due minuti da Piazza della Libertà, dieci dalla stazione lungo Corso Roma." },
  { titolo: "In macchina", testo: "Parcheggio a pagamento in Piazza della Libertà, poi tre minuti a piedi. In Via San Lorenzo è zona a traffico limitato." },
  { titolo: "In bici", testo: "Rastrelliera davanti alla vetrina: legala pure lì." },
] as const;

/** Prodotti usati in bottega, per tipologia (niente marchi). */
export const PRODOTTI = ["pomata opaca", "cera all'acqua", "olio da barba", "balsamo dopobarba senza alcol", "schiuma calda da rasatura"];

export const REGOLE = [
  "Se arrivi con più di 10 minuti di ritardo, accorciamo il servizio.",
  "Non puoi venire? Spostalo dal link nel messaggio, anche un'ora prima.",
  "Bambini sotto i 12 anni: con un adulto, il seggiolino ce l'abbiamo noi.",
];

export const GIFT = {
  importi: [20, 30, 50],
  validita: "12 mesi",
  maxMessaggio: 90,
};
