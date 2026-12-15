import { base as trovaBase } from "@/data/ingredienti";
import type { Base, Finitura, Ricetta } from "@/data/tipi";

/**
 * "Fai decidere al pizzaiolo": combinazioni di stagione costruite su profili
 * di gusto che stanno in piedi (niente estrazioni a caso dal mucchio).
 */
interface Profilo {
  id: string;
  basi: Base["id"][];
  /** Ogni gruppo: se ne pesca uno (null = niente da quel gruppo). */
  gruppi: (string | null)[][];
  finiture: Finitura["id"][][];
  nomi: string[];
}

const PROFILI: Profilo[] = [
  {
    id: "affumicata",
    basi: ["pomodoro", "bianca"],
    gruppi: [["scamorza"], ["speck", "salsiccia"], ["patate", "funghi", "radicchio"], ["noci", "nocciole", null]],
    finiture: [["olio"], ["pepe"], ["olio", "pepe"]],
    nomi: ["Camino", "Fumo lento", "Tabarro", "Legna secca"],
  },
  {
    id: "piemontese",
    basi: ["bianca", "zucca"],
    gruppi: [["toma", "fior-di-latte"], ["salsiccia", null], ["cardo", "cavolo-nero", "salvia"], ["nocciole"]],
    finiture: [["olio"], ["olio", "pepe"]],
    nomi: ["Galaverna", "Langa", "Barolina", "Cascina"],
  },
  {
    id: "piccante",
    basi: ["pomodoro"],
    gruppi: [["fior-di-latte", "bufala"], ["nduja", "salame-piccante"], ["cipolla", "cime-di-rapa"], ["miele", null]],
    finiture: [[], ["basilico"]],
    nomi: ["Scintilla", "Falò", "Brace viva", "Diavolina"],
  },
  {
    id: "orto",
    basi: ["bianca", "zucca", "pomodoro"],
    gruppi: [["fior-di-latte", "burrata", "mozzarella-senza-lattosio"], ["carciofi", "funghi"], ["cavolo-nero", "radicchio", "cipolla"], ["aglio", "nocciole", "noci"]],
    finiture: [["olio"], ["olio", "limone"], ["basilico", "olio"]],
    nomi: ["Orto di dicembre", "Serra", "Brina", "Verde inverno"],
  },
  {
    id: "mare",
    basi: ["bianca", "pomodoro"],
    gruppi: [["fior-di-latte"], ["cime-di-rapa", "cavolo-nero"], ["acciughe"], ["capperi", "olive", "aglio"]],
    finiture: [["limone", "olio"], ["olio", "pepe"]],
    nomi: ["Libeccio", "Scogliera", "Tramontana", "Risacca"],
  },
  {
    id: "zucca",
    basi: ["zucca"],
    gruppi: [["gorgonzola", "fior-di-latte", "toma"], ["speck", "salsiccia", "crudo"], ["salvia", null], ["noci", "nocciole"]],
    finiture: [["olio"], ["pepe", "olio"]],
    nomi: ["Vigilia", "Lanterna", "Ottobrata", "Zucca rotta"],
  },
];

function scegli<T>(lista: T[], rand: () => number): T {
  return lista[Math.floor(rand() * lista.length) % lista.length];
}

export function disponibile(base: Base["id"], mese: number): boolean {
  const b = trovaBase(base);
  return !b.mesi || b.mesi.includes(mese);
}

export function proposta(mese: number, rand: () => number = Math.random, evitaNome?: string): { ricetta: Ricetta; nome: string } {
  const profili = PROFILI.filter((p) => p.basi.some((b) => disponibile(b, mese)));
  const profilo = scegli(profili, rand);
  const basi = profilo.basi.filter((b) => disponibile(b, mese));
  const ingredienti: string[] = [];
  for (const g of profilo.gruppi) {
    const x = scegli(g, rand);
    if (x && !ingredienti.includes(x)) ingredienti.push(x);
  }
  const nomi = profilo.nomi.filter((n) => n !== evitaNome);
  return {
    ricetta: {
      impasto: rand() < 0.75 ? "classico" : rand() < 0.5 ? "integrale" : "multicereali",
      base: scegli(basi, rand),
      ingredienti,
      finiture: [...scegli(profilo.finiture, rand)],
    },
    nome: scegli(nomi.length ? nomi : profilo.nomi, rand),
  };
}

/** Generatore deterministico (per i test e per avere sempre la stessa sequenza in una sessione). */
export function seme(n: number): () => number {
  let s = n >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
