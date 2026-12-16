// Pagina "Quanto costa": come si calcola una parcella ed esempi indicativi.
// Importi in euro interi: compenso dell'avvocato, prima di oneri e spese vive.
import type { IdMateria } from "./materie";

export const ONERI = {
  speseGenerali: 0.15, // rimborso forfettario, D.M. 55/2014 art. 2
  cassa: 0.04, // contributo integrativo Cassa Forense
  iva: 0.22,
} as const;

export const COME_SI_CALCOLA: { titolo: string; testo: string; nota?: string }[] = [
  {
    titolo: "Il valore della pratica",
    testo:
      "Il punto di partenza è quanto vale la questione: la somma da recuperare, il valore della casa da dividere, l'importo del mantenimento. I parametri ministeriali dividono i valori in scaglioni: più è alto il valore, più è alto il compenso di riferimento.",
    nota: "Per le cause di valore indeterminabile, come molte di famiglia, si usa uno scaglione intermedio.",
  },
  {
    titolo: "Le fasi svolte",
    testo:
      "Una causa si divide in fasi: studio, introduttiva, istruttoria, decisionale. Si paga solo quello che viene davvero fatto: se la pratica si chiude con un accordo dopo la prima lettera, il compenso si ferma lì.",
  },
  {
    titolo: "La complessità",
    testo:
      "A parità di valore, una pratica con molte parti, molti documenti o questioni nuove richiede più lavoro. I parametri consentono di aumentare o ridurre il compenso, entro limiti fissati dal decreto.",
  },
  {
    titolo: "Oneri di legge e spese vive",
    testo:
      "Al compenso si aggiungono spese generali al 15%, contributo alla Cassa Forense al 4% e IVA al 22%. Le spese vive, come contributo unificato, marche e notifiche, si pagano al costo, senza ricarichi.",
    nota: "Chi ha un reddito basso può avere diritto al patrocinio a spese dello Stato: lo verifichiamo nella prima consulenza.",
  },
  {
    titolo: "L'accordo scritto",
    testo:
      "Tutto questo finisce in un preventivo scritto: fasi, compenso, oneri e spese prevedibili. Se la pratica cambia strada, il preventivo si aggiorna per iscritto prima di procedere.",
  },
];

export type Esempio = { caso: string; dettaglio: string; da: number; a: number };

export const ESEMPI: Record<IdMateria, Esempio[]> = {
  famiglia: [
    { caso: "Separazione consensuale con negoziazione assistita", dettaglio: "Accordo firmato in studio, un avvocato per parte", da: 1200, a: 1800 },
    { caso: "Divorzio congiunto in tribunale", dettaglio: "Ricorso comune, condizioni già concordate", da: 1000, a: 1600 },
    { caso: "Modifica di affidamento o mantenimento", dettaglio: "Procedimento giudiziale, primo grado", da: 2500, a: 4500 },
  ],
  lavoro: [
    { caso: "Impugnazione del licenziamento", dettaglio: "Lettera entro 60 giorni e tentativo di conciliazione", da: 400, a: 700 },
    { caso: "Recupero di TFR o differenze di stipendio", dettaglio: "Decreto ingiuntivo, credito tra 5.000 e 15.000 €", da: 900, a: 1500 },
    { caso: "Causa per licenziamento illegittimo", dettaglio: "Ricorso al giudice del lavoro, primo grado", da: 3500, a: 6000 },
  ],
  casa: [
    { caso: "Contratto di locazione", dettaglio: "Redazione o revisione di un contratto abitativo", da: 200, a: 400 },
    { caso: "Sfratto per morosità", dettaglio: "Intimazione e convalida, canone fino a 800 € al mese", da: 800, a: 1300 },
    { caso: "Impugnazione di una delibera condominiale", dettaglio: "Mediazione e causa di primo grado", da: 2000, a: 3500 },
  ],
  eredita: [
    { caso: "Accettazione con beneficio d'inventario", dettaglio: "Consulenza e assistenza; atti del notaio a parte", da: 500, a: 900 },
    { caso: "Divisione ereditaria con accordo", dettaglio: "Trattativa tra eredi, beni per circa 200.000 €", da: 2500, a: 4000 },
    { caso: "Azione di riduzione o divisione in tribunale", dettaglio: "Causa di primo grado, mediazione compresa", da: 5000, a: 9000 },
  ],
  crediti: [
    { caso: "Diffida di pagamento", dettaglio: "Lettera dell'avvocato per una fattura", da: 80, a: 150 },
    { caso: "Decreto ingiuntivo", dettaglio: "Credito di 4.000 €, fino alla notifica", da: 550, a: 800 },
    { caso: "Pignoramento presso terzi", dettaglio: "Su conto o stipendio, dopo il decreto", da: 500, a: 900 },
  ],
};
