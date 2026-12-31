/* I locali veri, letti dalla pagina "Locali" del sito il 31/12/2026, e le aperture straordinarie delle feste
   lette dalla loro tabella "Aperture e chiusure straordinarie (festività natalizie)". */

export type Stato = "aperto" | "apertura";
export type Locale = {
  id: string;
  nome: string;
  indirizzo: string;
  provincia: string;
  stato: Stato;
  /** chiude alle 23 dal lunedì al giovedì e la domenica, alle 24 venerdì e sabato */
  chiudePrima?: boolean;
  chiusoLunedi?: boolean;
  /** pranzo dal lunedì al venerdì, 12:00-14:30 */
  pranzo?: boolean;
  /** come si scrive il nome nei messaggi, se diverso */
  nomeMessaggi?: string;
};

export const LOCALI: Locale[] = [
  { id: "capriate", nome: "Capriate", indirizzo: "Via Bergamo 106, Capriate San Gervasio", provincia: "BG", stato: "aperto", chiusoLunedi: true },
  { id: "carbonate", nome: "Carbonate", indirizzo: "Piazzale Miglio, Carbonate", provincia: "CO", stato: "aperto", chiudePrima: true },
  { id: "caronno", nome: "Caronno Pertusella", indirizzo: "Via Bergamo 605, Caronno Pertusella", provincia: "VA", stato: "aperto" },
  { id: "cassano", nome: "Cassano Magnago", indirizzo: "Via Bonicalza 114, Cassano Magnago", provincia: "VA", stato: "aperto", chiudePrima: true },
  { id: "curno", nome: "Curno", indirizzo: "Via Antonio Meucci 1, Curno", provincia: "BG", stato: "aperto", chiusoLunedi: true },
  { id: "cusago", nome: "Cusago", indirizzo: "Viale Europa 30, Cusago", provincia: "MI", stato: "aperto", chiusoLunedi: true },
  { id: "forli", nome: "Forlì", indirizzo: "Viale V. Veneto 7, Forlì", provincia: "FC", stato: "aperto", chiusoLunedi: true },
  { id: "magenta", nome: "Magenta", indirizzo: "Via Espinasse 84, Magenta", provincia: "MI", stato: "aperto", chiusoLunedi: true },
  { id: "imbonati", nome: "Milano Imbonati", indirizzo: "Via Carlo Imbonati 20, Milano", provincia: "MI", stato: "aperto", pranzo: true },
  { id: "novara", nome: "Novara", indirizzo: "Corso Risorgimento 26, Novara", provincia: "NO", stato: "aperto" },
  /* Il file delle foto si chiama ancora "Prossima apertura", ma orari, menu e calendario di dicembre lo danno aperto. */
  { id: "rivoli", nome: "Rivoli", indirizzo: "Via Tagliamento 13, Rivoli", provincia: "TO", stato: "aperto", chiusoLunedi: true },
  { id: "sanvittore", nome: "San Vittore Olona", indirizzo: "Corso Sempione 30, San Vittore Olona", provincia: "MI", stato: "aperto", chiusoLunedi: true },
  { id: "somma", nome: "Somma Lombardo", indirizzo: "Via Pastrengo 2A, Somma Lombardo", provincia: "VA", stato: "aperto", chiudePrima: true },
  { id: "varedo", nome: "Varedo", indirizzo: "Viale Stelvio 21, Varedo", provincia: "MB", stato: "aperto", chiusoLunedi: true },
  { id: "vimercate", nome: "Vimercate", indirizzo: "Via Risorgimento 32, Vimercate", provincia: "MB", stato: "aperto", chiusoLunedi: true },
  /* Esempio senza città: serve a mostrare la lista d'attesa di un'apertura futura. */
  { id: "prossima", nome: "Prossima apertura", nomeMessaggi: "[città]", indirizzo: "Locale di esempio, città da definire", provincia: "", stato: "apertura" },
];

export const APERTI = LOCALI.filter((l) => l.stato === "aperto");
export const IN_APERTURA = LOCALI.filter((l) => l.stato === "apertura");
export const IDS_APERTI = APERTI.map((l) => l.id);
/** Il locale usato per far vedere la vista del responsabile */
export const LOCALE_ESEMPIO = "somma";

const MAPPA = new Map(LOCALI.map((l) => [l.id, l]));
export const locale = (id: string) => MAPPA.get(id);
export const nomeLocale = (id: string) => MAPPA.get(id)?.nome ?? "";
export const nomeNeiMessaggi = (id: string) => MAPPA.get(id)?.nomeMessaggi ?? MAPPA.get(id)?.nome ?? "";

const LUNEDI = APERTI.filter((l) => l.chiusoLunedi).map((l) => l.id);
const tranne = (via: string[]) => LUNEDI.filter((id) => !via.includes(id));

/** Lunedì di festa in cui aprono anche i locali che di solito chiudono */
const APERTURE_EXTRA: Record<string, string[]> = {
  "2026-12-07": LUNEDI,
  "2026-12-14": tranne(["vimercate"]),
  "2026-12-21": LUNEDI,
  "2026-12-28": tranne(["capriate", "curno", "vimercate"]),
  "2027-01-04": tranne(["vimercate"]),
};
const CHIUSURE_EXTRA: Record<string, string[]> = {
  "2026-12-24": IDS_APERTI,
  "2026-12-25": IDS_APERTI,
  "2026-12-31": ["caronno", "cassano", "curno", "forli"],
  "2027-01-01": ["capriate", "carbonate", "cusago", "magenta", "imbonati", "novara", "rivoli", "sanvittore", "somma", "varedo"],
};
const senzaPranzo = (g: string) => g === "2026-12-07" || g === "2026-12-08" || (g >= "2026-12-19" && g <= "2027-01-06");

export const giornoSettimana = (g: string) => new Date(g + "T12:00:00Z").getUTCDay();

export function apertoIl(id: string, g: string): boolean {
  const l = MAPPA.get(id);
  if (!l || l.stato !== "aperto") return false;
  if (CHIUSURE_EXTRA[g]?.includes(id)) return false;
  if (l.chiusoLunedi && giornoSettimana(g) === 1) return !!APERTURE_EXTRA[g]?.includes(id);
  return true;
}

export type Turno = { nome: "pranzo" | "cena"; da: string; a: string };
export function turni(id: string, g: string): Turno[] {
  if (!apertoIl(id, g)) return [];
  const l = MAPPA.get(id)!;
  const d = giornoSettimana(g);
  const fuori: Turno[] = [];
  if (l.pranzo && d >= 1 && d <= 5 && !senzaPranzo(g)) fuori.push({ nome: "pranzo", da: "12:00", a: "14:30" });
  fuori.push({ nome: "cena", da: "19:00", a: l.chiudePrima && d !== 5 && d !== 6 ? "23:00" : "24:00" });
  return fuori;
}

const min = (o: string) => Number(o.slice(0, 2)) * 60 + Number(o.slice(3));
const ora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Orari prenotabili: ogni mezz'ora, l'ultimo un'ora e mezza prima della chiusura (un'ora a pranzo). */
export function orariPrenotabili(id: string, g: string, dopo?: string): string[] {
  const o: string[] = [];
  for (const t of turni(id, g)) {
    const fine = min(t.a) - (t.nome === "pranzo" ? 60 : 90);
    for (let m = min(t.da); m <= fine; m += 30) if (!dopo || ora(m) >= dopo) o.push(ora(m));
  }
  return o;
}

export function orarioTesto(id: string, g: string): string {
  const t = turni(id, g);
  if (!t.length) return "Chiuso";
  return t.map((x) => `${x.da}-${x.a}`).join(" e ");
}
