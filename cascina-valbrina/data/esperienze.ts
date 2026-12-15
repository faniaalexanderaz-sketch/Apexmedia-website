// Esperienze in cantina. Prezzi a persona in centesimi, durate in minuti.
// Mesi: 1 = gennaio. Giorni della settimana: 0 = domenica.

export type Esperienza = {
  slug: "degustazione" | "passeggiata" | "pranzo";
  nome: string;
  breve: string;
  prezzo: number;
  durata: number;
  turni: string[];
  mesi: number[];
  giorni: number[];
  cosa: string[];
  nota: string;
  foto: string;
};

export const CAPIENZA_TURNO = 12;
export const ULTIMI_POSTI = 3;

const TUTTI_I_MESI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const ESPERIENZE: Esperienza[] = [
  {
    slug: "degustazione",
    nome: "Degustazione in cantina",
    breve: "Degustazione",
    prezzo: 2000,
    durata: 60,
    turni: ["11:00", "15:30", "17:30"],
    mesi: TUTTI_I_MESI,
    giorni: [0, 2, 3, 4, 5, 6],
    cosa: [
      "Visita all'infernot scavato nella pietra da cantoni",
      "4 vini: Cortese, Grignolino, Barbera d'Asti, Barbera Superiore",
      "Grissini stirati a mano e toma di Murazzano",
    ],
    nota: "Si fa con qualunque tempo.",
    foto: "/foto/cantina.jpg",
  },
  {
    slug: "passeggiata",
    nome: "Passeggiata tra le vigne + degustazione",
    breve: "Passeggiata e degustazione",
    prezzo: 3500,
    durata: 120,
    turni: ["10:00", "15:00"],
    mesi: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    giorni: [0, 3, 4, 5, 6],
    cosa: [
      "2,5 km a piedi da Valle dei Merli al Bricco del Pozzo",
      "Si assaggia l'uva in vigna, quando c'è",
      "Degustazione di 5 vini con il metodo classico",
    ],
    nota: "Scarpe chiuse. Da marzo a novembre.",
    foto: "/foto/filari.jpg",
  },
  {
    slug: "pranzo",
    nome: "Pranzo in vigna",
    breve: "Pranzo in vigna",
    prezzo: 6500,
    durata: 180,
    turni: ["12:30"],
    mesi: [5, 6, 7, 8, 9, 10],
    giorni: [0, 5, 6],
    cosa: [
      "Tavolo lungo sotto il noce del Bricco del Pozzo",
      "Antipasti, agnolotti, dolce: cucina Ines, da 40 anni",
      "Tutti e sei i vini, a tavola",
    ],
    nota: "Solo da maggio a ottobre, venerdì, sabato e domenica. Se piove si mangia sotto il portico.",
    foto: "/foto/vignaiolo.jpg",
  },
];

/** Giorni in cui la cantina è chiusa a prescindere: mese-giorno. */
export const GIORNI_CHIUSI = ["12-24", "12-25", "12-26", "12-31", "01-01"];
/** Pausa invernale per la potatura: dal 7 al 31 gennaio. */
export const PAUSA = { mese: 1, dal: 7, al: 31 };

export const esperienzaDa = (slug: string) => ESPERIENZE.find((e) => e.slug === slug);
