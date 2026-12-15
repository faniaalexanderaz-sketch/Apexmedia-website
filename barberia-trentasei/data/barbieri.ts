import type { Fascia } from "./orari";

export type Barbiere = {
  id: "davide" | "samir";
  nome: string;
  foto: string;
  altFoto: string;
  specialita: string;
  dal: number;
  mano: string;
  attrezzo: string;
  frase: string;
  /** Turni per giorno della settimana (0 = domenica). Assente = non lavora. */
  turni: Partial<Record<number, Fascia[]>>;
  /** Quanto è piena la sua agenda, in percentuale, per giorno. */
  pienezza: Partial<Record<number, number>>;
};

const giornata = (pausa: [string, string], da = "09:00", a = "19:30"): Fascia[] => [
  { da, a: pausa[0] },
  { da: pausa[1], a },
];

export const BARBIERI: Barbiere[] = [
  {
    id: "davide",
    nome: "Davide",
    foto: "/img/davide.webp",
    altFoto: "Davide guarda in macchina e tiene le forbici aperte davanti a sé",
    specialita: "Tagli classici a forbice, riga laterale",
    dal: 2010,
    mano: "Destra",
    attrezzo: "Forbici da 6 pollici",
    frase: "Prima ti ascolto, poi taglio. Di solito in quest'ordine.",
    turni: {
      2: giornata(["13:00", "14:00"]),
      3: giornata(["13:00", "14:00"]),
      4: giornata(["13:00", "14:00"]),
      5: giornata(["13:00", "14:00"]),
      6: giornata(["13:00", "13:30"]),
    },
    pienezza: { 2: 45, 3: 50, 4: 55, 5: 65, 6: 80 },
  },
  {
    id: "samir",
    nome: "Samir",
    foto: "/img/samir.webp",
    altFoto: "Samir, con il cappellino, rifinisce la sfumatura di un cliente in poltrona",
    specialita: "Sfumature a zero e disegni a rasoio",
    dal: 2017,
    mano: "Sinistra",
    attrezzo: "Macchinetta a filo",
    frase: "Una sfumatura si giudica da dietro. Io guardo sempre da dietro.",
    // Samir copre la sera lunga del giovedì: entra più tardi.
    turni: {
      2: giornata(["13:30", "14:30"], "09:30"),
      3: giornata(["13:30", "14:30"], "09:30"),
      4: giornata(["15:00", "15:30"], "11:00", "21:00"),
      5: giornata(["13:30", "14:30"], "09:30"),
      6: giornata(["13:30", "14:00"], "09:00"),
    },
    pienezza: { 2: 35, 3: 40, 4: 60, 5: 60, 6: 85 },
  },
];

export const barbiere = (id: string) => BARBIERI.find((b) => b.id === id);
