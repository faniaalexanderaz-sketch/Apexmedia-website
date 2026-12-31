// Officina Morandini: attività INVENTATA per il portfolio Apex Media.
// Per riadattare il sito a un cliente vero si cambiano solo i file in src/data/.

export const OFFICINA = {
  nome: "Officina Morandini",
  sottotitolo: "Meccanica e gomme",
  dal: 1962,
  indirizzo: "Via dei Carradori 14",
  cap: "15121",
  citta: "Alessandria",
  provincia: "AL",
  zona: "Zona industriale D3, uscita Alessandria Sud",
  telefono: "0131 000 462",
  telefonoHref: "tel:+390131000462",
  whatsapp: "393330000462", // numero finto, solo per la demo
  email: "info@officinamorandini.example",
  geo: { lat: 44.8957, lng: 8.6213 },
  sito: process.env.NEXT_PUBLIC_SITE_URL ?? "https://officina-morandini.vercel.app",
};

/** Orari per giorno della settimana (0 = domenica). Una o due fasce. */
export const ORARI: Record<number, { da: string; a: string }[]> = {
  0: [],
  1: [{ da: "08:00", a: "12:00" }, { da: "14:00", a: "18:30" }],
  2: [{ da: "08:00", a: "12:00" }, { da: "14:00", a: "18:30" }],
  3: [{ da: "08:00", a: "12:00" }, { da: "14:00", a: "18:30" }],
  4: [{ da: "08:00", a: "12:00" }, { da: "14:00", a: "18:30" }],
  5: [{ da: "08:00", a: "12:00" }, { da: "14:00", a: "18:30" }],
  6: [{ da: "08:00", a: "12:00" }],
};

export const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
export const GIORNI_BREVI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
export const MESI_BREVI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

/** Giorni di chiusura fissi (MM-DD). */
export const FESTIVI = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-25", "12-26"];

export const ORARI_TABELLA = [
  { giorni: "Lun – Ven", fasce: "08:00–12:00 · 14:00–18:30" },
  { giorni: "Sabato", fasce: "08:00–12:00" },
  { giorni: "Domenica", fasce: "Chiuso" },
];

export const MESTIERE = [
  {
    voce: "Ricambi",
    testo:
      "Originali della casa o equivalenti di primo impianto, dagli stessi fornitori che riforniscono le fabbriche. Te lo scriviamo sul preventivo, voce per voce: scegli tu.",
  },
  {
    voce: "Garanzia",
    testo: "12 mesi sul lavoro, oltre alla garanzia del ricambio. Se qualcosa che abbiamo fatto non va, torni e lo rifacciamo.",
  },
  {
    voce: "Marche",
    testo:
      "Utilitarie, berline e SUV di tutte le marche europee e asiatiche, benzina, diesel, GPL, metano e ibride. Sulle elettriche facciamo gomme, freni e sospensioni.",
  },
  {
    voce: "Tagliando",
    testo:
      "Seguiamo il piano del costruttore e timbriamo il libretto: la garanzia della casa resta valida anche se non vai in concessionaria.",
  },
];

export const STORIA = [
  {
    anno: "1962",
    titolo: "Carlo apre il box",
    testo: "Due ponti a pedale e una fossa in Via dei Carradori. Carlo Morandini ripara Seicento e camion dell'ortofrutta.",
  },
  {
    anno: "1991",
    titolo: "Piero aggiunge le gomme",
    testo: "Il figlio Piero compra smontagomme ed equilibratrice e apre il deposito: oggi ci stanno 600 treni di gomme.",
  },
  {
    anno: "2017",
    titolo: "Giulia e Luca, la terza",
    testo: "Diagnosi elettronica, banco prova freni e convergenza 3D. Il preventivo scritto prima di toccare la macchina diventa regola.",
  },
];

export const SQUADRA = [
  { nome: "Luca Morandini", ruolo: "Capo officina, diagnosi" },
  { nome: "Giulia Morandini", ruolo: "Accettazione e preventivi" },
  { nome: "Piero Morandini", ruolo: "Gomme e convergenza" },
  { nome: "Samir El Idrissi", ruolo: "Meccanico" },
];

export const GALLERIA = [
  {
    file: "ponte",
    evidenza: { x: 84, y: 67, r: 8, testo: "Carrello con sicura meccanica" },
    alt: "Auto sollevata su un ponte a due colonne, vista dal basso",
    rif: "FIG. 5.1",
    titolo: "Ponte sollevatore a due colonne",
    dati: "Portata 3.500 kg · 3 ponti in officina",
    nota: "Ci passano anche i SUV: l'auto la vedi da sotto, se vuoi.",
  },
  {
    file: "freni",
    evidenza: { x: 43, y: 43, r: 10, testo: "Pinza: pulita e ingrassata" },
    alt: "Disco freno e pinza in primo piano, con la ruota smontata",
    rif: "FIG. 5.2",
    titolo: "Banco prova freni a rulli",
    dati: "Efficienza e squilibrio asse per asse, stampati",
    nota: "Il foglio con le misure te lo diamo insieme alla fattura.",
  },
  {
    file: "mani",
    evidenza: { x: 47, y: 38, r: 8, testo: "Chiave combinata 13 mm" },
    alt: "Mani di un meccanico che stringono un bullone con una chiave",
    rif: "FIG. 5.3",
    titolo: "Coppia di serraggio",
    dati: "Chiave dinamometrica tarata ogni 12 mesi",
    nota: "Le ruote si stringono a mano, al valore del costruttore. Mai solo con l'avvitatore.",
  },
  {
    file: "attrezzi",
    evidenza: { x: 41, y: 43, r: 9, testo: "Profilo di ogni attrezzo" },
    alt: "Attrezzi appesi a una parete forata in officina",
    rif: "FIG. 5.4",
    titolo: "Parete attrezzi",
    dati: "Ogni chiave ha il suo profilo disegnato",
    nota: "Se manca un attrezzo si vede subito. Nessuna chiave resta nel vano motore.",
  },
];

export const FAQ = [
  {
    d: "Il prezzo del preventivo online è quello che pago?",
    r: "È una forchetta indicativa, calcolata sul listino e sul tipo di auto. Il prezzo definitivo te lo diamo per scritto dopo aver visto la macchina, prima di cominciare. Se durante il lavoro troviamo altro, ti chiamiamo o ti scriviamo: senza il tuo sì non lo facciamo.",
  },
  {
    d: "Fate il tagliando senza perdere la garanzia della casa?",
    r: "Sì. Seguiamo il piano di manutenzione del costruttore, usiamo ricambi originali o equivalenti di primo impianto e timbriamo il libretto. È la legge europea a garantirlo: non serve andare in concessionaria.",
  },
  {
    d: "Quanto tempo devo lasciare l'auto?",
    r: "Un tagliando o un cambio pastiglie si fanno in mezza giornata. Se la porti tra le 8 e le 9, di solito la ritiri nel pomeriggio. Quando serve più tempo te lo diciamo prima, e se ti serve un'auto la prenoti con il lavoro.",
  },
  {
    d: "Come funziona il deposito gomme?",
    r: "Costa 50 € a stagione. Le gomme vengono lavate, controllate (battistrada e data di produzione) e conservate su scaffale al coperto con la targa. Al cambio successivo le ritrovi pronte, con la misura del battistrada scritta sul foglio.",
  },
  {
    d: "Come pago?",
    r: "Al ritiro, con carta, bancomat o contanti. Per lavori sopra i 1.000 € si può pagare in tre rate senza interessi. Niente anticipi per prenotare.",
  },
];

export const SOSTITUTIVA = {
  titolo: "Auto sostitutiva",
  testo:
    "Abbiamo due utilitarie per chi lascia la macchina tutto il giorno. Costano 0 € con un lavoro da oltre 300 €, altrimenti 15 € al giorno, carburante a pari livello. Si prenotano insieme al lavoro: sono poche e vanno via in fretta.",
};

export const SEZIONI = [
  { id: "testata", tav: "01", nome: "Testata" },
  { id: "inizio", tav: "02", nome: "Inizio" },
  { id: "listino", tav: "03", nome: "Listino" },
  { id: "metodo", tav: "04", nome: "Come lavoriamo" },
  { id: "officina", tav: "05", nome: "L'officina" },
  { id: "info", tav: "06", nome: "Orari e dove" },
];

/** Le quattro stazioni da cui passa ogni auto, nell'ordine vero. */
export const STAZIONI = [
  {
    nome: "Accettazione",
    tempo: "10 min",
    chi: "Giulia",
    testo: "Segniamo con te chilometri, carburante e graffi, davanti all'auto. Ti lasciamo il foglio con il numero di pratica.",
  },
  {
    nome: "Diagnosi",
    tempo: "30–60 min",
    chi: "Luca",
    testo: "Sul ponte, con il tester e con le mani. Quello che troviamo lo fotografiamo e lo misuriamo.",
  },
  {
    nome: "Approvazione del preventivo",
    tempo: "quando decidi tu",
    chi: "Tu",
    testo: "Ti scriviamo voce per voce cosa serve e quanto costa. Approvi dal telefono, una voce alla volta. Senza il tuo sì non si tocca niente.",
  },
  {
    nome: "Consegna",
    tempo: "15 min",
    chi: "Giulia",
    testo: "Ti spieghiamo cosa abbiamo fatto e ti ridiamo i pezzi vecchi, se li vuoi. Paghi solo quello che hai approvato.",
  },
];
