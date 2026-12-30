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

// Le ore della pagina, in ordine di scroll: si parte dall'alba (7:00) e si arriva all'alba dopo.
// `h` è continua: 27 = le 3 della notte seguente, 31 = le 7 del mattino dopo.
export const ORE = [
  { id: 'h07', h: 7, etichetta: 'Apre la bottega' },
  { id: 'pane', h: 8, etichetta: 'Il pane' },
  { id: 'h11', h: 11, etichetta: 'Focaccia al metro' },
  { id: 'h16', h: 16, etichetta: 'Merenda e dolci' },
  { id: 'h20', h: 20, etichetta: 'Si chiudono gli ordini' },
  { id: 'h03', h: 27, etichetta: 'Si accende il forno' },
  { id: 'bottega', h: 31, etichetta: 'Dove e orari' },
];

// "Adesso in forno": cosa succede davvero a quell'ora.
export const ADESSO = [
  { da: 0, a: 3, testo: 'niente ancora, il lievito madre riposa fino alle 3' },
  { da: 3, a: 4.5, testo: 'la legna che scalda la pietra, mentre si formano le pagnotte' },
  { da: 4.5, a: 7, testo: 'il pane del giorno, ancora crepitante' },
  { da: 7, a: 11, testo: 'le brioche. Il pane è già sugli scaffali' },
  { da: 11, a: 16, testo: 'la focaccia al metro' },
  { da: 16, a: 19.5, testo: 'le crostate per la merenda e la seconda focaccia' },
  { da: 19.5, a: 24, testo: 'niente, si rinfresca il lievito per domani' },
];

// Prodotti. `foto` = ritaglio in /assets/img/p-*.webp. `scala` = grandezza nel cestino.
export const PRODOTTI = [
  { id: 'pagnotta', nome: 'Pagnotta di grano antico', peso: '1 kg', prezzo: 600, foto: 'pagnotta', taglio: true, scala: 1.15,
    nota: 'Lievito madre, 48 ore di lievitazione, crosta scura. Dura una settimana.' },
  { id: 'filone', nome: 'Filone', peso: '500 g', prezzo: 350, foto: 'filone', taglio: true, scala: 1.25,
    nota: 'Mollica leggera, crosta sottile. Il pane di tutti i giorni.' },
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

// Testi della pagina, nell'ordine in cui si leggono.
export const TESTI = {
  h07: {
    titolo: ['Pane cotto a legna,', 'messo da parte per te.'],
    testo: 'Forno Alba, panificio in Via Trotti 34 ad Alessandria. Ordini entro le 20, ritiri dalle 7 senza fare la fila.',
  },
  pane: {
    titolo: 'Il pane',
    testo: 'Tre pani, sempre gli stessi. Escono alle 4:30 e alle 7 sono sugli scaffali.',
  },
  crosta: {
    titolo: 'La crosta scura non è bruciata.',
    fatti: [
      ['48 ore', 'di lievitazione con il lievito madre, rinfrescato ogni sera'],
      ['Grano antico', 'macinato a pietra in un mulino del Monferrato'],
      ['Solo legna', 'il forno si accende alle 3 e il pane cuoce senza stampo'],
    ],
  },
  h11: {
    titolo: 'La focaccia si vende al metro.',
    testo: 'Esce alle 11 e alle 17. Si taglia davanti a te, a quadrotti o in un pezzo solo per la festa.',
  },
  h16: {
    titolo: 'Alle quattro, la merenda.',
    testo: 'Frolla al burro e brioche col tuppo, tutti i giorni finché ce n\'è.',
    sabato: 'I dolci del sabato',
    sabatoTesto: 'Si fanno solo su ordinazione e si ritirano il sabato.',
  },
  h20: {
    titolo: 'Gli ordini chiudono alle 20.',
    testo: 'Di notte impastiamo solo quello che è stato chiesto, più il pane della bottega. Così non si butta niente.',
    passi: [
      ['Scegli giorno e ora', 'ritiri da martedì a domenica, ogni mezz\'ora'],
      ['Riempi il cestino', 'pane, focaccia e dolci; tagliato a fette se vuoi'],
      ['Ritira col codice', 'paghi in bottega, il sacchetto è già pronto'],
    ],
  },
  h03: {
    titolo: 'Intanto, mentre dormi.',
    tempi: [
      { ora: '3:00', titolo: 'Si accende il forno', testo: 'Legna di faggio, e un\'ora e mezza perché la pietra sia calda.', foto: 'lab-03', alt: 'Il laboratorio di notte: il fornaio davanti al forno a legna acceso' },
      { ora: '4:30', titolo: 'Esce il primo pane', testo: 'Prima le pagnotte, poi i filoni. I grissini per ultimi, quando il forno scende.', foto: 'lab-0430', alt: 'Lo stesso laboratorio alle quattro e mezza, con la prima infornata sul banco' },
      { ora: '7:00', titolo: 'Il tuo è sullo scaffale', testo: 'Nel sacchetto col tuo nome, ancora tiepido.', foto: 'lab-07', alt: 'Lo stesso laboratorio all\'alba, con le ceste piene di pane' },
    ],
  },
  bottega: { titolo: 'Via Trotti 34' },
};
