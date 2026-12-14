// Tutti i contenuti della farmacia in un posto solo: cambi qui, cambia ovunque.
// Attività inventata per il portfolio di Apex Media.

export const FARMACIA = {
  nome: "Farmacia San Rocco",
  via: "Via San Rocco 18",
  cap: "15121 Alessandria",
  quartiere: "quartiere Pista",
  telefono: "0131 254 187",
  email: "banco@farmaciasanrocco.it",
  dal: 1962,
};

/** Giorni della settimana: 0 = domenica … 6 = sabato (come Date.getDay). */
export type Giorno = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Fascia = { da: string; a: string };

/** Orario normale: mattina e pomeriggio con la pausa pranzo in mezzo. */
export const ORARI: Record<Giorno, Fascia[]> = {
  0: [],
  1: [{ da: "8:30", a: "12:30" }, { da: "15:00", a: "19:30" }],
  2: [{ da: "8:30", a: "12:30" }, { da: "15:00", a: "19:30" }],
  3: [{ da: "8:30", a: "12:30" }, { da: "15:00", a: "19:30" }],
  4: [{ da: "8:30", a: "12:30" }, { da: "15:00", a: "19:30" }],
  5: [{ da: "8:30", a: "12:30" }, { da: "15:00", a: "19:30" }],
  6: [{ da: "8:30", a: "12:30" }, { da: "15:30", a: "19:00" }],
};

/** Festivi nazionali e patrono (San Baudolino, 10 novembre): chiusi salvo turno. Formato MM-DD. */
export const FESTIVI = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "11-10", "12-08", "12-25", "12-26"];

/** Giorni con chiusura anticipata: solo mattina. */
export const SOLO_MATTINA = ["12-24", "12-31"];

export type IdServizio = "pressione" | "analisi" | "ecg" | "dermo" | "lobi" | "holter";

export type Servizio = {
  id: IdServizio;
  nome: string;
  breve: string;
  dettaglio: string;
  durata: number; // minuti
  prezzo: number; // euro, il prezzo da cui si parte
  prezzoTesto: string;
  nota?: string;
  giorni: Giorno[];
  soloMattina?: boolean;
  /** Ogni quanti minuti parte un appuntamento. */
  passo: number;
  portare: string;
  chi: string;
};

export const SERVIZI: Servizio[] = [
  {
    id: "pressione",
    nome: "Misurazione della pressione",
    breve: "Due misurazioni a 3 minuti di distanza, seduti e senza fretta.",
    dettaglio: "Ti scriviamo i valori sul libretto e ti diciamo se è il caso di sentire il medico.",
    durata: 10,
    prezzo: 3,
    prezzoTesto: "€ 3",
    nota: "Gratis dai 65 anni",
    giorni: [1, 2, 3, 4, 5, 6],
    passo: 10,
    portare: "Il libretto della pressione, se ne hai uno.",
    chi: "Tutto il team",
  },
  {
    id: "analisi",
    nome: "Glicemia e colesterolo",
    breve: "Una goccia di sangue dal dito, il risultato in 5 minuti.",
    dettaglio: "Glicemia € 4, colesterolo totale € 8, insieme € 10. Profilo completo con trigliceridi € 18.",
    durata: 15,
    prezzo: 4,
    prezzoTesto: "da € 4",
    nota: "Solo al mattino, a digiuno",
    giorni: [1, 2, 3, 4, 5, 6],
    soloMattina: true,
    passo: 15,
    portare: "Vieni a digiuno da almeno 8 ore: acqua sì, caffè no.",
    chi: "Dott. Piero Ferraris",
  },
  {
    id: "ecg",
    nome: "Elettrocardiogramma",
    breve: "Tracciato in farmacia, referto firmato da un cardiologo a distanza.",
    dettaglio: "Il referto arriva entro 24 ore, di solito in giornata. Te lo mandiamo via email o lo stampi al banco.",
    durata: 20,
    prezzo: 30,
    prezzoTesto: "€ 30",
    nota: "Martedì e giovedì",
    giorni: [2, 4],
    passo: 20,
    portare: "Un ECG precedente, se lo hai, e l’elenco dei farmaci che prendi.",
    chi: "Dott. Carlo Bovone",
  },
  {
    id: "dermo",
    nome: "Consulenza dermocosmetica",
    breve: "Analisi della pelle con lente e un piano semplice: tre prodotti, non dieci.",
    dettaglio: "Mezz’ora in saletta. I 15 € li scaliamo dalla spesa se prendi un prodotto consigliato.",
    durata: 30,
    prezzo: 15,
    prezzoTesto: "€ 15",
    nota: "Mercoledì, venerdì e sabato",
    giorni: [3, 5, 6],
    passo: 30,
    portare: "Viso senza trucco e, se vuoi, i prodotti che usi adesso.",
    chi: "Dott.ssa Giulia Ravazzi",
  },
  {
    id: "lobi",
    nome: "Foratura dei lobi",
    breve: "Con dispositivo monouso sterile e orecchini in titanio medicale.",
    dettaglio: "Orecchini compresi nel prezzo. Sotto i 18 anni serve un genitore presente.",
    durata: 15,
    prezzo: 25,
    prezzoTesto: "€ 25",
    nota: "Dai 4 anni in su",
    giorni: [3, 5, 6],
    passo: 15,
    portare: "Un documento del genitore, se chi fa la foratura è minorenne.",
    chi: "Dott.ssa Giulia Ravazzi",
  },
  {
    id: "holter",
    nome: "Holter pressorio 24 ore",
    breve: "Ti montiamo il bracciale, lo tieni per un giorno, lo riporti.",
    dettaglio: "Riconsegna il giorno dopo alla stessa ora. Referto del cardiologo entro 48 ore dalla riconsegna.",
    durata: 20,
    prezzo: 50,
    prezzoTesto: "€ 50",
    nota: "Da lunedì a giovedì",
    giorni: [1, 2, 3, 4],
    passo: 20,
    portare: "Una maglia con maniche comode. Niente doccia per 24 ore.",
    chi: "Dott. Carlo Bovone",
  },
];

export const TEAM = [
  {
    nome: "Dott. Piero Ferraris",
    ruolo: "Titolare e direttore",
    foto: "/img/piero.webp",
    alt: "Piero Ferraris, in camice, mostra l’etichetta di un flacone a una cliente",
    segue: "Autoanalisi, piani terapeutici e chi prende tanti farmaci insieme.",
    frase: "Dietro il banco dal 1994. Se prendi tanti farmaci e non ricordi più quale e quando, ti prepara lo schema su un foglio.",
    quando: "Dal lunedì al sabato, la mattina",
  },
  {
    nome: "Dott. Carlo Bovone",
    ruolo: "Farmacista, telemedicina",
    foto: "/img/carlo.webp",
    alt: "Carlo Bovone, in camice, legge una confezione davanti agli scaffali del magazzino",
    segue: "ECG, holter pressorio e misurazione della pressione.",
    frase: "Quarant’anni di farmacia, gli ultimi dieci con la telemedicina. Quando arriva il referto ti spiega le righe che contano.",
    quando: "Lunedì, martedì e giovedì",
  },
  {
    nome: "Dott.ssa Giulia Ravazzi",
    ruolo: "Farmacista, dermocosmesi",
    foto: "/img/giulia.webp",
    alt: "Giulia Ravazzi prende una confezione dallo scaffale più alto",
    segue: "Pelle, solari, prodotti per l’infanzia e foratura dei lobi.",
    frase: "Prima di consigliarti una crema ti chiede cosa usi già. Spesso ne togli una.",
    quando: "Mercoledì, venerdì e sabato",
  },
];

export const DOMANDE = [
  {
    d: "Quanto costa la spedizione?",
    r: "4,90 €, gratis sopra i 39 €. Spediamo il giorno stesso se ordini entro le 12, e arriva in 1-2 giorni lavorativi. Il ritiro in farmacia invece è sempre gratis.",
  },
  {
    d: "Quando posso ritirare l’ordine in farmacia?",
    r: "Dopo 2 ore, nei nostri orari: ti mandiamo un SMS quando è pronto. Lo teniamo da parte per 7 giorni, al banco basta dire il nome.",
  },
  {
    d: "Vendete online anche i farmaci con ricetta?",
    r: "No, per legge online si vendono solo prodotti senza ricetta. Con la ricetta elettronica chiamaci o scrivici il numero NRE: prepariamo tutto e lo ritiri in farmacia con la tessera sanitaria.",
  },
  {
    d: "Come pago?",
    r: "Quando ricevi l’ordine: al banco se lo ritiri, al corriere se arriva a casa. Carta, bancomat o contanti. Online non ti chiediamo i dati della carta.",
  },
  {
    d: "Posso restituire un prodotto?",
    r: "Sì, entro 14 giorni se la confezione è ancora sigillata. I prodotti per l’igiene e i dispositivi aperti non si possono riprendere, per la sicurezza di tutti.",
  },
  {
    d: "Per glicemia e colesterolo devo essere a digiuno?",
    r: "Sì, da almeno 8 ore. Puoi bere acqua, non caffè o succhi. Per questo le autoanalisi si fanno solo al mattino, fino alle 11:30.",
  },
];

/** Strada per arrivare, usata nella sezione Info pratiche. */
export const ARRIVARE = [
  { titolo: "A piedi", testo: "9 minuti dalla stazione: Corso Roma, poi seconda a destra dopo la piazza." },
  { titolo: "In autobus", testo: "Linea 3, fermata San Rocco, proprio davanti alla vetrina." },
  { titolo: "In auto", testo: "Tre posti riservati davanti, sosta 15 minuti. Parcheggio della piazzetta a 80 metri, gratis la prima mezz’ora." },
  { titolo: "Senza gradini", testo: "Ingresso a raso e porta automatica. Il passeggino entra senza manovre." },
];
