import { DOCUMENTI, type Ambito, type Soggetto, type Urgenza } from "@data/percorso";
import { materia } from "@data/materie";
import { avvocato as trova, type IdAvvocato } from "@data/avvocati";

export type Risposte = { ambito: Ambito; urgenza: Urgenza; soggetto: Soggetto };

export type Indicazione = {
  avvocato: IdAvvocato;
  perche: string;
  documenti: string[];
  avvisi: string[];
  urgente: boolean;
};

/** Dalle tre risposte all'avvocato giusto, ai documenti da portare e agli avvisi utili. */
export function indica({ ambito, urgenza, soggetto }: Risposte): Indicazione {
  const avvocato: IdAvvocato = ambito === "altro" ? "ferraris" : materia(ambito).avvocato;
  const perche =
    ambito === "altro"
      ? "Ti riceve l'avvocata Ferraris: ascolta la questione e, se serve, la affida al collega più adatto. La consulenza resta una sola."
      : ambito === "crediti" && soggetto === "persona"
        ? "Segue il recupero dei crediti anche tra privati: un prestito non restituito, una caparra non resa."
        : trova(avvocato).bio;

  const avvisi: string[] = [];
  if (urgenza === "scadenza") {
    avvisi.push("Ti proponiamo il primo orario libero. Porta l'atto ricevuto: i termini si contano dalla data di notifica.");
    if (ambito === "lavoro") avvisi.push("Se hai ricevuto un licenziamento, il termine di 60 giorni per contestarlo vale anche durante le feste.");
    if (ambito === "casa") avvisi.push("Se è uno sfratto, la data dell'udienza è scritta nell'atto: non saltarla.");
  }
  if (ambito === "crediti" && soggetto === "impresa")
    avvisi.push("Porta anche l'estratto autentico delle scritture contabili: serve per chiedere il decreto ingiuntivo.");
  if (soggetto === "impresa") avvisi.push("La ricevuta della consulenza sarà intestata all'impresa.");

  return { avvocato, perche, documenti: DOCUMENTI[ambito][soggetto], avvisi, urgente: urgenza === "scadenza" };
}
