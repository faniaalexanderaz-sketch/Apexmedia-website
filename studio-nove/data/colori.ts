// "Trova il tuo colore": partenze naturali e risultati. Il livello è la scala dei parrucchieri
// (1 nero, 10 biondo chiarissimo): la differenza dice quanto bisogna schiarire.

export type Tinta = {
  id: string;
  nome: string;
  livello: number;
  /** radice (più scura), lunghezze, punte (più chiare): per i gradienti delle ciocche */
  hex: [string, string, string];
};

export type Famiglia = "Naturali" | "Caldi" | "Freddi" | "Fashion";
export type Risultato = Tinta & { famiglia: Famiglia; fashion?: boolean };

export const PARTENZE: Tinta[] = [
  { id: "nero", nome: "Nero", livello: 2, hex: ["#120e0c", "#1d1714", "#2a211c"] },
  { id: "castano-scuro", nome: "Castano scuro", livello: 3, hex: ["#22170f", "#33241a", "#463223"] },
  { id: "castano-chiaro", nome: "Castano chiaro", livello: 5, hex: ["#3e2a1c", "#5a3f2b", "#71523a"] },
  { id: "biondo-scuro", nome: "Biondo scuro", livello: 6, hex: ["#5a4130", "#7d5e43", "#977756"] },
  { id: "biondo", nome: "Biondo naturale", livello: 8, hex: ["#8a6b4c", "#b39064", "#c9aa7e"] },
  { id: "rosso", nome: "Rosso naturale", livello: 6, hex: ["#5e2614", "#86391f", "#a24d2a"] },
];

export const RISULTATI: Risultato[] = [
  { id: "cioccolato", nome: "Castano cioccolato", famiglia: "Naturali", livello: 4, hex: ["#2e1d14", "#4a2f20", "#5c3c29"] },
  { id: "miele", nome: "Biondo miele", famiglia: "Naturali", livello: 7, hex: ["#7e5631", "#b07f45", "#c89a5c"] },
  { id: "sabbia", nome: "Biondo sabbia", famiglia: "Naturali", livello: 8, hex: ["#9a8059", "#c4a77b", "#d8c09a"] },
  { id: "rame", nome: "Rame", famiglia: "Caldi", livello: 6, hex: ["#7a2f16", "#a8482a", "#c0603a"] },
  { id: "caramello", nome: "Caramello", famiglia: "Caldi", livello: 6, hex: ["#6b3e1f", "#9a6136", "#b47a4a"] },
  { id: "ciliegia", nome: "Rosso ciliegia", famiglia: "Caldi", livello: 5, hex: ["#4a0f15", "#7a1f25", "#932b30"] },
  { id: "castano-freddo", nome: "Castano freddo", famiglia: "Freddi", livello: 5, hex: ["#3a302b", "#5a4a40", "#6c5c51"] },
  { id: "cenere", nome: "Biondo cenere", famiglia: "Freddi", livello: 8, hex: ["#8c826f", "#b9ab90", "#cfc4ad"] },
  { id: "platino", nome: "Biondo platino", famiglia: "Freddi", livello: 10, hex: ["#c9c0ad", "#e4dccb", "#f1ece1"] },
  { id: "lavanda", nome: "Lavanda", famiglia: "Fashion", livello: 10, fashion: true, hex: ["#9a8cc0", "#b7a8d8", "#cdc4e8"] },
  { id: "cipria", nome: "Rosa cipria", famiglia: "Fashion", livello: 10, fashion: true, hex: ["#b9837f", "#d9a3a6", "#e8c0c0"] },
  { id: "blu-notte", nome: "Blu notte", famiglia: "Fashion", livello: 7, fashion: true, hex: ["#1b2238", "#2a3554", "#3b4970"] },
];

export const FAMIGLIE: Famiglia[] = ["Naturali", "Caldi", "Freddi", "Fashion"];

export type Tecnica = "pieno" | "balayage" | "babylights";
export const TECNICHE: { id: Tecnica; nome: string; spiega: string }[] = [
  { id: "pieno", nome: "Colore pieno", spiega: "Tutta la chioma, dalla radice alle punte." },
  { id: "balayage", nome: "Balayage", spiega: "Radice naturale, punte più chiare, sfumato a mano." },
  { id: "babylights", nome: "Babylights", spiega: "Fili sottili di luce sparsi su tutta la testa." },
];

export const partenza = (id: string) => PARTENZE.find((p) => p.id === id) ?? PARTENZE[1];
export const risultato = (id: string) => RISULTATI.find((r) => r.id === id) ?? RISULTATI[1];
