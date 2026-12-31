import type { Fascia } from "./orari";

export type Stylist = {
  id: "giulia" | "marco" | "irene";
  nome: string;
  ruolo: string;
  specialita: string;
  foto: string;
  /** misure del ritaglio */
  w: number;
  h: number;
  alt: string;
  /** Turni per giorno della settimana. */
  turni: Record<number, Fascia[]>;
  /** Quanto è piena l’agenda per giorno (0–100): rende diverse le agende. */
  pienezza: Record<number, number>;
};

export const STYLIST: Stylist[] = [
  {
    id: "giulia",
    nome: "Giulia Ferrero",
    ruolo: "Fondatrice, colorista",
    specialita: "Balayage, schiariture, correzioni colore",
    foto: "/ritagli/giulia.webp",
    w: 555,
    h: 804,
    alt: "Giulia Ferrero, capelli corti e colletto bianco, mano sotto il mento",
    turni: {
      2: [{ da: "09:00", a: "17:00" }],
      3: [{ da: "09:00", a: "17:00" }],
      4: [{ da: "12:00", a: "21:00" }],
      5: [{ da: "09:00", a: "17:00" }],
      6: [{ da: "09:00", a: "16:00" }],
    },
    pienezza: { 2: 55, 3: 60, 4: 70, 5: 75, 6: 85 },
  },
  {
    id: "marco",
    nome: "Marco Bassi",
    ruolo: "Taglio",
    specialita: "Tagli corti, uomo, forme geometriche",
    foto: "/ritagli/marco.webp",
    w: 545,
    h: 805,
    alt: "Marco Bassi, dolcevita nero e barba corta",
    turni: {
      2: [{ da: "10:00", a: "19:00" }],
      3: [{ da: "10:00", a: "19:00" }],
      4: [{ da: "13:00", a: "21:00" }],
      5: [{ da: "10:00", a: "19:00" }],
      6: [{ da: "09:00", a: "17:00" }],
    },
    pienezza: { 2: 40, 3: 45, 4: 55, 5: 60, 6: 80 },
  },
  {
    id: "irene",
    nome: "Irene Costa",
    ruolo: "Colore fashion, sposa",
    specialita: "Lavanda, pastello, raccolti da cerimonia",
    foto: "/ritagli/irene.webp",
    w: 480,
    h: 804,
    alt: "Irene Costa di profilo, capelli raccolti, braccia conserte",
    turni: {
      2: [{ da: "09:00", a: "13:00" }, { da: "14:00", a: "19:00" }],
      3: [{ da: "09:00", a: "13:00" }, { da: "14:00", a: "19:00" }],
      4: [{ da: "09:00", a: "13:00" }, { da: "14:00", a: "19:00" }],
      5: [{ da: "09:00", a: "13:00" }, { da: "14:00", a: "19:00" }],
      6: [{ da: "09:00", a: "13:00" }, { da: "14:00", a: "18:00" }],
    },
    pienezza: { 2: 50, 3: 35, 4: 50, 5: 65, 6: 80 },
  },
];

export const stylist = (id: string) => STYLIST.find((s) => s.id === id);
