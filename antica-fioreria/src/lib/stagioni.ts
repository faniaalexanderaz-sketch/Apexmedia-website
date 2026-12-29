/* Le stagioni del sito: date e composizione in vetrina. Si cambia solo qui.
   Le date sono giorni di calendario italiani, estremi compresi. */
export interface Vetrina {
  prodotto: string;          // identificativo della composizione nell'hero
  alto: number;              // altezza del ritaglio divisa per la larghezza
  sporge: number;            // di quanto la prima riga del titolo sporge verso i fiori
  esce: string;              // di quanto la composizione esce dal bordo sinistro
}
export interface Stagione {
  id: string;
  dal: string | null;        // AAAA-MM-GG. null: [DA CONFERMARE], la stagione resta spenta
  al: string | null;
  luci: boolean;             // filo di luci sotto la testata
  categoria: string | null;  // categoria messa per prima
  servizio: string;          // l'unico messaggio della riga di servizio
  vetrina: Vetrina;
}

export const BASE: Stagione = {
  id: "base", dal: null, al: null, luci: false, categoria: null,
  servizio: "Spedizione assicurata in 48/72 ore, gratuita sopra 99\u00a0€",
  vetrina: { prodotto: "borsa-lavanda", alto: 0.769, sporge: 0, esce: "1.5rem" },
};

export const STAGIONI: Stagione[] = [
  {
    // Natale: attivo fino al 6 gennaio 2027 compreso. Nessuna promessa di consegna entro Natale.
    id: "natale", dal: "2026-11-15", al: "2027-01-06", luci: true, categoria: "natale",
    servizio: "Spedizione assicurata in 48/72 ore, gratuita sopra 99\u00a0€",
    vetrina: { prodotto: "pettirosso-in-fiore", alto: 1.022, sporge: 0.19, esce: "-0.75rem" },
  },
  {
    // San Valentino: date [DA CONFERMARE]. Finché restano vuote non si accende.
    id: "san-valentino", dal: null, al: null, luci: false, categoria: "anniversario",
    servizio: "Spedizione assicurata in 48/72 ore, gratuita sopra 99\u00a0€",
    vetrina: { prodotto: "cuore-rose", alto: 1.05, sporge: 0, esce: "1.5rem" },
  },
];

export function oggiInItalia(ora = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(ora); // AAAA-MM-GG
}

export function stagioneAttiva(ora = new Date()): Stagione {
  const oggi = oggiInItalia(ora);
  return STAGIONI.find((s) => s.dal && s.al && oggi >= s.dal && oggi <= s.al) ?? BASE;
}
