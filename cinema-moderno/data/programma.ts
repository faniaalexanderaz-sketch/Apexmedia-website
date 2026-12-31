// Settimana tipo del Cinema Moderno. Il programma dei prossimi 14 giorni
// si calcola in src/lib/programma.ts a partire da qui.
export type Tipo = "normale" | "vo" | "cineforum" | "muto" | "registe";

export type Spettacolo = { ora: string; film: string; tipo: Tipo };

// 0 = domenica … 6 = sabato. "settimana" alterna titoli tra settimane pari e dispari.
export const SETTIMANA: Record<number, (settimana: number) => Spettacolo[]> = {
  1: (s) => [
    { ora: "18:30", film: s % 2 ? "ore" : "mareggiata", tipo: "registe" },
    { ora: "21:15", film: s % 2 ? "mareggiata" : "ore", tipo: "registe" },
  ],
  2: () => [{ ora: "21:00", film: "fiume", tipo: "normale" }],
  3: (s) => [
    { ora: "18:30", film: "fiume", tipo: "normale" },
    { ora: "21:00", film: CINEFORUM[s % CINEFORUM.length], tipo: "cineforum" },
  ],
  4: () => [
    { ora: "18:30", film: "abril", tipo: "vo" },
    { ora: "21:15", film: "fiume", tipo: "normale" },
  ],
  5: (s) => [
    { ora: "18:30", film: "fiume", tipo: "normale" },
    { ora: "21:15", film: s % 2 ? "halbe" : "ostenda", tipo: "vo" },
  ],
  6: (s) => [
    { ora: "16:00", film: "vetro", tipo: "registe" },
    { ora: "18:30", film: "abril", tipo: "vo" },
    { ora: "21:15", film: s % 2 ? "ostenda" : "halbe", tipo: "vo" },
  ],
  0: (s) => [
    { ora: "17:00", film: s % 2 ? "verrier" : "faro", tipo: "muto" },
    { ora: "21:00", film: "cani", tipo: "vo" },
  ],
};

export const CINEFORUM = ["gorizia", "abril", "vetro", "ostenda"];

// Giorni speciali (MM-GG): sostituiscono la settimana tipo.
export const ECCEZIONI: Record<string, { nota: string; spettacoli: Spettacolo[] }> = {
  "12-24": { nota: "Vigilia: un solo spettacolo, poi tutti a casa", spettacoli: [{ ora: "16:00", film: "faro", tipo: "muto" }] },
  "12-25": { nota: "Natale: apriamo alle 17", spettacoli: [{ ora: "17:00", film: "vetro", tipo: "registe" }, { ora: "21:00", film: "ostenda", tipo: "vo" }] },
  "12-31": { nota: "Ultimo dell'anno: film e brindisi in foyer", spettacoli: [{ ora: "21:15", film: "halbe", tipo: "vo" }] },
};

export const ETICHETTA: Record<Tipo, string> = {
  normale: "Prima visione",
  vo: "V.O. sottotitolata",
  cineforum: "Cineforum",
  muto: "Muto con pianoforte dal vivo",
  registe: "Registe italiane",
};
