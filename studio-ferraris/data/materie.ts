// Le materie (Art. 2): ogni materia è un comma che si apre con domande vere e risposte brevi.
// Le risposte sono informazioni generali, non consulenza: lo dice anche il sito.
import type { IdAvvocato } from "./avvocati";

export type IdMateria = "famiglia" | "lavoro" | "casa" | "eredita" | "crediti";

export type Materia = {
  id: IdMateria;
  titolo: string;
  breve: string;
  avvocato: IdAvvocato;
  nota: string;
  domande: { d: string; r: string }[];
};

export const MATERIE: Materia[] = [
  {
    id: "famiglia",
    titolo: "Famiglia e separazioni",
    breve: "Separazioni e divorzi, consensuali o giudiziali; affidamento e mantenimento dei figli; modifica delle condizioni; coppie di fatto e unioni civili.",
    avvocato: "ferraris",
    nota: "Quando c'è accordo, separazione e divorzio si possono chiudere in studio con la negoziazione assistita (D.L. 132/2014, art. 6).",
    domande: [
      {
        d: "Vogliamo separarci d'accordo. Dobbiamo per forza andare in tribunale?",
        r: "No. Con la negoziazione assistita, ognuno con il proprio avvocato, l'accordo si firma in studio e passa al vaglio del pubblico ministero, che con figli minorenni verifica che siano tutelati. In alternativa si presenta un ricorso congiunto in tribunale.",
      },
      {
        d: "Il mio ex non versa il mantenimento dei figli. Cosa posso fare?",
        r: "Con la sentenza o l'accordo si può agire subito: precetto e pignoramento, anche presso il datore di lavoro, che versa direttamente a te una parte dello stipendio. Il mancato versamento può essere anche reato.",
      },
      {
        d: "Dopo quanto tempo posso chiedere il divorzio?",
        r: "Sei mesi dopo una separazione consensuale, dodici dopo una giudiziale. Dal 2023 si può chiedere il divorzio anche nello stesso ricorso della separazione: verrà pronunciato quando i termini sono maturati.",
      },
    ],
  },
  {
    id: "lavoro",
    titolo: "Lavoro",
    breve: "Licenziamenti, dimissioni, differenze di stipendio, TFR, contestazioni disciplinari, contratti; per lavoratori e piccoli datori di lavoro.",
    avvocato: "bianchi",
    nota: "Il licenziamento si impugna per iscritto entro 60 giorni; nei 180 giorni successivi si deposita il ricorso (L. 604/1966, art. 6).",
    domande: [
      {
        d: "Mi hanno licenziato. Entro quando devo muovermi?",
        r: "Il licenziamento va contestato per iscritto entro 60 giorni da quando lo ricevi; poi ci sono 180 giorni per depositare il ricorso o chiedere la conciliazione. Sono termini rigidi: se scadono, il diritto si perde. Porta la lettera con la busta o la ricevuta.",
      },
      {
        d: "Il datore di lavoro non mi ha pagato il TFR.",
        r: "Si parte con una diffida scritta. Se l'azienda non paga si chiede un decreto ingiuntivo, che è rapido. Se l'azienda è fallita o chiusa, il TFR lo paga il Fondo di garanzia dell'INPS: ti aiutiamo con la domanda.",
      },
      {
        d: "Voglio dare le dimissioni. Devo rispettare il preavviso?",
        r: "Sì, salvo che ci sia una giusta causa. I giorni li fissa il tuo contratto collettivo; se non li rispetti il datore può trattenere l'indennità dallo stipendio. Le dimissioni si danno online, con la procedura telematica del Ministero.",
      },
    ],
  },
  {
    id: "casa",
    titolo: "Condominio e locazioni",
    breve: "Sfratti e canoni non pagati, contratti d'affitto, deposito cauzionale, delibere condominiali, rapporti con l'amministratore, infiltrazioni e danni.",
    avvocato: "ghilardi",
    nota: "Nelle liti su condominio e locazioni la mediazione è obbligatoria prima della causa, salvo il procedimento di sfratto (D.lgs. 28/2010, art. 5).",
    domande: [
      {
        d: "Mi stanno sfrattando. Cosa posso fare?",
        r: "Non ignorare l'atto: c'è una data d'udienza. Se lo sfratto è per morosità, in udienza puoi chiedere un termine per pagare quanto dovuto, di norma fino a 90 giorni: se paghi, lo sfratto si ferma. Portaci subito l'atto ricevuto e il contratto.",
      },
      {
        d: "L'inquilino non paga da tre mesi.",
        r: "Si avvia lo sfratto per morosità con convalida: è la strada più rapida per riavere l'immobile e ottenere un titolo per i canoni arretrati. Prima verifichiamo che il contratto sia registrato e le somme dovute.",
      },
      {
        d: "Non sono d'accordo con una delibera dell'assemblea.",
        r: "Si può impugnare entro 30 giorni: dall'assemblea se eri presente e hai votato contro o ti sei astenuto, dalla ricezione del verbale se eri assente. Prima della causa serve la mediazione, che spesso chiude la questione.",
      },
    ],
  },
  {
    id: "eredita",
    titolo: "Eredità e successioni",
    breve: "Testamenti, accettazione o rinuncia all'eredità, beneficio d'inventario, quote di legittima, divisione tra eredi, dichiarazione di successione.",
    avvocato: "ghilardi",
    nota: "Chi è nel possesso dei beni ereditari ha tre mesi per fare l'inventario, se vuole accettare con beneficio (art. 485 c.c.).",
    domande: [
      {
        d: "Mio padre è mancato e ha lasciato dei debiti. Devo pagarli io?",
        r: "Solo se accetti l'eredità. Puoi rinunciare, oppure accettare con beneficio d'inventario: i debiti si pagano solo con i beni dell'eredità, mai con i tuoi. Attenzione ai comportamenti che valgono come accettazione, come vendere un bene del defunto.",
      },
      {
        d: "Mio fratello vive nella casa dei genitori e non vuole dividere.",
        r: "Ogni erede può chiedere la divisione. Si comincia con un tentativo di accordo e con la mediazione, obbligatoria in queste liti; se non basta decide il giudice, che può anche disporre la vendita dell'immobile.",
      },
      {
        d: "Il testamento mi esclude. Posso fare qualcosa?",
        r: "Se sei il coniuge, un figlio o, in mancanza di figli, un genitore, la legge ti riserva una quota: la legittima. Puoi chiederla con l'azione di riduzione. Il termine è di dieci anni, ma conviene muoversi presto, finché i beni sono ricostruibili.",
      },
    ],
  },
  {
    id: "crediti",
    titolo: "Recupero crediti per piccole imprese",
    breve: "Fatture non pagate, diffide, decreti ingiuntivi, pignoramenti, domande nelle procedure concorsuali; per artigiani, negozi, professionisti e piccole aziende.",
    avvocato: "cuttica",
    nota: "Per crediti fino a 50.000 € la negoziazione assistita va tentata prima della causa, ma non prima del decreto ingiuntivo (D.L. 132/2014, art. 3).",
    domande: [
      {
        d: "Un cliente non mi paga una fattura di 4.000 €. Conviene muoversi?",
        r: "Quasi sempre sì. Si parte da una diffida dell'avvocato, che spesso basta. Se non paga, con la fattura, l'ordine e la prova della consegna si chiede un decreto ingiuntivo. Il preventivo ti dice prima quanto spendi rispetto a quanto puoi recuperare.",
      },
      {
        d: "Il debitore dice che non ha soldi.",
        r: "Prima di spendere verifichiamo cosa possiede: immobili, veicoli, conti, uno stipendio, crediti verso altri. Se non c'è nulla da pignorare te lo diciamo subito, e ti fermi lì.",
      },
      {
        d: "Il mio cliente è fallito.",
        r: "Il credito si fa valere nella procedura con la domanda di ammissione al passivo, entro il termine indicato dal curatore. Verifichiamo anche se puoi recuperare l'IVA della fattura con una nota di variazione.",
      },
    ],
  },
];

export const materia = (id: IdMateria) => MATERIE.find((m) => m.id === id)!;
