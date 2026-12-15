import type { Fascia } from "./orari";

export type Barbiere = {
  id: "luca" | "matteo";
  nome: string;
  dal: number;
  mano: string;
  testo: string;
  foto: string;
  alt: string;
  /** Turni per giorno della settimana (0 = domenica). Assente = non lavora. */
  turni: Partial<Record<number, Fascia[]>>;
  /** Quanto è piena la sua agenda, in percentuale, per giorno. */
  pienezza: Partial<Record<number, number>>;
};

const giornata = (da: string, pausa: [string, string], a: string): Fascia[] => [
  { da, a: pausa[0] },
  { da: pausa[1], a },
];

export const BARBIERI: Barbiere[] = [
  {
    id: "luca",
    nome: "Luca",
    dal: 2012,
    mano: "Forbici",
    testo: "Tagli classici e capelli lunghi. Lavora quasi solo a forbice e parla poco mentre taglia.",
    foto: "/img/sala.webp",
    alt: "Luca in camicia bianca mentre sistema un taglio",
    turni: {
      2: giornata("09:30", ["13:00", "14:00"], "19:30"),
      3: giornata("09:30", ["13:00", "14:00"], "19:30"),
      4: giornata("09:30", ["13:00", "14:00"], "17:30"),
      5: giornata("09:30", ["13:00", "14:00"], "19:30"),
      6: giornata("09:00", ["13:00", "13:30"], "18:00"),
    },
    pienezza: { 2: 14, 3: 16, 4: 20, 5: 22, 6: 30 },
  },
  {
    id: "matteo",
    nome: "Matteo",
    dal: 2018,
    mano: "Sfumature",
    testo: "Sfumature, contorni a lama e barbe. Il giovedì resta fino a chiusura, il martedì entra alle undici.",
    foto: "/img/matteo.webp",
    alt: "Matteo fissa con lo spray una sfumatura appena finita",
    turni: {
      2: giornata("11:00", ["14:00", "14:30"], "19:30"),
      3: giornata("09:30", ["13:30", "14:30"], "19:30"),
      4: giornata("09:30", ["13:30", "14:30"], "19:30"),
      5: giornata("09:30", ["13:30", "14:30"], "19:30"),
      6: giornata("09:00", ["13:30", "14:00"], "18:00"),
    },
    pienezza: { 2: 12, 3: 18, 4: 16, 5: 24, 6: 32 },
  },
];

export const barbiere = (id: string) => BARBIERI.find((b) => b.id === id);
