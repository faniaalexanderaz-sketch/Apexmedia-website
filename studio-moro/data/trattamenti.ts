// Prezzi indicativi inventati ma plausibili per Alessandria. Il preventivo vero si fa dopo la visita.

export type Opzione = { id: string; nome: string; nota: string; da: number; a: number };

export type Trattamento = {
  id: string;
  nome: string;
  cosa: string;
  durata: string;
  sedute: string;
  da: number;
  unita?: string;
  opzioni: Opzione[];
  motivo: string;
};

export const TRATTAMENTI: Trattamento[] = [
  {
    id: "igiene",
    nome: "Igiene e prevenzione",
    cosa: "Rimuoviamo tartaro e placca dove lo spazzolino non arriva e controlliamo le gengive.",
    durata: "50 minuti",
    sedute: "1, ogni 6 mesi",
    da: 80,
    motivo: "igiene",
    opzioni: [
      { id: "base", nome: "Igiene", nota: "Ultrasuoni e lucidatura", da: 80, a: 95 },
      { id: "air", nome: "Igiene con airflow", nota: "Polveri per le macchie di caffè e fumo", da: 95, a: 120 },
      { id: "paro", nome: "Levigatura per quadrante", nota: "Se le gengive sanguinano o si ritirano", da: 120, a: 160 },
    ],
  },
  {
    id: "conservativa",
    nome: "Conservativa",
    cosa: "Togliamo la carie e ricostruiamo il dente con composito del suo colore.",
    durata: "30–60 minuti",
    sedute: "1 per dente",
    da: 90,
    motivo: "prima",
    opzioni: [
      { id: "piccola", nome: "Otturazione piccola", nota: "Una superficie", da: 90, a: 120 },
      { id: "media", nome: "Otturazione ampia", nota: "Due o tre superfici", da: 130, a: 180 },
      { id: "intarsio", nome: "Intarsio in ceramica", nota: "Quando il dente è molto ricostruito", da: 450, a: 600 },
    ],
  },
  {
    id: "endodonzia",
    nome: "Endodonzia",
    cosa: "La devitalizzazione: puliamo e sigilliamo i canali quando il nervo è infiammato.",
    durata: "60–90 minuti",
    sedute: "1–2",
    da: 250,
    motivo: "prima",
    opzioni: [
      { id: "mono", nome: "Dente a un canale", nota: "Incisivi e canini", da: 250, a: 320 },
      { id: "bi", nome: "Dente a due canali", nota: "Premolari", da: 320, a: 400 },
      { id: "pluri", nome: "Molare", nota: "Tre o quattro canali, al microscopio", da: 400, a: 520 },
    ],
  },
  {
    id: "implantologia",
    nome: "Implantologia",
    cosa: "Una vite in titanio al posto della radice, con sopra una corona fissa.",
    durata: "3–6 mesi in tutto",
    sedute: "3–5",
    da: 1200,
    unita: "per impianto con corona",
    motivo: "prima",
    opzioni: [
      { id: "uno", nome: "1 impianto", nota: "Impianto, moncone e corona in ceramica", da: 1200, a: 1600 },
      { id: "piu", nome: "2–3 impianti", nota: "Per una zona senza più denti vicini", da: 2600, a: 4500 },
      { id: "arcata", nome: "Arcata completa", nota: "Protesi fissa su 4–6 impianti", da: 8500, a: 12500 },
    ],
  },
  {
    id: "ortodonzia",
    nome: "Ortodonzia invisibile",
    cosa: "Allineatori trasparenti da cambiare ogni una o due settimane, si tolgono per mangiare.",
    durata: "6–24 mesi",
    sedute: "un controllo ogni 6–8 settimane",
    da: 1900,
    motivo: "ortodonzia",
    opzioni: [
      { id: "lieve", nome: "Correzione lieve", nota: "Piccoli affollamenti, fino a 6 mesi", da: 1900, a: 2600 },
      { id: "moderata", nome: "Correzione moderata", nota: "12–18 mesi", da: 3200, a: 4200 },
      { id: "complessa", nome: "Correzione complessa", nota: "Problemi di morso, fino a 24 mesi", da: 4500, a: 5800 },
    ],
  },
  {
    id: "estetica",
    nome: "Estetica",
    cosa: "Sbiancamento professionale e faccette in ceramica sottili, solo su denti sani.",
    durata: "1 ora (sbiancamento)",
    sedute: "1–3",
    da: 300,
    motivo: "prima",
    opzioni: [
      { id: "sbianc", nome: "Sbiancamento in studio", nota: "Una seduta, con mascherine per casa", da: 300, a: 420 },
      { id: "faccetta", nome: "1 faccetta in ceramica", nota: "Per dente", da: 650, a: 900 },
      { id: "faccette6", nome: "6 faccette", nota: "Sorriso anteriore superiore", da: 3800, a: 5200 },
    ],
  },
  {
    id: "protesi",
    nome: "Protesi",
    cosa: "Corone, ponti e protesi mobili per sostituire denti rovinati o mancanti.",
    durata: "2–4 settimane",
    sedute: "3–4",
    da: 550,
    motivo: "prima",
    opzioni: [
      { id: "corona", nome: "Corona in ceramica", nota: "Per dente", da: 550, a: 800 },
      { id: "ponte", nome: "Ponte di 3 elementi", nota: "Su due denti pilastro", da: 1600, a: 2300 },
      { id: "mobile", nome: "Protesi mobile completa", nota: "Per arcata", da: 1200, a: 1800 },
    ],
  },
  {
    id: "pedodonzia",
    nome: "Pedodonzia",
    cosa: "Visite e cure per bambini, con tempi e parole adatti alla loro età.",
    durata: "30 minuti",
    sedute: "1 visita ogni 6–12 mesi",
    da: 0,
    motivo: "bambino",
    opzioni: [
      { id: "visita", nome: "Visita fino a 6 anni", nota: "Gratuita", da: 0, a: 0 },
      { id: "sigillature", nome: "Sigillature", nota: "Per dente, dai 6 anni", da: 35, a: 45 },
      { id: "otturazione", nome: "Otturazione dente da latte", nota: "Per dente", da: 70, a: 95 },
    ],
  },
];

export const trattamento = (id: string) => TRATTAMENTI.find((t) => t.id === id) ?? TRATTAMENTI[0];

/** Rate: a tasso zero fino a 12 mesi, oltre con un TAN di esempio. */
export const FINANZIAMENTO = {
  durate: [6, 12, 18, 24, 36],
  tanZeroFinoA: 12,
  tanEsempio: 6.9,
  minimo: 300,
  nota: "Esempio indicativo, non è un'offerta. Il finanziamento è soggetto ad approvazione della finanziaria convenzionata.",
};
