import type { Centesimi } from "./tipi";

export interface Zona {
  id: "z1" | "z2" | "z3";
  nome: string;
  costo: Centesimi;
  /** Minuti, da/a. */
  tempo: [number, number];
  /** Ordine minimo per la consegna (0 = nessuno). */
  minimo: Centesimi;
  quartieri: string[];
  /** Colore della zona sulla mappa. */
  colore: string;
}

export const SOGLIA_GRATIS: Centesimi = 3000;
export const TEMPO_ASPORTO: [number, number] = [20, 25];

export const ZONE: Zona[] = [
  {
    id: "z1",
    nome: "Centro",
    costo: 250,
    tempo: [30, 40],
    minimo: 0,
    quartieri: ["Centro", "Borgo Rovereto", "Pista", "Galimberti", "Piazza Genova"],
    colore: "#E5482F",
  },
  {
    id: "z2",
    nome: "Primo giro",
    costo: 350,
    tempo: [35, 45],
    minimo: 0,
    quartieri: ["Cristo", "Orti", "Borgo Cittadella", "Villaggio Europa", "Pista Nuova", "Galassia"],
    colore: "#F7B7A3",
  },
  {
    id: "z3",
    nome: "Frazioni vicine",
    costo: 450,
    tempo: [45, 55],
    minimo: 2000,
    quartieri: ["Spinetta Marengo", "San Michele", "Valle San Bartolomeo", "Valmadonna", "Cabanette", "Mandrogne"],
    colore: "#A8C66C",
  },
];

/** CAP di Alessandria: 15121 è la città (serve il quartiere), 15122 le frazioni. */
export const CAP: Record<string, Zona["id"] | "citta"> = {
  "15121": "citta",
  "15122": "z3",
};

export const TUTTI_I_QUARTIERI = ZONE.flatMap((z) => z.quartieri.map((q) => ({ quartiere: q, zona: z.id })));
