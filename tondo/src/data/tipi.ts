/** Tutti gli importi sono in centesimi interi. */
export type Centesimi = number;

export type Allergene =
  | "glutine"
  | "latte"
  | "uova"
  | "frutta-guscio"
  | "pesce"
  | "solfiti"
  | "sedano"
  | "senape"
  | "soia";

export type CategoriaIngrediente = "formaggi" | "salumi" | "verdure" | "extra";

/** Forme disegnate in `components/pizza/pezzi.tsx`. */
export type Forma =
  | "blob"
  | "burrata"
  | "scaglia"
  | "briciola"
  | "goccia"
  | "fetta"
  | "nastro"
  | "anello"
  | "foglia"
  | "fogliolina"
  | "fungo"
  | "spicchio"
  | "acciuga"
  | "chicco"
  | "filo"
  | "bastoncino"
  | "uovo"
  | "ricciolo"
  | "puntini";

export interface Ingrediente {
  id: string;
  nome: string;
  provenienza: string;
  categoria: CategoriaIngrediente;
  prezzo: Centesimi;
  allergeni: Allergene[];
  vegetariano: boolean;
  /** Contiene lattosio (latte vaccino, bufala, ecc.). */
  lattosio: boolean;
  piccante?: boolean;
  forma: Forma;
  /** Colore principale e colore d'ombra/dettaglio del pezzo disegnato. */
  colore: string;
  dettaglio: string;
  /** Quanti pezzi cadono sulla pizza. */
  pezzi: number;
  /** Dimensione di un pezzo (unità del disegno, pizza = 400). */
  misura: number;
}

export interface Impasto {
  id: "classico" | "integrale" | "multicereali" | "senza-lattosio";
  nome: string;
  nota: string;
  sovrapprezzo: Centesimi;
  allergeni: Allergene[];
  /** Colore del cornicione. */
  colore: string;
  bordo: string;
}

export interface Base {
  id: "pomodoro" | "bianca" | "zucca";
  nome: string;
  nota: string;
  prezzo: Centesimi;
  colore: string;
  /** Mesi (1-12) in cui c'è. Vuoto = sempre. */
  mesi?: number[];
  lattosio: boolean;
  allergeni: Allergene[];
}

export interface Finitura {
  id: "olio" | "basilico" | "limone" | "pepe";
  nome: string;
  provenienza: string;
  prezzo: Centesimi;
  forma: Forma;
  colore: string;
  dettaglio: string;
  pezzi: number;
  misura: number;
}

/** La ricetta di una pizza: quello che il configuratore sa disegnare e prezzare. */
export interface Ricetta {
  impasto: Impasto["id"];
  base: Base["id"];
  ingredienti: string[];
  finiture: Finitura["id"][];
}

export type CategoriaMenu = "classiche" | "stagione" | "fritti" | "dolci" | "bevande";

export interface VoceMenu {
  id: string;
  nome: string;
  categoria: CategoriaMenu;
  descrizione: string;
  prezzo: Centesimi;
  allergeni: Allergene[];
  vegetariana?: boolean;
  senzaLattosio?: boolean;
  piccante?: boolean;
  /** Le pizze hanno una ricetta: si possono aprire nel configuratore. */
  ricetta?: Ricetta;
  /** Una riga di colore per le pizze di stagione. */
  nota?: string;
}
