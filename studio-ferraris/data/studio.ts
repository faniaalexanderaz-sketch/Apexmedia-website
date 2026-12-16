// Dati dello studio (inventato). Tutti i contenuti fissi si cambiano da qui.

export const STUDIO = {
  nome: "Ferraris & Bianchi",
  ragione: "Studio Legale Ferraris & Bianchi",
  fondazione: 1999,
  via: "Via Vochieri 32",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  piano: "Secondo piano, con ascensore e accesso senza gradini",
  url: process.env.NEXT_PUBLIC_SITO ?? "https://apex-demo-studio-ferraris.vercel.app",
  geo: { lat: 44.9128, lng: 8.6153 },
  orari: [
    { giorni: "Lunedì – venerdì", fasce: "9:00 – 13:00 · 14:30 – 18:30" },
    { giorni: "Sabato e domenica", fasce: "Chiuso" },
  ],
  // Per schema.org
  orariSchema: [
    { giorni: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], apre: "09:00", chiude: "13:00" },
    { giorni: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], apre: "14:30", chiude: "18:30" },
  ],
} as const;

export const CONSULENZA = {
  prezzo: 60,
  minuti: 45,
  frase: "60 € per 45 minuti, scalati dal compenso se ci affidi l'incarico",
} as const;

export type Articolo = { n: number; id: string; titolo: string; pagina: number; rubrica: string };

/** L'indice della home: numero d'articolo, titolo, "pagina". */
export const INDICE: Articolo[] = [
  { n: 1, id: "art-1", titolo: "Lo studio", pagina: 3, rubrica: "Chi siamo e come ci comportiamo" },
  { n: 2, id: "art-2", titolo: "Di cosa ci occupiamo", pagina: 7, rubrica: "Materie trattate e domande frequenti" },
  { n: 3, id: "art-3", titolo: "Come lavoriamo", pagina: 15, rubrica: "Dal primo incontro alla chiusura della pratica" },
  { n: 4, id: "art-4", titolo: "Quanto costa", pagina: 21, rubrica: "Prima consulenza, preventivo, compensi" },
  { n: 5, id: "art-5", titolo: "Gli avvocati", pagina: 27, rubrica: "Quattro avvocati, una materia ciascuno" },
  { n: 6, id: "art-6", titolo: "Prima consulenza", pagina: 33, rubrica: "Di cosa hai bisogno? Tre domande, poi la data" },
];

export type Comma = { testo: string; nota?: string };

export const ART_1: Comma[] = [
  {
    testo:
      "Lo Studio Legale Ferraris & Bianchi è stato fondato ad Alessandria nel 1999 dagli avvocati Giulia Ferraris e Paolo Bianchi. Oggi vi lavorano quattro avvocati e due collaboratrici di segreteria.",
    nota: "Sede in Via Vochieri 32, secondo piano. Ascensore e accesso senza gradini.",
  },
  {
    testo:
      "Lo studio assiste persone, famiglie e piccole imprese nelle questioni di tutti i giorni: una separazione, un licenziamento, un affitto non pagato, un'eredità da dividere, una fattura che nessuno salda.",
  },
  {
    testo:
      "Ogni pratica ha un avvocato referente, che la segue dall'inizio alla fine e risponde direttamente al cliente, senza passaggi di mano.",
    nota: "Si riceve solo su appuntamento, in studio o in videochiamata.",
  },
  {
    testo:
      "Prima di ogni iniziativa lo studio verifica se la questione si può chiudere con un accordo: costa meno, dura meno ed è spesso la soluzione migliore anche per chi ha ragione.",
    nota: "In molte materie la mediazione o la negoziazione assistita sono un passaggio obbligatorio prima della causa (D.lgs. 28/2010; D.L. 132/2014).",
  },
  {
    testo:
      "Lo studio non promette risultati. Si impegna a spiegare per iscritto, con parole semplici, possibilità, rischi, tempi e costi di ogni scelta.",
    nota: "Nessun avvocato può garantire l'esito di una causa: diffida di chi lo fa.",
  },
];

export const ART_3: (Comma & { titolo: string })[] = [
  {
    titolo: "Prima consulenza",
    testo:
      "In 45 minuti ascoltiamo, leggiamo i documenti e ti diciamo con franchezza se conviene procedere e come. Costa 60 €; se poi ci affidi l'incarico, li scaliamo dal compenso.",
  },
  {
    titolo: "Preventivo scritto",
    testo:
      "Se decidi di andare avanti ricevi un preventivo scritto con le fasi, il compenso e le spese prevedibili. È gratuito e arriva prima di iniziare: nessuna attività parte senza la tua firma.",
    nota: "Il preventivo scritto è previsto dalla legge professionale forense (art. 13, L. 247/2012).",
  },
  {
    titolo: "Un avvocato referente",
    testo:
      "Hai un solo interlocutore. Ti scrive dopo ogni passaggio importante e risponde alle tue richieste entro due giorni lavorativi.",
  },
  {
    titolo: "Prima l'accordo",
    testo:
      "Proviamo sempre a chiudere con una trattativa, una negoziazione assistita o una mediazione. Andiamo dal giudice quando è l'unica strada sensata.",
  },
  {
    titolo: "Se serve, il giudice",
    testo:
      "Prima di iniziare una causa ti diciamo quanto può durare, quanto può costare e cosa rischi, anche in caso di esito sfavorevole.",
    nota: "Chi perde una causa può essere condannato a pagare anche le spese legali dell'altra parte.",
  },
  {
    titolo: "Chiusura",
    testo:
      "A pratica conclusa ricevi un riepilogo scritto di quanto è stato fatto e la restituzione dei tuoi documenti originali.",
  },
];

export const ART_4: Comma[] = [
  {
    testo:
      "La prima consulenza costa 60 €, IVA e oneri compresi, e dura 45 minuti. Se poi ci affidi l'incarico, i 60 € vengono scalati dal compenso.",
  },
  {
    testo:
      "Il compenso si calcola sui parametri del D.M. 55/2014, aggiornati nel 2022: conta il valore della pratica e contano le fasi effettivamente svolte. Lo concordiamo per iscritto prima di iniziare.",
    nota: "Al compenso si aggiungono per legge spese generali (15%), cassa forense (4%) e IVA (22%).",
  },
  {
    testo: "Il preventivo scritto è sempre gratuito e prima di iniziare.",
  },
];
