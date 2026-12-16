// Appuntamenti privati e sartoria (demo: nessun dato inviato).

export type Servizio = {
  id: "privato" | "modifiche" | "misura" | "prova";
  nome: string;
  durata: number; // minuti
  prezzo: string;
  riga: string;
  dettaglio: string[];
};

export const SERVIZI: Servizio[] = [
  {
    id: "privato",
    nome: "Shopping privato",
    durata: 60,
    prezzo: "Senza costo",
    riga: "Un'ora, la boutique chiusa al pubblico, la consulente solo per voi.",
    dettaglio: ["Ditemi taglia e occasione: i capi sono già nel camerino quando arrivate.", "Caffè o un bicchiere d'acqua, niente fretta."],
  },
  {
    id: "prova",
    nome: "Prova in boutique",
    durata: 45,
    prezzo: "Senza costo",
    riga: "Fino a quattro capi della collezione, pronti nella vostra taglia.",
    dettaglio: ["Si riservano dalla scheda di ogni capo con «Prenota la prova».", "Li teniamo da parte 48 ore."],
  },
  {
    id: "modifiche",
    nome: "Modifiche sartoriali",
    durata: 30,
    prezzo: "Da 25 €, gratis sui capi GRUCCIA",
    riga: "Orli, maniche, stringere in vita. Pronto in cinque giorni.",
    dettaglio: ["Orlo pantalone 25 €, maniche giacca 45 €, stringere in vita 40 €.", "Portate le scarpe con cui lo porterete."],
  },
  {
    id: "misura",
    nome: "Su misura",
    durata: 90,
    prezzo: "Giacca da 2.200 €, cappotto da 2.900 €",
    riga: "Giacche e cappotti: prima prova e due prove successive.",
    dettaglio: ["Prima visita: misure e scelta del tessuto tra 300 mazzette.", "Due prove a tre e sei settimane. Consegna in otto settimane."],
  },
];

/** Fasce orarie del giorno, scritte come le diremmo. Lunedì solo pomeriggio, domenica chiuso. */
export const FASCE = ["10.00", "11.00", "12.00", "15.30", "16.30", "17.30", "18.30", "19.30", "20.30"];
export const FASCE_SERA = new Set(["19.30", "20.30"]); // dopo la chiusura: boutique solo per voi

export function fasceDelGiorno(d: Date): string[] {
  const g = d.getDay();
  if (g === 0) return [];
  if (g === 1) return FASCE.filter((f) => parseFloat(f) >= 15);
  return FASCE;
}

/** Disponibilità finta ma stabile: lo stesso giorno mostra sempre le stesse fasce occupate. */
export function occupata(d: Date, fascia: string): boolean {
  const seme = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const i = FASCE.indexOf(fascia);
  return ((seme * 7 + i * 13) % 5) === 0;
}
