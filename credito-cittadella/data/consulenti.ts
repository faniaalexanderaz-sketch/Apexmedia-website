export type IdMotivo = "conto" | "mutuo" | "prestito" | "risparmio" | "impresa" | "successioni" | "altro";

export type Consulente = {
  id: string;
  nome: string;
  ruolo: string;
  breve: string;
  inFiliale: number;
  lingue?: string;
  motivi: IdMotivo[];
  /** posizione dell'oggetto nella foto ritratto (iniziali disegnate) */
  tono: "notte" | "ottone" | "salvia" | "pietra";
};

/** Consulenti inventati. Ordine = ordine di preferenza per "il primo disponibile". */
export const CONSULENTI: Consulente[] = [
  {
    id: "bosio",
    nome: "Chiara Bosio",
    ruolo: "Consulente famiglie e mutui",
    breve: "Segue chi compra casa: dal primo calcolo al rogito.",
    inFiliale: 2014,
    motivi: ["mutuo", "prestito", "conto"],
    tono: "notte",
  },
  {
    id: "rapetti",
    nome: "Matteo Rapetti",
    ruolo: "Consulente imprese",
    breve: "Negozi, artigiani e partite IVA del centro.",
    inFiliale: 2019,
    lingue: "Parla anche inglese",
    motivi: ["impresa", "conto", "prestito"],
    tono: "salvia",
  },
  {
    id: "ghiglione",
    nome: "Laura Ghiglione",
    ruolo: "Consulente risparmio e investimenti",
    breve: "Spiega rischi e tempi prima dei rendimenti.",
    inFiliale: 2011,
    lingue: "Parla anche francese",
    motivi: ["risparmio", "successioni", "conto"],
    tono: "ottone",
  },
  {
    id: "cassulo",
    nome: "Renato Cassulo",
    ruolo: "Direttore di filiale",
    breve: "Successioni e casi che non stanno in una casella.",
    inFiliale: 2006,
    motivi: ["successioni", "mutuo", "altro", "impresa"],
    tono: "pietra",
  },
];

export const consulente = (id: string) => CONSULENTI.find((c) => c.id === id);
