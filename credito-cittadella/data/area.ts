/**
 * Area clienti DIMOSTRATIVA: due profili inventati con rapporti, rubrica e regole
 * per generare tre mesi di movimenti coerenti. Nessun dato è reale. Importi in centesimi.
 */
export type IdProfilo = "privato" | "impresa";

export type Categoria =
  | "stipendio"
  | "casa"
  | "bollette"
  | "spesa"
  | "carburante"
  | "ristoranti"
  | "abbonamenti"
  | "salute"
  | "shopping"
  | "prelievi"
  | "bonifici"
  | "incassi"
  | "fornitori"
  | "tasse"
  | "personale"
  | "affitto"
  | "commissioni"
  | "altro";

export const CATEGORIE: Record<Categoria, { nome: string; colore: string }> = {
  stipendio: { nome: "Stipendio", colore: "#4A6654" },
  casa: { nome: "Casa e mutuo", colore: "#12263F" },
  bollette: { nome: "Bollette", colore: "#1C3556" },
  spesa: { nome: "Spesa", colore: "#7A5F33" },
  carburante: { nome: "Carburante", colore: "#5E5A52" },
  ristoranti: { nome: "Ristoranti e bar", colore: "#B08D57" },
  abbonamenti: { nome: "Abbonamenti", colore: "#6F8F7A" },
  salute: { nome: "Salute", colore: "#4A6654" },
  shopping: { nome: "Acquisti", colore: "#A8432F" },
  prelievi: { nome: "Prelievi", colore: "#6B6458" },
  bonifici: { nome: "Bonifici", colore: "#1C3556" },
  incassi: { nome: "Incassi POS", colore: "#4A6654" },
  fornitori: { nome: "Fornitori", colore: "#7A5F33" },
  tasse: { nome: "Tasse e F24", colore: "#A8432F" },
  personale: { nome: "Stipendi dipendenti", colore: "#12263F" },
  affitto: { nome: "Affitto locale", colore: "#1C3556" },
  commissioni: { nome: "Commissioni", colore: "#6B6458" },
  altro: { nome: "Altro", colore: "#8A8378" },
};

export type Conto = { id: string; nome: string; iban: string; tipo: "corrente" | "deposito" | "aziendale" };
export type Carta = {
  id: string;
  nome: string;
  tipo: "debito" | "credito";
  ultime: string;
  intestatario: string;
  scadenza: string;
  limiteSpesa: number;
  limitePrelievo: number;
  massimoSpesa: number;
  massimoPrelievo: number;
  plafond?: number;
  speso?: number;
};
export type Contatto = { id: string; nome: string; iban: string; nota: string };

export type Profilo = {
  id: IdProfilo;
  nome: string;
  breve: string;
  etichetta: string;
  saluto: string;
  email: string;
  telefono: string;
  consulente: string;
  motivoConsulente: "mutuo" | "impresa";
  conti: Conto[];
  carte: Carta[];
  rubrica: Contatto[];
  saldoFinale: number; // saldo contabile "di oggi" prima delle operazioni fatte nella demo
  inAttesa: number; // operazioni non ancora contabilizzate (carta)
  limiteGiornaliero: number;
  deposito?: { capitale: number; tasso: number; scadenza: string };
  mutuo?: { capitale: number; tan: number; anni: number; inizio: string; immobile: string; valore: number };
  fido?: { accordato: number; utilizzato: number; tasso: number };
};

export const PROFILI: Record<IdProfilo, Profilo> = {
  privato: {
    id: "privato",
    nome: "Giulia Ferraris",
    breve: "Giulia",
    etichetta: "Privato",
    saluto: "Buongiorno Giulia",
    email: "giulia.ferraris@esempio.it",
    telefono: "333 000 1842",
    consulente: "bosio",
    motivoConsulente: "mutuo",
    conti: [
      { id: "cc", nome: "Conto Cittadella", iban: "IT** **** **** **** 3318", tipo: "corrente" },
      { id: "dep", nome: "Deposito Torrione 12 mesi", iban: "IT** **** **** **** 5590", tipo: "deposito" },
    ],
    carte: [
      { id: "deb", nome: "Carta di debito Cittadella", tipo: "debito", ultime: "0427", intestatario: "GIULIA FERRARIS", scadenza: "09/29", limiteSpesa: 150_000, limitePrelievo: 50_000, massimoSpesa: 500_000, massimoPrelievo: 150_000 },
      { id: "cre", nome: "Carta di credito Bastione", tipo: "credito", ultime: "7714", intestatario: "GIULIA FERRARIS", scadenza: "03/28", limiteSpesa: 250_000, limitePrelievo: 30_000, massimoSpesa: 500_000, massimoPrelievo: 60_000, plafond: 250_000, speso: 38_640 },
    ],
    rubrica: [
      { id: "r1", nome: "Marco Ferraris", iban: "IT** **** **** **** 4821", nota: "Fratello" },
      { id: "r2", nome: "Condominio Via Trotti 40", iban: "IT** **** **** **** 1170", nota: "Spese condominiali" },
      { id: "r3", nome: "Studio dentistico Rivalta", iban: "IT** **** **** **** 9036", nota: "Dentista" },
      { id: "r4", nome: "Elena Bosco", iban: "IT** **** **** **** 2264", nota: "Regalo di nozze" },
      { id: "r5", nome: "Scuola di musica Cantalupo", iban: "IT** **** **** **** 7718", nota: "Corso di pianoforte" },
    ],
    saldoFinale: 641_237,
    inAttesa: 8_490,
    limiteGiornaliero: 500_000,
    deposito: { capitale: 1_500_000, tasso: 2.1, scadenza: "2027-05-31" },
    mutuo: { capitale: 160_000, tan: 2.9, anni: 25, inizio: "2019-06-01", immobile: "Appartamento in Via Trotti, Alessandria", valore: 215_000 },
  },
  impresa: {
    id: "impresa",
    nome: "Trattoria del Borgo srl",
    breve: "Trattoria del Borgo",
    etichetta: "Impresa",
    saluto: "Buongiorno, Trattoria del Borgo",
    email: "amministrazione@trattoriadelborgo.esempio.it",
    telefono: "0131 000 7731",
    consulente: "rapetti",
    motivoConsulente: "impresa",
    conti: [{ id: "cc", nome: "Conto Bottega Impresa", iban: "IT** **** **** **** 6402", tipo: "aziendale" }],
    carte: [
      { id: "deb", nome: "Carta aziendale · Titolare", tipo: "debito", ultime: "0427", intestatario: "ROBERTO GALLIANO", scadenza: "11/28", limiteSpesa: 500_000, limitePrelievo: 100_000, massimoSpesa: 1_500_000, massimoPrelievo: 300_000 },
      { id: "deb2", nome: "Carta aziendale · Cucina", tipo: "debito", ultime: "3051", intestatario: "SARA MONTI", scadenza: "04/29", limiteSpesa: 200_000, limitePrelievo: 30_000, massimoSpesa: 800_000, massimoPrelievo: 100_000 },
    ],
    rubrica: [
      { id: "r1", nome: "Ortofrutta Mercato Ingrosso", iban: "IT** **** **** **** 3390", nota: "Frutta e verdura" },
      { id: "r2", nome: "Macelleria Ferrando", iban: "IT** **** **** **** 8812", nota: "Carni" },
      { id: "r3", nome: "Caseificio Val Borbera", iban: "IT** **** **** **** 4821", nota: "Formaggi" },
      { id: "r4", nome: "Immobiliare Piazzetta srl", iban: "IT** **** **** **** 1045", nota: "Affitto del locale" },
      { id: "r5", nome: "Studio Commercialista Baratta", iban: "IT** **** **** **** 6627", nota: "Contabilità" },
    ],
    saldoFinale: 2_318_455,
    inAttesa: 41_200,
    limiteGiornaliero: 1_500_000,
    fido: { accordato: 2_500_000, utilizzato: 850_000, tasso: 6.4 },
  },
};

/** Notifiche finte: generate rispetto alla data di inizio della demo. */
export const NOTIFICHE: Record<IdProfilo, { id: string; giorniFa: number; ora: string; titolo: string; testo: string; tipo: "info" | "avviso" | "sicurezza" }[]> = {
  privato: [
    { id: "n1", giorniFa: 0, ora: "08:12", titolo: "Nuovo accesso da un dispositivo", testo: "Accesso all'area clienti da Safari su iPhone, Alessandria. Se non sei stata tu, chiama il blocco carte.", tipo: "sicurezza" },
    { id: "n2", giorniFa: 3, ora: "10:40", titolo: "Rata del mutuo in scadenza", testo: "Il 1° del mese addebitiamo la rata di 750,44 €. Sul conto c'è abbastanza.", tipo: "avviso" },
    { id: "n3", giorniFa: 6, ora: "07:02", titolo: "Stipendio accreditato", testo: "Accredito di 1.948,00 € da Studio Associato Guala.", tipo: "info" },
    { id: "n4", giorniFa: 12, ora: "19:31", titolo: "Pagamento online autorizzato", testo: "Hai confermato dall'app un pagamento di 64,90 € con la carta **** 0427.", tipo: "sicurezza" },
  ],
  impresa: [
    { id: "n1", giorniFa: 0, ora: "07:55", titolo: "Nuovo accesso da un dispositivo", testo: "Accesso all'area clienti da Chrome su Windows, Alessandria.", tipo: "sicurezza" },
    { id: "n2", giorniFa: 1, ora: "09:00", titolo: "F24 in scadenza il 16", testo: "Ricordati il modello F24 di IVA e ritenute. Importo stimato: 3.420,00 €.", tipo: "avviso" },
    { id: "n3", giorniFa: 2, ora: "23:10", titolo: "Incassi POS della giornata", testo: "Il POS ha registrato 1.312,50 € di incassi, accreditati domani.", tipo: "info" },
    { id: "n4", giorniFa: 8, ora: "11:20", titolo: "Utilizzo del fido oltre il 30%", testo: "Hai usato 8.500 € dei 25.000 € accordati.", tipo: "avviso" },
  ],
};
