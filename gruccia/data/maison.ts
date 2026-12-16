// Tutti i dati della maison (attività NON reale: demo Apex Media).

export const MAISON = {
  nome: "GRUCCIA",
  sottotitolo: "Maison · Alessandria",
  via: "Corso Roma 112",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  lat: 44.9128,
  lng: 8.6155,
  sito: "https://apex-demo-gruccia.vercel.app",
  email: "maison@gruccia.example",
  telefono: "0131 000 112",
  // Link WhatsApp senza numero: la demo non ha un contatto vero.
  whatsapp: (testo: string) => `https://wa.me/?text=${encodeURIComponent(testo)}`,
  orari: [
    { giorni: "Martedì – sabato", ore: "10.00 – 13.00 · 15.30 – 19.30" },
    { giorni: "Lunedì", ore: "15.30 – 19.30" },
    { giorni: "Su appuntamento", ore: "anche fuori orario, fino alle 21.00" },
  ],
  consulente: "Elena",
  disclaimer: "Demo realizzata da Apex Media. Attività e collezione non reali.",
  notaDemo: "Demo: nessun dato inviato, nessun pagamento.",
} as const;

/** I capitoli dello specchio dopo la collezione. Le tre ante cambiano funzione. */
export const ATELIER = [
  { anta: "sinistra", img: "atelier-taglio", momento: "Taglio", frase: "Il gesso segna, la forbice segue. Un cappotto sono trentadue pezzi, tagliati uno per uno.", alt: "Mani che segnano con il gesso un panno di lana cammello sul banco di taglio" },
  { anta: "centro", img: "atelier-cucitura", momento: "Cucitura", frase: "Il collo si imbastisce a mano: novecento punti, perché resti morbido per vent'anni.", alt: "Mani che imbastiscono a mano il collo di una giacca sotto la lampada" },
  { anta: "destra", img: "atelier-stiro", momento: "Stiratura", frase: "Il vapore dà la forma. Il ferro pesa sei chili e non ha fretta.", alt: "Ferro da stiro con il vapore sopra la spalla di un cappotto" },
] as const;

export const STORIA = [
  { anno: "1987", img: "vetrina-1987", titolo: "Una vetrina in Corso Roma", testo: "Lucia Gerbi apre con dodici cappotti e una gruccia di legno in vetrina. Il nome viene da lì." },
  { anno: "2009", img: "atelier-rotoli", titolo: "La prima linea d'atelier", testo: "Sei capi cuciti da due laboratori di Biella e Casale. Oggi i laboratori sono sette, tutti a meno di un giorno di strada." },
  { anno: "2026", img: "boutique-specchio", titolo: "Il camerino resta aperto la sera", testo: "Su appuntamento la boutique chiude al pubblico: un'ora, una consulente, i capi già pronti nella vostra taglia." },
] as const;

export const BOUTIQUE = {
  centro: { img: "boutique-sera", alt: "La boutique vuota di sera, luci basse, cappotti appesi su grucce di legno" },
  sinistra: { img: "boutique-poltrona", alt: "La poltrona del camerino in velluto, accanto a una tenda pesante" },
  destra: { img: "boutique-campioni", alt: "Il tavolo dei campioni con mazzette di tessuti e un metro da sarto" },
} as const;
