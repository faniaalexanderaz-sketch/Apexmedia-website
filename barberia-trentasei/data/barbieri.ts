import type { Fascia } from "./orari";

export type Taglio = { nome: string; foto: string };

export type Barbiere = {
  id: "davide" | "samir";
  nome: string;
  numero: string;
  foto: string;
  altFoto: string;
  specialita: string;
  dal: number;
  mano: string;
  attrezzo: string;
  frase: string;
  colore: "verde" | "mattone";
  tagli: Taglio[];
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
    numero: "N° 1",
    foto: "/img/davide.webp",
    altFoto: "Davide con il cappello di paglia mentre rifinisce un taglio a un cliente",
    specialita: "Tagli classici a forbice, riga laterale",
    dal: 2010,
    mano: "destra",
    attrezzo: "forbici da 6 pollici",
    frase: "Prima ti ascolto, poi taglio. Di solito in quest'ordine.",
    colore: "verde",
    tagli: [
      { nome: "Pompadour", foto: "/img/lavoro-pompadour.webp" },
      { nome: "Riga laterale", foto: "/img/lavoro-classico-riga.webp" },
      { nome: "Barba a forbice", foto: "/img/lavoro-barba-forbici.webp" },
      { nome: "Primo taglio", foto: "/img/bambino.webp" },
    ],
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
    numero: "N° 2",
    foto: "/img/samir.webp",
    altFoto: "Samir mentre fissa con lo spray una sfumatura appena fatta",
    specialita: "Sfumature a zero e disegni a rasoio",
    dal: 2017,
    mano: "sinistra",
    attrezzo: "macchinetta a filo",
    frase: "Una sfumatura si giudica da dietro. Io guardo sempre da dietro.",
    colore: "mattone",
    tagli: [
      { nome: "Sfumatura con disegno", foto: "/img/lavoro-sfumatura-disegno.webp" },
      { nome: "Sfumatura alta", foto: "/img/lavoro-sfumatura-alta.webp" },
      { nome: "Lati a zero, chignon", foto: "/img/lavoro-chignon.webp" },
      { nome: "Barba a pettine", foto: "/img/lavoro-barba-pettine.webp" },
    ],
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
