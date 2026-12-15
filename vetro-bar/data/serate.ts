// Le serate. Il calendario si calcola da solo: venerdì e sabato, più le date speciali.

export type Genere = "house" | "afro house" | "anni 2000" | "reggaeton" | "deep house" | "italo disco";

export type Format = {
  id: string;
  nome: string;
  dj: string;
  genere: string;
  frase: string;
  prezzo: number; // ingresso in lista, con un drink
  porta: number; // ingresso alla porta dopo le 23:30
  capienza: number; // posti in lista
  inizio: string;
  fine: string;
};

/** I format a rotazione. Venerdì e sabato pescano da liste diverse. */
export const VENERDI: Format[] = [
  { id: "profondo", nome: "Profondo", dj: "Neri b2b Ferro", genere: "Deep house", frase: "Cassa dritta, luci basse, nessuna fretta.", prezzo: 10, porta: 15, capienza: 120, inizio: "23:30", fine: "03:00" },
  { id: "polvere", nome: "Polvere d'oro", dj: "Kalò", genere: "Afro house", frase: "Percussioni fino alle 3. Scarpe comode, fidati.", prezzo: 10, porta: 15, capienza: 120, inizio: "23:30", fine: "03:00" },
  { id: "calore", nome: "Calore", dj: "La Morales", genere: "Reggaeton", frase: "Il venerdì più rumoroso di Alessandria. Ci hanno già scritto i vicini.", prezzo: 10, porta: 15, capienza: 130, inizio: "23:30", fine: "03:00" },
];

export const SABATO: Format[] = [
  { id: "vetro-rotto", nome: "Vetro Rotto", dj: "Tommy Fax", genere: "Anni 2000", frase: "Tutto quello che cantavi in macchina nel 2004. Sì, anche quella.", prezzo: 10, porta: 15, capienza: 150, inizio: "23:30", fine: "03:00" },
  { id: "sabato-house", nome: "Luce Spenta", dj: "Marta Velluto", genere: "House", frase: "House classica, vinili veri, una sola regola: niente telefoni alzati per tutta la canzone.", prezzo: 12, porta: 15, capienza: 140, inizio: "23:30", fine: "03:00" },
  { id: "italo", nome: "Riviera", dj: "Gigi Sabbia", genere: "Italo disco", frase: "Sintetizzatori, giacche con le spalline, zero vergogna.", prezzo: 10, porta: 15, capienza: 140, inizio: "23:30", fine: "03:00" },
];

/** Date speciali (MM-DD): sostituiscono il format o aggiungono una serata in un giorno qualunque. */
export const SPECIALI: Record<string, Format> = {
  "12-31": {
    id: "capodanno", nome: "L'ultimo vetro", dj: "Marta Velluto + Tommy Fax", genere: "House, poi anni 2000",
    frase: "Brindisi a mezzanotte in cortile, poi si torna dentro fino alle 4. Calice di bollicine compreso.",
    prezzo: 35, porta: 45, capienza: 160, inizio: "22:30", fine: "04:00",
  },
};

/** Sere in cui il club resta chiuso anche se è venerdì o sabato. */
export const SERATE_CHIUSE = ["12-25", "01-01"];
