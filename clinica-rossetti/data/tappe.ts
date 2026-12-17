/**
 * Le età della vita: cinque tappe, uguali per cane e gatto nei confini,
 * diverse nei contenuti. I mesi sono compresi a sinistra ed esclusi a destra.
 */
export type Specie = "cane" | "gatto";

export type Riga = { nome: string; quando: string; prezzo: string };

export type Contenuto = {
  /** Due frasi al massimo: cosa succede in questa fase. */
  guida: string;
  visite: Riga[];
  vaccini: Riga[];
  esami: Riga[];
  /** Annotazione a mano del veterinario: una sola, breve e tecnica. */
  nota: string;
  /** Didascalia della fotografia. */
  didascalia: string;
  /** Altezza al garrese in cm dell'animale fotografato: regola la scala della foto. */
  altezza: number;
  /** Motivo proposto dal bottone della tappa. */
  motivo: string;
  azione: string;
};

export type Tappa = {
  id: string;
  nome: string;
  intervallo: string;
  daMesi: number;
  aMesi: number;
  foto: Record<Specie, string>;
  contenuto: Record<Specie, Contenuto>;
};

export const TAPPE: Tappa[] = [
  {
    id: "primi-mesi",
    nome: "Primi mesi",
    intervallo: "Da 0 a 6 mesi",
    daMesi: 0,
    aMesi: 6,
    foto: { cane: "cane-1", gatto: "gatto-1" },
    contenuto: {
      cane: {
        guida:
          "Tre vaccinazioni a quattro settimane l'una dall'altra e il microchip entro i 60 giorni di vita, come prevede la legge. Alla prima visita si pesa il cucciolo e si stabilisce la razione.",
        visite: [
          { nome: "Prima visita", quando: "a 8 settimane", prezzo: "45 €" },
          { nome: "Visita di controllo", quando: "a 12 e a 16 settimane", prezzo: "35 €" },
        ],
        vaccini: [
          { nome: "Cimurro, epatite, parvovirosi", quando: "8, 12 e 16 settimane", prezzo: "35 €" },
          { nome: "Leptospirosi", quando: "12 e 16 settimane", prezzo: "45 € con il trivalente" },
        ],
        esami: [
          { nome: "Esame delle feci", quando: "alla prima visita", prezzo: "20 €" },
          { nome: "Microchip e anagrafe canina", quando: "entro 60 giorni", prezzo: "30 €" },
        ],
        nota: "Richiami a 12 e 16 settimane",
        didascalia: "Labrador retriever, 9 settimane, 5 kg",
        altezza: 24,
        motivo: "prima",
        azione: "Prenota la prima visita",
      },
      gatto: {
        guida:
          "Tre vaccinazioni tra le 8 e le 16 settimane e il test per FIV e FeLV prima di far convivere il gattino con altri gatti. Dai 5 mesi si programma la sterilizzazione.",
        visite: [
          { nome: "Prima visita", quando: "a 8 settimane", prezzo: "45 €" },
          { nome: "Visita di controllo", quando: "a 12 e a 16 settimane", prezzo: "35 €" },
        ],
        vaccini: [
          { nome: "Rinotracheite, calicivirosi, panleucopenia", quando: "8, 12 e 16 settimane", prezzo: "35 €" },
          { nome: "Leucemia felina (FeLV)", quando: "12 e 16 settimane, se esce di casa", prezzo: "45 € con il trivalente" },
        ],
        esami: [
          { nome: "Test FIV e FeLV", quando: "alla prima visita", prezzo: "40 €" },
          { nome: "Esame delle feci", quando: "alla prima visita", prezzo: "20 €" },
        ],
        nota: "Test FIV/FeLV prima dei vaccini",
        didascalia: "Gatto europeo, 9 settimane, 900 g",
        altezza: 12,
        motivo: "prima",
        azione: "Prenota la prima visita",
      },
    },
  },
  {
    id: "primo-anno",
    nome: "Primo anno",
    intervallo: "Da 6 a 12 mesi",
    daMesi: 6,
    aMesi: 12,
    foto: { cane: "cane-2", gatto: "gatto-2" },
    contenuto: {
      cane: {
        guida:
          "A 6 mesi la dentizione è definitiva e si valuta la sterilizzazione. Il richiamo a 12 mesi chiude il ciclo vaccinale del cucciolo.",
        visite: [
          { nome: "Visita di controllo", quando: "a 6 mesi", prezzo: "35 €" },
          { nome: "Visita prima della sterilizzazione", quando: "tra 6 e 12 mesi", prezzo: "35 €" },
        ],
        vaccini: [
          { nome: "Richiamo trivalente e leptospirosi", quando: "a 12 mesi", prezzo: "45 €" },
          { nome: "Antirabbica", quando: "dai 3 mesi, per viaggiare all'estero", prezzo: "55 € con il richiamo" },
        ],
        esami: [
          { nome: "Analisi del sangue preoperatorie", quando: "nei 15 giorni prima dell'intervento", prezzo: "60 €" },
          { nome: "Test per la filariosi", quando: "a marzo, prima della profilassi", prezzo: "25 €" },
        ],
        nota: "Richiamo vaccinale a 12 mesi",
        didascalia: "Labrador retriever, 9 mesi, 24 kg",
        altezza: 52,
        motivo: "vaccino",
        azione: "Prenota il richiamo",
      },
      gatto: {
        guida:
          "La sterilizzazione si esegue di norma tra i 5 e i 7 mesi, con dimissione in giornata. Il richiamo a 12 mesi chiude il ciclo vaccinale del gattino.",
        visite: [
          { nome: "Visita prima della sterilizzazione", quando: "tra 5 e 7 mesi", prezzo: "35 €" },
          { nome: "Visita di controllo", quando: "a 12 mesi", prezzo: "35 €" },
        ],
        vaccini: [
          { nome: "Richiamo trivalente", quando: "a 12 mesi", prezzo: "35 €" },
          { nome: "Richiamo FeLV", quando: "a 12 mesi, se esce di casa", prezzo: "45 € con il trivalente" },
        ],
        esami: [
          { nome: "Analisi del sangue preoperatorie", quando: "nei 15 giorni prima dell'intervento", prezzo: "60 €" },
          { nome: "Microchip", quando: "durante la sterilizzazione", prezzo: "30 €" },
        ],
        nota: "Sterilizzazione tra 5 e 7 mesi",
        didascalia: "Gatto europeo, 9 mesi, 3,4 kg",
        altezza: 21,
        motivo: "vaccino",
        azione: "Prenota il richiamo",
      },
    },
  },
  {
    id: "eta-adulta",
    nome: "Età adulta",
    intervallo: "Da 1 a 7 anni",
    daMesi: 12,
    aMesi: 84,
    foto: { cane: "cane-3", gatto: "gatto-3" },
    contenuto: {
      cane: {
        guida:
          "Una visita all'anno, con il peso registrato in cartella. La leptospirosi si richiama ogni 12 mesi, il trivalente ogni 3 anni.",
        visite: [
          { nome: "Visita di controllo", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Controllo di denti e gengive", quando: "durante la visita annuale", prezzo: "incluso" },
        ],
        vaccini: [
          { nome: "Leptospirosi", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Trivalente", quando: "ogni 3 anni", prezzo: "45 € con la leptospirosi" },
        ],
        esami: [
          { nome: "Test per la filariosi", quando: "ogni anno a marzo", prezzo: "25 €" },
          { nome: "Analisi del sangue", quando: "ogni 2 anni", prezzo: "60 €" },
        ],
        nota: "Peso a ogni visita",
        didascalia: "Labrador retriever, 4 anni, 31 kg",
        altezza: 57,
        motivo: "controllo",
        azione: "Prenota il controllo annuale",
      },
      gatto: {
        guida:
          "Una visita all'anno, anche per il gatto che vive in appartamento. I richiami si fanno ogni anno per chi esce, ogni 3 anni per chi resta in casa.",
        visite: [
          { nome: "Visita di controllo", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Controllo di denti e gengive", quando: "durante la visita annuale", prezzo: "incluso" },
        ],
        vaccini: [
          { nome: "Trivalente", quando: "ogni 1–3 anni", prezzo: "35 €" },
          { nome: "FeLV", quando: "ogni 12 mesi, se esce di casa", prezzo: "45 € con il trivalente" },
        ],
        esami: [
          { nome: "Esame delle urine", quando: "ogni 2 anni", prezzo: "25 €" },
          { nome: "Analisi del sangue", quando: "ogni 2 anni", prezzo: "60 €" },
        ],
        nota: "Peso a ogni visita",
        didascalia: "Gatto europeo, 4 anni, 4,6 kg",
        altezza: 25,
        motivo: "controllo",
        azione: "Prenota il controllo annuale",
      },
    },
  },
  {
    id: "eta-matura",
    nome: "Età matura",
    intervallo: "Da 7 a 10 anni",
    daMesi: 84,
    aMesi: 120,
    foto: { cane: "cane-4", gatto: "gatto-4" },
    contenuto: {
      cane: {
        guida:
          "Dai 7 anni le analisi del sangue diventano annuali: reni, fegato e tiroide si controllano prima che compaiano i sintomi. Si rivede la razione, perché il fabbisogno cala del 20% circa.",
        visite: [
          { nome: "Visita di controllo", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Visita ortopedica", quando: "se compare rigidità al risveglio", prezzo: "35 €" },
        ],
        vaccini: [
          { nome: "Leptospirosi", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Trivalente", quando: "ogni 3 anni", prezzo: "45 € con la leptospirosi" },
        ],
        esami: [
          { nome: "Analisi del sangue", quando: "ogni 12 mesi", prezzo: "60 €" },
          { nome: "Ecografia addominale", quando: "ogni 2 anni", prezzo: "70 €" },
        ],
        nota: "Analisi del sangue ogni 12 mesi",
        didascalia: "Labrador retriever, 8 anni, 32 kg",
        altezza: 57,
        motivo: "sangue",
        azione: "Prenota le analisi del sangue",
      },
      gatto: {
        guida:
          "Dai 7 anni le analisi del sangue e delle urine diventano annuali. Nel gatto la malattia renale si riconosce dagli esami molto prima che dai sintomi.",
        visite: [
          { nome: "Visita di controllo", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Misurazione della pressione", quando: "durante la visita", prezzo: "20 €" },
        ],
        vaccini: [
          { nome: "Trivalente", quando: "ogni 1–3 anni", prezzo: "35 €" },
          { nome: "FeLV", quando: "ogni 12 mesi, se esce di casa", prezzo: "45 € con il trivalente" },
        ],
        esami: [
          { nome: "Analisi del sangue", quando: "ogni 12 mesi", prezzo: "60 €" },
          { nome: "Esame delle urine", quando: "ogni 12 mesi", prezzo: "25 €" },
        ],
        nota: "Sangue e urine ogni 12 mesi",
        didascalia: "Gatto europeo, 9 anni, 4,9 kg",
        altezza: 25,
        motivo: "sangue",
        azione: "Prenota le analisi del sangue",
      },
    },
  },
  {
    id: "eta-anziana",
    nome: "Età anziana",
    intervallo: "Dai 10 anni",
    daMesi: 120,
    aMesi: 240,
    foto: { cane: "cane-5", gatto: "gatto-5" },
    contenuto: {
      cane: {
        guida:
          "La visita diventa semestrale. A ogni controllo si valutano cuore, articolazioni, vista e udito, e si adegua la terapia del dolore se serve.",
        visite: [
          { nome: "Visita di controllo", quando: "ogni 6 mesi", prezzo: "35 €" },
          { nome: "Controllo della terapia", quando: "a 30 giorni dall'inizio", prezzo: "35 €" },
        ],
        vaccini: [
          { nome: "Leptospirosi", quando: "ogni 12 mesi", prezzo: "35 €" },
          { nome: "Trivalente", quando: "ogni 3 anni, secondo il parere del veterinario", prezzo: "45 € con la leptospirosi" },
        ],
        esami: [
          { nome: "Analisi del sangue e delle urine", quando: "ogni 6–12 mesi", prezzo: "85 €" },
          { nome: "Ecografia addominale o cardiaca", quando: "ogni 12 mesi", prezzo: "70 €" },
        ],
        nota: "Controllo ogni 6 mesi",
        didascalia: "Labrador retriever, 13 anni, 29 kg",
        altezza: 56,
        motivo: "controllo",
        azione: "Prenota il controllo semestrale",
      },
      gatto: {
        guida:
          "La visita diventa semestrale. Si controllano peso, pressione, reni e tiroide: un calo di 300 g in sei mesi è già un dato da approfondire.",
        visite: [
          { nome: "Visita di controllo", quando: "ogni 6 mesi", prezzo: "35 €" },
          { nome: "Misurazione della pressione", quando: "a ogni visita", prezzo: "20 €" },
        ],
        vaccini: [
          { nome: "Trivalente", quando: "ogni 3 anni, secondo il parere del veterinario", prezzo: "35 €" },
          { nome: "FeLV", quando: "solo se esce di casa", prezzo: "45 € con il trivalente" },
        ],
        esami: [
          { nome: "Analisi del sangue con tiroide (T4)", quando: "ogni 6–12 mesi", prezzo: "75 €" },
          { nome: "Ecografia addominale", quando: "ogni 12 mesi", prezzo: "70 €" },
        ],
        nota: "Peso e pressione ogni 6 mesi",
        didascalia: "Gatto europeo, 15 anni, 3,9 kg",
        altezza: 24,
        motivo: "controllo",
        azione: "Prenota il controllo semestrale",
      },
    },
  },
];

/** Tacche del righello, in anni. La scala non è lineare: ogni tappa occupa la stessa larghezza. */
export const TACCHE_ANNI = [0, 1, 3, 5, 7, 10, 14, 18];
