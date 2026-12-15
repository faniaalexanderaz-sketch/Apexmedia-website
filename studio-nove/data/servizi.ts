// Listino di Studio N°9. Prezzi e minuti cambiano con la lunghezza dei capelli.
// Ogni servizio è fatto di fasi: nella "posa" lo stylist è libero e può seguire un'altra persona.

export type Lunghezza = "corti" | "medi" | "lunghi";
export const LUNGHEZZE: { id: Lunghezza; nome: string; spiega: string }[] = [
  { id: "corti", nome: "Corti", spiega: "sopra le spalle" },
  { id: "medi", nome: "Medi", spiega: "fino alle scapole" },
  { id: "lunghi", nome: "Lunghi", spiega: "oltre le scapole" },
];

export type TipoFase = "lavorazione" | "posa" | "lavaggio" | "piega";
export type Fase = { tipo: TipoFase; min: Record<Lunghezza, number> };
export type Categoria = "piega" | "taglio" | "colore" | "trattamento";

export type Servizio = {
  id: string;
  nome: string;
  categoria: Categoria;
  /** Una riga, da listino. */
  nota: string;
  prezzo: Record<Lunghezza, number>;
  /** "da" nel listino: il prezzo finale si decide in consulenza. */
  daPreventivo?: boolean;
  fasi: Fase[];
  /** Nascosto dal listino (es. test di sensibilità). */
  interno?: boolean;
};

const m = (corti: number, medi = corti, lunghi = medi): Record<Lunghezza, number> => ({ corti, medi, lunghi });

export const SERVIZI: Servizio[] = [
  {
    id: "piega",
    nome: "Piega",
    categoria: "piega",
    nota: "Lavaggio, asciugatura a spazzola o mossa a ferro.",
    prezzo: m(22, 26, 30),
    fasi: [
      { tipo: "lavaggio", min: m(10) },
      { tipo: "piega", min: m(25, 30, 40) },
    ],
  },
  {
    id: "taglio-donna",
    nome: "Taglio donna",
    categoria: "taglio",
    nota: "Consulenza sulla forma, lavaggio, taglio e asciugatura.",
    prezzo: m(38, 42, 48),
    fasi: [
      { tipo: "lavaggio", min: m(10) },
      { tipo: "lavorazione", min: m(30, 35, 40) },
      { tipo: "piega", min: m(15, 20, 25) },
    ],
  },
  {
    id: "taglio-uomo",
    nome: "Taglio uomo",
    categoria: "taglio",
    nota: "Forbice o macchinetta, lavaggio e styling.",
    prezzo: m(25),
    fasi: [
      { tipo: "lavaggio", min: m(5) },
      { tipo: "lavorazione", min: m(30) },
    ],
  },
  {
    id: "colore",
    nome: "Colore",
    categoria: "colore",
    nota: "Colore pieno o ritocco radici, senza ammoniaca.",
    prezzo: m(45, 55, 65),
    daPreventivo: true,
    fasi: [
      { tipo: "lavorazione", min: m(20, 25, 30) },
      { tipo: "posa", min: m(35) },
      { tipo: "lavaggio", min: m(10) },
    ],
  },
  {
    id: "balayage",
    nome: "Balayage",
    categoria: "colore",
    nota: "Schiaritura a mano libera, sfumata, con tonalizzante.",
    prezzo: m(120, 150, 180),
    daPreventivo: true,
    fasi: [
      { tipo: "lavorazione", min: m(60, 75, 90) },
      { tipo: "posa", min: m(40) },
      { tipo: "lavaggio", min: m(15) },
    ],
  },
  {
    id: "shatush",
    nome: "Shatush",
    categoria: "colore",
    nota: "Punte più chiare su ciocche cotonate, radice naturale.",
    prezzo: m(110, 135, 160),
    daPreventivo: true,
    fasi: [
      { tipo: "lavorazione", min: m(45, 60, 75) },
      { tipo: "posa", min: m(35) },
      { tipo: "lavaggio", min: m(15) },
    ],
  },
  {
    id: "babylights",
    nome: "Babylights",
    categoria: "colore",
    nota: "Fili sottilissimi a cartina, luce diffusa dalla radice.",
    prezzo: m(115, 140, 170),
    daPreventivo: true,
    fasi: [
      { tipo: "lavorazione", min: m(75, 90, 110) },
      { tipo: "posa", min: m(35) },
      { tipo: "lavaggio", min: m(15) },
    ],
  },
  {
    id: "schiaritura",
    nome: "Schiaritura totale",
    categoria: "colore",
    nota: "Decolorazione con plex e tonalizzante. Base per platino e fashion.",
    prezzo: m(150, 185, 220),
    daPreventivo: true,
    fasi: [
      { tipo: "lavorazione", min: m(40, 50, 60) },
      { tipo: "posa", min: m(45) },
      { tipo: "lavaggio", min: m(20) },
    ],
  },
  {
    id: "ricostruzione",
    nome: "Ricostruzione al plex",
    categoria: "trattamento",
    nota: "Ricostruisce i legami interni. Da sola o dopo il colore.",
    prezzo: m(35),
    fasi: [
      { tipo: "lavaggio", min: m(10) },
      { tipo: "lavorazione", min: m(10) },
      { tipo: "posa", min: m(15) },
      { tipo: "lavaggio", min: m(5) },
    ],
  },
  {
    id: "consulenza",
    nome: "Consulenza colore",
    categoria: "colore",
    nota: "Quindici minuti allo specchio, con la luce giusta. Gratuita.",
    prezzo: m(0),
    fasi: [{ tipo: "lavorazione", min: m(15) }],
  },
  {
    id: "test",
    nome: "Test di sensibilità",
    categoria: "colore",
    nota: "Una goccia di colore dietro l'orecchio, almeno 48 ore prima.",
    prezzo: m(0),
    interno: true,
    fasi: [{ tipo: "lavorazione", min: m(10) }],
  },
];

export const servizio = (id: string) => {
  const s = SERVIZI.find((x) => x.id === id);
  if (!s) throw new Error(`Servizio sconosciuto: ${id}`);
  return s;
};

/** Servizi che richiedono il test di sensibilità per i nuovi clienti. */
export const usaColore = (ids: string[]) =>
  ids.some((id) => ["colore", "balayage", "shatush", "babylights", "schiaritura"].includes(id));

export const GRUPPI_LISTINO: { titolo: string; ids: string[] }[] = [
  { titolo: "Taglio e piega", ids: ["piega", "taglio-donna", "taglio-uomo"] },
  { titolo: "Colore", ids: ["colore", "balayage", "shatush", "babylights", "schiaritura"] },
  { titolo: "Cura", ids: ["ricostruzione", "consulenza"] },
];

export const NOMI_FASE: Record<TipoFase, string> = {
  lavorazione: "Lavorazione",
  posa: "Posa",
  lavaggio: "Lavaggio",
  piega: "Piega",
};
