// Forno Alba: TUTTI i contenuti del sito. Attività non reale (demo Apex Media).
// Importi in centesimi.

export const FORNO = {
  nome: 'Forno Alba',
  tipo: 'panificio a legna',
  via: 'Via Trotti 34',
  citta: '15121 Alessandria',
  mappa: 'https://www.openstreetmap.org/search?query=Via%20Trotti%2034%2C%20Alessandria',
  whatsapp: 'https://wa.me/?text=' + encodeURIComponent('Ciao Forno Alba, vorrei un\'informazione sul preordine del pane.'),
  scadenza: 20, // gli ordini per domani si chiudono alle 20:00
};

// Orari della bottega (0 = domenica). null = chiuso.
export const ORARI = {
  0: [7, 12.5],
  1: null,
  2: [7, 19.5],
  3: [7, 19.5],
  4: [7, 19.5],
  5: [7, 19.5],
  6: [7, 19.5],
};
export const GIORNI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];

// Le sei ore della giornata. `h` in ore decimali. La pagina finisce alle 20:00.
export const ORE = [
  { id: 'h03', h: 3, etichetta: 'Si accende il forno', foto: 'lab-03', notte: true },
  { id: 'h0430', h: 4.5, etichetta: 'Si sforna il pane', foto: 'lab-0430', notte: true },
  { id: 'h07', h: 7, etichetta: 'Apre la bottega', foto: 'lab-07' },
  { id: 'h11', h: 11, etichetta: 'Focaccia', foto: 'lab-11' },
  { id: 'h16', h: 16, etichetta: 'Merenda', foto: 'lab-16' },
  { id: 'h1930', h: 19.5, etichetta: 'Si chiude', foto: 'lab-1930', notte: true },
];
export const FINE_GIORNATA = 20;

// "Adesso in forno": cosa succede davvero a quell'ora.
export const ADESSO = [
  { da: 0, a: 3, testo: 'il lievito madre riposa. Il forno si accende alle 3' },
  { da: 3, a: 4.5, testo: 'si scalda il forno a legna e si formano le pagnotte' },
  { da: 4.5, a: 7, testo: 'esce il pane del giorno, ancora crepitante' },
  { da: 7, a: 11, testo: 'pane caldo e brioche in bottega' },
  { da: 11, a: 16, testo: 'la focaccia al metro, appena tagliata' },
  { da: 16, a: 19.5, testo: 'crostate e brioche per la merenda' },
  { da: 19.5, a: 20, testo: 'si chiude e si rinfresca il lievito per domani' },
  { da: 20, a: 24, testo: 'il lievito madre riposa. Il forno si accende alle 3' },
];

// Prodotti. `foto` = ritaglio in /assets/img/p-*.webp. `scala` = grandezza nel cestino.
export const PRODOTTI = [
  { id: 'pagnotta', nome: 'Pagnotta di grano antico', peso: '1 kg', prezzo: 600, foto: 'pagnotta', taglio: true, scala: 1.15,
    nota: 'Lievito madre, 48 ore di lievitazione, crosta scura. Dura una settimana.' },
  { id: 'filone', nome: 'Filone', peso: '500 g', prezzo: 350, foto: 'filone', taglio: true, scala: 1.25,
    nota: 'Mollica leggera, un solo taglio. Il pane di tutti i giorni.' },
  { id: 'focaccia', nome: 'Focaccia al metro', peso: '1 metro', prezzo: 1600, foto: 'focaccia', scala: 1.2,
    nota: 'Alta due dita, olio extravergine e sale grosso. Arriva in un unico pezzo.' },
  { id: 'focaccia-mezzo', nome: 'Focaccia, mezzo metro', peso: '50 cm', prezzo: 850, foto: 'focaccia', scala: 0.85,
    nota: 'La stessa, per quattro persone.' },
  { id: 'grissini', nome: 'Grissini stirati a mano', peso: 'mazzo da 250 g', prezzo: 320, foto: 'grissini', scala: 1.15,
    nota: 'Tirati uno a uno, farina di grano tenero e olio.' },
  { id: 'crostata', nome: 'Crostata di albicocche', peso: 'per 6', prezzo: 1400, foto: 'crostata', scala: 0.95,
    nota: 'Frolla al burro e confettura di albicocche fatta da noi.' },
  { id: 'brioche', nome: 'Brioche col tuppo', peso: 'cad.', prezzo: 140, foto: 'brioche', scala: 0.6,
    nota: 'Lievito madre e burro, glassa leggera.' },
  { id: 'panettone', nome: 'Panettone', peso: '1 kg', prezzo: 3200, foto: 'panettone', scala: 0.95, stagione: 'natale',
    nota: 'Tre giorni di lavorazione. Solo su ordinazione, si ritira il sabato.' },
  { id: 'colomba', nome: 'Colomba', peso: '1 kg', prezzo: 2800, foto: 'colomba', scala: 1.0, stagione: 'pasqua',
    nota: 'Glassa alle mandorle e granella. Solo su ordinazione, si ritira il sabato.' },
];

// Focaccia del giorno (indice = giorno della settimana).
export const FOCACCE = [
  'classica, con olio e sale grosso',
  null,
  'cipolle di Tropea stufate',
  'olive taggiasche',
  'patate e rosmarino',
  'pomodorini e origano',
  'classica e cipolle, tutte e due',
];

export const FAQ = [
  { q: 'Fino a quando posso ordinare per domani?', a: 'Fino alle 20 del giorno prima: alle 3 accendiamo il forno e impastiamo solo quello che serve.' },
  { q: 'Devo pagare adesso?', a: 'No. Paghi al ritiro, in bottega, come preferisci. Il codice serve solo per trovare subito il tuo sacchetto.' },
  { q: 'E se non riesco a passare?', a: 'Avvisaci entro le 20 del giorno prima e annulliamo. Il pane avanzato a fine giornata va al banco alimentare.' },
  { q: 'Panettone e colomba si possono ritirare in settimana?', a: 'Solo il sabato: li sforniamo il venerdì notte, in quantità limitata, e lasciarli riposare un giorno li rende migliori.' },
  { q: 'Fate pane senza glutine?', a: 'No: in un laboratorio pieno di farina non possiamo garantirlo, e preferiamo dirlo chiaramente.' },
];

// Testi delle sei scene. Nei titoli ogni riga è un elemento; *parola* = corsivo.
export const TESTI = {
  h03: {
    titolo: ['Il pane di domani', 'nasce *stanotte.*'],
    testo: 'Forno Alba è un panificio a legna in Via Trotti, ad Alessandria. Alle 3 si accende il forno, alle 7 apre la bottega. Pane con lievito madre, focaccia al metro, dolci del sabato.',
    fatti: [
      ['48 ore', 'di lievitazione con il lievito madre, rinfrescato ogni sera'],
      ['Macinate a pietra', 'le farine di grano antico, da un mulino del Monferrato'],
      ['A legna', 'il forno: la crosta scura si fa così, non c\'è scorciatoia'],
    ],
  },
  h0430: {
    titolo: ['Si *sforna.*'],
    testo: 'Alle quattro e mezza esce la prima infornata. Questo è il pane che trovi in bottega, e che puoi farti mettere da parte per domani.',
  },
  h07: {
    titolo: ['Apre la', '*bottega.*'],
    testo: 'Il pane caldo sta sugli scaffali dalle 7. Se l\'hai preordinato, non fai la fila: dici il codice e il sacchetto è già pronto.',
    passi: [
      ['Scegli giorno e ora', 'da domani, quando passi tu'],
      ['Riempi il cestino', 'pane, focaccia, dolci; tagliato se vuoi'],
      ['Ritira col codice', 'paghi in bottega, niente fila'],
    ],
  },
  h11: {
    titolo: ['La focaccia', '*al metro.*'],
    testo: 'Esce alle 11 e alle 17, in teglie lunghe un metro. Si taglia davanti a te, a quadrotti o in un pezzo solo per la festa.',
  },
  h16: {
    titolo: ['L\'ora della', '*merenda.*'],
    testo: 'Crostate di frolla al burro e brioche col tuppo. E il sabato, nel periodo giusto, panettoni e colombe che si fanno solo su ordinazione.',
  },
  h1930: {
    titolo: ['Si *chiude.*', 'Il lievito', 'si rinfresca.'],
    testo: 'Gli ordini per domani si chiudono alle 20: alle 3 impastiamo solo quello che serve, così non si butta niente.',
  },
};
