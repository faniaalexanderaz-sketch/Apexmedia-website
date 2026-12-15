import type { IdMotivo } from "./consulenti";

export type Motivo = {
  id: IdMotivo;
  titolo: string;
  riga: string;
  durata: 30 | 45 | 60;
  documenti: string[];
};

export const MOTIVI: Motivo[] = [
  {
    id: "conto",
    titolo: "Aprire un conto",
    riga: "Conto, carta e app: ti mostriamo costi e differenze prima di firmare.",
    durata: 30,
    documenti: [
      "Documento d'identità valido",
      "Codice fiscale o tessera sanitaria",
      "Un tuo numero di telefono e una email",
      "Se lavori: l'ultima busta paga (facoltativa)",
    ],
  },
  {
    id: "mutuo",
    titolo: "Mutuo casa",
    riga: "Quanto puoi chiedere, con che tasso e cosa serve per partire.",
    durata: 60,
    documenti: [
      "Documento d'identità valido",
      "Codice fiscale o tessera sanitaria",
      "Ultime 2 buste paga (o cedolini della pensione)",
      "Certificazione Unica (CUD) o modello 730",
      "Compromesso o proposta d'acquisto, se c'è",
      "Planimetria o annuncio della casa, se l'hai già scelta",
    ],
  },
  {
    id: "prestito",
    titolo: "Prestito",
    riga: "Per un'auto, lavori in casa o una spesa grande: rata e tempi.",
    durata: 45,
    documenti: [
      "Documento d'identità valido",
      "Codice fiscale o tessera sanitaria",
      "Ultime 2 buste paga (o cedolini della pensione)",
      "Certificazione Unica (CUD) o modello 730",
      "Preventivo o fattura della spesa, se c'è",
    ],
  },
  {
    id: "risparmio",
    titolo: "Risparmio e investimenti",
    riga: "Mettere da parte con calma: obiettivi, tempi e rischi spiegati.",
    durata: 45,
    documenti: [
      "Documento d'identità valido",
      "Codice fiscale o tessera sanitaria",
      "Estratti degli investimenti che hai già, se ne hai",
      "Su un foglio: per cosa risparmi e per quanto tempo",
    ],
  },
  {
    id: "impresa",
    titolo: "Conto per la mia attività",
    riga: "Partita IVA, negozio o società: conto, POS e incassi.",
    durata: 60,
    documenti: [
      "Documento d'identità del titolare o del legale rappresentante",
      "Codice fiscale del titolare",
      "Visura camerale di meno di 6 mesi",
      "Certificato di attribuzione della partita IVA",
      "Atto costitutivo e statuto, se è una società",
    ],
  },
  {
    id: "successioni",
    titolo: "Successioni",
    riga: "Dopo la perdita di una persona cara: conti e documenti, un passo alla volta.",
    durata: 60,
    documenti: [
      "Il tuo documento d'identità e codice fiscale",
      "Certificato di morte",
      "Dichiarazione sostitutiva dell'atto di notorietà",
      "Testamento, se c'è",
      "Dichiarazione di successione, se l'hai già presentata",
    ],
  },
  {
    id: "altro",
    titolo: "Altro",
    riga: "Qualsiasi altra domanda: ce la scrivi tu nel passo dei dati.",
    durata: 30,
    documenti: ["Documento d'identità valido", "Codice fiscale o tessera sanitaria"],
  },
];

export const motivo = (id: string) => MOTIVI.find((x) => x.id === id);

export type IdModalita = "filiale" | "video" | "telefono";
export const MODALITA: { id: IdModalita; titolo: string; riga: string }[] = [
  { id: "filiale", titolo: "In filiale", riga: "Ci vediamo in Via dei Mercanti di Lana 12, a due passi da piazza della Libertà." },
  { id: "video", titolo: "Videochiamata", riga: "Ti mandiamo un link: basta il telefono o il computer, niente da installare." },
  { id: "telefono", titolo: "Telefono", riga: "Ti chiamiamo noi all'ora scelta, dal numero della filiale." },
];
