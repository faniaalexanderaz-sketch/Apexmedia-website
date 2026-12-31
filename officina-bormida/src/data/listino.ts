// Listino indicativo. "da" è il prezzo per un'utilitaria; "a" il massimo per le auto più grandi.
// Il preventivo moltiplica per il coefficiente della classe dell'auto (src/data/auto.ts).

export type Servizio = {
  codice: string;
  nome: string;
  descrizione: string;
  minuti: number; // tempo medio di lavoro
  da: number;
  a: number;
  unita?: string; // es. "a stagione"
  fisso?: boolean; // prezzo uguale per tutte le auto
  zone: Zona[];
};

export type Zona = "motore" | "freniAnt" | "freniPost" | "ruote" | "clima" | "assetto" | "carrozzeria";

export const SERVIZI: Servizio[] = [
  {
    codice: "SRV-011",
    nome: "Tagliando base",
    descrizione: "Olio, filtro olio, filtro aria e abitacolo, 32 controlli e timbro sul libretto",
    minuti: 90,
    da: 149,
    a: 239,
    zone: ["motore", "clima"],
  },
  {
    codice: "SRV-012",
    nome: "Cambio olio e filtro",
    descrizione: "Olio della specifica del costruttore e filtro nuovo, livelli rabboccati",
    minuti: 40,
    da: 69,
    a: 119,
    zone: ["motore"],
  },
  {
    codice: "SRV-014",
    nome: "Pastiglie anteriori",
    descrizione: "Sostituzione, pulizia pinze e misura dei dischi, prova su banco",
    minuti: 60,
    da: 110,
    a: 175,
    zone: ["freniAnt"],
  },
  {
    codice: "SRV-021",
    nome: "Convergenza",
    descrizione: "Assetto con banco 3D, stampa delle misure prima e dopo",
    minuti: 40,
    da: 45,
    a: 45,
    fisso: true,
    zone: ["assetto"],
  },
  {
    codice: "SRV-031",
    nome: "Cambio gomme stagionale",
    descrizione: "4 ruote: smontaggio, montaggio, equilibratura e pressione",
    minuti: 45,
    da: 40,
    a: 60,
    zone: ["ruote"],
  },
  {
    codice: "SRV-032",
    nome: "Deposito gomme",
    descrizione: "Lavaggio, controllo battistrada, scaffale al coperto con la targa",
    minuti: 0,
    da: 50,
    a: 50,
    unita: "a stagione",
    fisso: true,
    zone: ["ruote"],
  },
  {
    codice: "SRV-041",
    nome: "Ricarica clima",
    descrizione: "Recupero gas, vuoto, prova tenuta e ricarica a peso",
    minuti: 50,
    da: 70,
    a: 120,
    zone: ["clima"],
  },
  {
    codice: "SRV-051",
    nome: "Revisione",
    descrizione: "Revisione ministeriale in sede, con pre-controllo luci e freni",
    minuti: 45,
    da: 79,
    a: 79,
    fisso: true,
    zone: ["freniAnt", "freniPost", "carrozzeria"],
  },
];

export type Sintomo = {
  codice: string;
  nome: string;
  spiegazione: string;
  minuti: number;
  zone: Zona[];
};

/** Diagnosi a prezzo fisso: se poi fai la riparazione da noi, la scaliamo dal conto. */
export const PREZZO_DIAGNOSI = 35;

export const SINTOMI: Sintomo[] = [
  {
    codice: "DGN-01",
    nome: "Rumore in frenata",
    spiegazione: "Smontiamo le ruote e misuriamo pastiglie e dischi: spesso è l'avvisatore d'usura che fischia.",
    minuti: 30,
    zone: ["freniAnt", "freniPost"],
  },
  {
    codice: "DGN-02",
    nome: "Spia motore accesa",
    spiegazione: "Leggiamo la centralina con il tester e verifichiamo il guasto sul pezzo, non solo il codice.",
    minuti: 30,
    zone: ["motore"],
  },
  {
    codice: "DGN-03",
    nome: "Vibrazioni a velocità alta",
    spiegazione: "Controlliamo equilibratura, cerchi e giochi dello sterzo. Quasi sempre è una ruota da bilanciare.",
    minuti: 30,
    zone: ["ruote", "assetto"],
  },
  {
    codice: "DGN-04",
    nome: "Clima che non raffredda",
    spiegazione: "Misuriamo pressioni e temperatura all'uscita e cerchiamo la perdita con il tracciante.",
    minuti: 30,
    zone: ["clima"],
  },
];

export function euro(n: number) {
  return `${n.toLocaleString("it-IT", { maximumFractionDigits: 0 })} €`;
}

export function durata(minuti: number) {
  if (minuti <= 0) return "—";
  const h = Math.floor(minuti / 60);
  const m = minuti % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
}

/** Come il listino è raggruppato sul cartello della home: ogni gruppo ha il suo pezzo accanto. */
export const GRUPPI: { chiave: "tagliando" | "freni" | "gomme" | "altro"; nome: string; codici: string[] }[] = [
  { chiave: "tagliando", nome: "Tagliando e olio", codici: ["SRV-011", "SRV-012"] },
  { chiave: "freni", nome: "Freni", codici: ["SRV-014"] },
  { chiave: "gomme", nome: "Gomme e assetto", codici: ["SRV-031", "SRV-032", "SRV-021"] },
  { chiave: "altro", nome: "Clima e revisione", codici: ["SRV-041", "SRV-051"] },
];
