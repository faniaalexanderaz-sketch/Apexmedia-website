// Filo · sartoria su misura. TUTTI i contenuti del sito stanno qui.
// Attività non reale: demo per il portfolio di Apex Media.

export const BOTTEGA = {
  nome: 'Filo',
  sottotitolo: 'sartoria su misura',
  indirizzo: 'Via Trotti 27',
  citta: '15121 Alessandria',
  telefono: '0131 000 000',
  email: 'ciao@filo-sartoria.demo',
  sarti: 'Elena e Tommaso',
  orari: [
    ['Lunedì', 'chiuso'],
    ['Martedì – Venerdì', '9:30 – 13:00 · 15:00 – 19:30'],
    ['Sabato', '9:30 – 13:00'],
    ['Domenica', 'chiuso'],
  ],
};

// Le sezioni sono i centimetri del metro.
export const TAPPE = [
  { cm: 0, id: 'sartoria', nome: 'La sartoria' },
  { cm: 40, id: 'tessuti', nome: 'I tessuti' },
  { cm: 80, id: 'metodo', nome: 'Come lavoriamo' },
  { cm: 120, id: 'crea', nome: 'Crea la tua camicia' },
  { cm: 150, id: 'appuntamento', nome: 'Appuntamento' },
];
export const FINE_METRO = 190; // dove finisce il nastro

export const PREZZO_BASE = 12000; // centesimi
export const SETTIMANE_CONSEGNA = 3;
export const SPEDIZIONE = 800;

// 12 campioni. extra in centesimi sul prezzo base.
export const TESSUTI = [
  { id: 'oxford-bianco', nome: 'Oxford bianco', fam: 'Oxford', peso: '130 g/m²', extra: 0, nota: 'Trama a cesto, corpo pieno. La camicia di tutti i giorni.', scala: 1 },
  { id: 'oxford-azzurro', nome: 'Oxford azzurro', fam: 'Oxford', peso: '130 g/m²', extra: 0, nota: 'Filo bianco e filo azzurro intrecciati: il colore vibra.', scala: 1 },
  { id: 'oxford-rosa', nome: 'Oxford rosa', fam: 'Oxford', peso: '130 g/m²', extra: 0, nota: 'Un rosa spento che sta bene sotto il blu e il grigio.', scala: 1 },
  { id: 'popeline-bianco', nome: 'Popeline bianco', fam: 'Popeline', peso: '100 g/m²', extra: 1000, nota: 'Cotone a fibra lunga, liscio e lucido. Per la giacca e la cravatta.', scala: 1 },
  { id: 'popeline-righe', nome: 'Popeline a righe', fam: 'Popeline', peso: '100 g/m²', extra: 1000, nota: 'Riga bengala blu notte da 3 mm, cucita in drittofilo.', scala: 0.6 },
  { id: 'popeline-quadretti', nome: 'Popeline quadretti', fam: 'Popeline', peso: '100 g/m²', extra: 1000, nota: 'Micro quadretto azzurro da 2 mm. Da lontano sembra tinta unita.', scala: 0.6 },
  { id: 'lino-naturale', nome: 'Lino naturale', fam: 'Lino', peso: '150 g/m²', extra: 2000, nota: 'Fili irregolari, si stropiccia con eleganza. Da maggio a settembre.', scala: 1 },
  { id: 'lino-sabbia', nome: 'Lino sabbia', fam: 'Lino', peso: '150 g/m²', extra: 2000, nota: 'Il colore della spiaggia d\'ottobre. Fresco e asciutto.', scala: 1 },
  { id: 'lino-salvia', nome: 'Lino salvia', fam: 'Lino', peso: '150 g/m²', extra: 2000, nota: 'Verde spento, tinto in filo. Con il beige e il blu.', scala: 1 },
  { id: 'flanella-grigio', nome: 'Flanella grigia', fam: 'Flanella', peso: '170 g/m²', extra: 1500, nota: 'Cotone spazzolato, morbido come un maglione leggero.', scala: 1 },
  { id: 'flanella-tartan', nome: 'Flanella tartan', fam: 'Flanella', peso: '170 g/m²', extra: 1500, nota: 'Blu, verde bosco e un filo ruggine. Allineiamo i quadri sulle cuciture.', scala: 1.6 },
  { id: 'flanella-cammello', nome: 'Flanella cammello', fam: 'Flanella', peso: '170 g/m²', extra: 1500, nota: 'Quadro grande cammello e panna, per il sabato.', scala: 2.2 },
];

export const COLLI = [
  { id: 'italiano', nome: 'Italiano', nota: 'Punte dritte, apertura media. Va con tutto.', extra: 0 },
  { id: 'francese', nome: 'Francese', nota: 'Punte larghe, quasi orizzontali. Per il nodo della cravatta.', extra: 0 },
  { id: 'buttondown', nome: 'Button-down', nota: 'Punte abbottonate alla camicia. Sportivo, anche senza giacca.', extra: 0 },
  { id: 'coreano', nome: 'Coreano', nota: 'Solo il listino, niente punte. Pulito, estivo.', extra: 0 },
];

export const POLSI = [
  { id: 'semplice', nome: 'Semplice', nota: 'Un bottone, angoli smussati.', extra: 0 },
  { id: 'gemelli', nome: 'Per gemelli', nota: 'Polsino doppio ripiegato. Gemelli in acciaio inclusi.', extra: 1000 },
];

export const EXTRA_TASCHINO = 0;
export const EXTRA_INIZIALI = 800;
export const COLORI_RICAMO = [
  { id: 'rosso', nome: 'Rosso', hex: '#B3261E' },
  { id: 'blu', nome: 'Blu notte', hex: '#1B2433' },
  { id: 'fumo', nome: 'Grigio fumo', hex: '#8E8A82' },
];

// Le 6 misure da prendere da soli. min/max in cm per il controllo.
export const MISURE = [
  { id: 'collo', nome: 'Collo', min: 34, max: 50, tipico: 40, come: 'Passa il metro alla base del collo, dove si chiude il bottone. Infila un dito sotto il metro: è l\'agio giusto.' },
  { id: 'torace', nome: 'Torace', min: 80, max: 140, tipico: 100, come: 'Sotto le ascelle, nel punto più largo del petto. Metro orizzontale, braccia lungo i fianchi, respiro normale.' },
  { id: 'vita', nome: 'Vita', min: 66, max: 140, tipico: 90, come: 'All\'altezza dell\'ombelico. Non trattenere la pancia: la camicia deve starti bene anche dopo pranzo.' },
  { id: 'spalle', nome: 'Spalle', min: 38, max: 56, tipico: 46, come: 'Fatti aiutare: da una punta della spalla all\'altra, passando dietro, sopra la nuca.' },
  { id: 'manica', nome: 'Manica', min: 54, max: 72, tipico: 64, come: 'Dalla punta della spalla al polso, con il braccio un po\' piegato. Fermati all\'osso del polso.' },
  { id: 'lunghezza', nome: 'Lunghezza', min: 68, max: 90, tipico: 78, come: 'Dietro, dalla base del collo fin dove vuoi che arrivi la camicia. Da portare dentro: aggiungi 4 cm.' },
];

export const METODO = [
  { n: '01', t: 'Scegli', d: 'Tessuto, collo, polsi e iniziali. Qui sul sito o al banco, toccando i campioni.' },
  { n: '02', t: 'Misure', d: 'Sei misure da prendere da solo con la nostra guida, oppure venti minuti in sartoria. Gratis.' },
  { n: '03', t: 'Taglio', d: 'Elena disegna il tuo cartamodello col gesso e taglia a mano. Ogni camicia ha il suo.' },
  { n: '04', t: 'Prova e consegna', d: 'In tre settimane è pronta. Se qualcosa non cade bene, la ritocchiamo noi, senza costi.' },
];

export const GARANZIE = [
  'Ritocchi gratuiti entro 30 giorni',
  'Il cartamodello resta in archivio: la prossima la ordini con un clic',
  'Prezzi finali, IVA inclusa',
];

export const SERVIZI_APPUNTAMENTO = [
  { id: 'misure', nome: 'Presa delle misure', durata: 20, nota: 'Per la camicia. Gratuita.' },
  { id: 'prova', nome: 'Prova della camicia', durata: 30, nota: 'Se hai già ordinato.' },
  { id: 'giacca', nome: 'Consulenza giacca', durata: 45, nota: 'Giacche su misura da 590 €, solo in sartoria.' },
];
export const FASCE = ['9:30', '10:15', '11:00', '11:45', '15:00', '15:45', '16:30', '17:15', '18:00', '18:45'];

export const DOMANDE = [
  ['E se le misure le sbaglio?', 'Controlliamo ogni misura prima di tagliare. Se un numero non torna ti chiamiamo. E alla consegna, i ritocchi sono gratis.'],
  ['Quanto ci vuole?', 'Tre settimane dall\'ordine (o dalla presa delle misure). Ti scriviamo quando è pronta.'],
  ['Posso vedere i tessuti dal vero?', 'Sì: al banco ci sono tutti i campioni. Prenota venti minuti e li tocchi uno per uno.'],
  ['Fate anche giacche?', 'Sì, solo in sartoria: servono due prove. Consulenza su appuntamento, giacche da 590 €.'],
];
