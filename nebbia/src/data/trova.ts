// "Trova il tuo profumo": 4 domande, ogni risposta dà punti ai profumi.

export type Risposta = { id: string; testo: string; punti: Record<string, number>; perche: string };
export type Domanda = { id: string; titolo: string; aiuto: string; risposte: Risposta[] };

export const DOMANDE: Domanda[] = [
  {
    id: "ora",
    titolo: "A che ora del giorno ti senti più te stesso?",
    aiuto: "Scegli la prima che ti viene in mente.",
    risposte: [
      { id: "alba", testo: "All'alba", punti: { "prima-nebbia": 2, brina: 2, argine: 1 }, perche: "ami le ore quiete" },
      { id: "mattina", testo: "A metà mattina", punti: { sabato: 3, argine: 1 }, perche: "ti piace la luce piena" },
      { id: "pomeriggio", testo: "Nel pomeriggio", punti: { cittadella: 2, sabato: 1, argine: 1 }, perche: "preferisci il ritmo lento del pomeriggio" },
      { id: "sera", testo: "La sera tardi", punti: { feltro: 3, cittadella: 1 }, perche: "ti trovi bene quando si accendono le luci" },
    ],
  },
  {
    id: "stagione",
    titolo: "Quale stagione porteresti sempre con te?",
    aiuto: "Non quella in cui siamo: quella che ti somiglia.",
    risposte: [
      { id: "autunno", testo: "Autunno", punti: { "prima-nebbia": 2, argine: 2, feltro: 1 }, perche: "l'autunno ti somiglia" },
      { id: "inverno", testo: "Inverno", punti: { brina: 3, feltro: 1, cittadella: 1 }, perche: "il freddo non ti spaventa" },
      { id: "primavera", testo: "Primavera", punti: { sabato: 2, argine: 1, brina: 1 }, perche: "cerchi qualcosa di fresco" },
      { id: "estate", testo: "Estate", punti: { sabato: 3, cittadella: 1 }, perche: "vuoi qualcosa di luminoso" },
    ],
  },
  {
    id: "luogo",
    titolo: "Un posto di Alessandria dove torneresti oggi.",
    aiuto: "Anche se non ci sei mai stato: immaginalo.",
    risposte: [
      { id: "bastioni", testo: "I bastioni della Cittadella", punti: { cittadella: 3 }, perche: "torneresti tra le mura della Cittadella" },
      { id: "fiume", testo: "L'argine del Tanaro", punti: { argine: 3, "prima-nebbia": 1 }, perche: "cammineresti sull'argine del Tanaro" },
      { id: "mercato", testo: "Il mercato del sabato", punti: { sabato: 3 }, perche: "ti perderesti tra i banchi del mercato" },
      { id: "fabbriche", testo: "Le vecchie fabbriche di cappelli", punti: { feltro: 3 }, perche: "ti attirano le vecchie fabbriche" },
      { id: "campi", testo: "I campi fuori città", punti: { "prima-nebbia": 2, brina: 2 }, perche: "sceglieresti i campi aperti" },
    ],
  },
  {
    id: "parola",
    titolo: "Ultima: una parola.",
    aiuto: "Quella che vorresti lasciare dietro di te quando esci da una stanza.",
    risposte: [
      { id: "silenzio", testo: "Silenzio", punti: { "prima-nebbia": 3, brina: 1 }, perche: "vuoi lasciare silenzio" },
      { id: "calore", testo: "Calore", punti: { feltro: 3, cittadella: 1 }, perche: "vuoi lasciare calore" },
      { id: "luce", testo: "Luce", punti: { sabato: 3, brina: 1 }, perche: "vuoi lasciare luce" },
      { id: "radici", testo: "Radici", punti: { cittadella: 2, argine: 2 }, perche: "vuoi lasciare il segno delle radici" },
    ],
  },
];

export type Esito = { slug: string; motivi: string[] };

// Somma i punti; a parità vince l'ordine della collezione.
export function calcolaEsito(scelte: Record<string, string>, ordine: string[]): Esito {
  const punteggi: Record<string, number> = Object.fromEntries(ordine.map((s) => [s, 0]));
  const motivi: string[] = [];
  for (const d of DOMANDE) {
    const r = d.risposte.find((x) => x.id === scelte[d.id]);
    if (!r) continue;
    motivi.push(r.perche);
    for (const [slug, p] of Object.entries(r.punti)) punteggi[slug] = (punteggi[slug] ?? 0) + p;
  }
  let migliore = ordine[0];
  for (const s of ordine) if (punteggi[s] > punteggi[migliore]) migliore = s;
  return { slug: migliore, motivi };
}

export const PERCHE: Record<string, string> = {
  "prima-nebbia": "Prima Nebbia è il più quieto dei sei: iris e terra bagnata, vicino alla pelle.",
  cittadella: "Cittadella è asciutto e deciso: pepe, pietra bagnata e cuoio che durano fino a sera.",
  argine: "Argine è fresco e minerale, come camminare sull'erba bagnata vicino al fiume.",
  feltro: "Feltro è il più caldo: violetta, tabacco biondo e fava tonka.",
  sabato: "Sabato è il più luminoso: buccia d'arancia, basilico e fieno.",
  brina: "Brina è freddo e pulito: ginepro, pera e legni chiari.",
};
