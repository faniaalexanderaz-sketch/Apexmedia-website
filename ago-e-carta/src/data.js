/* Ago & Carta: tutti i contenuti del sito (testi, prezzi, orari, artisti, posizioni sul muro). */
import { FLASH } from './flash.js';

export const R = '#C1272D', T = '#1E5C57', O = '#E0A526', K = '#141210', P = '#F1E7D3';

/* misura di riferimento (cm) per il prezzo sul foglio */
const BASE = { rondine: 8, pugnale: 12, pantera: 10, mamma: 9, ancora: 8, falena: 9, serpente: 12, luna: 7, mano: 10, nave: 14, teschio: 11, carpa: 13, rosa: 8, fulmine: 6, clessidra: 8, ciliegie: 5 };
export const r5 = n => Math.round(n / 5) * 5;
export const price = (cx, cm, zf = 1) => Math.max(80, r5(40 + 2 * cx * Math.pow(cm, 1.6) * zf));
export const hours = p => Math.max(1, Math.round((p / 110) * 2) / 2);
export const hoursTxt = h => h === 1 ? 'circa un\'ora' : h % 1 ? (h < 2 ? 'circa un\'ora e mezza' : `circa ${Math.floor(h)} ore e mezza`) : `circa ${h} ore`;
export const eur = n => n.toLocaleString('it-IT') + ' €';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

FLASH.forEach(f => { f.cm = BASE[f.id] || 8; f.price = price(f.cx, f.cm); });
export { FLASH };
export const byId = Object.fromEntries(FLASH.map(f => [f.id, f]));

export const ARTISTS = [
  { id: 'ruggine', n: 'Ruggine', who: 'Rocco, old school. Tatua da 14 anni.', style: 'old school', q: 'Linea spessa, colori pieni, niente fronzoli. Un tatuaggio deve leggersi anche dall\'altra parte della strada.', fl: 'rondine', img: 'artista-ruggine' },
  { id: 'filo', n: 'Filo', who: 'Ines, fine line. Tatua da 7 anni.', style: 'fine line', q: 'Lavoro con un ago solo e tanta pazienza. Il bello dei miei tatuaggi si vede da vicino.', fl: 'falena', img: 'artista-filo' },
  { id: 'pece', n: 'Pece', who: 'Dario, blackwork. Tatua da 10 anni.', style: 'blackwork', q: 'Nero pieno e pelle che respira. Disegni con contrasti netti, che tra vent\'anni si leggono ancora.', fl: 'clessidra', img: 'artista-pece' }
];

/* zone del corpo per la prenotazione, con il fattore che pesa sul prezzo */
export const ZONES = [
  { n: 'Avambraccio', f: 1 }, { n: 'Mano', f: 1.3 }, { n: 'Braccio', f: 1 }, { n: 'Tricipite', f: 1 }, { n: 'Petto', f: 1.15 },
  { n: 'Costole', f: 1.35 }, { n: 'Addome', f: 1.2 }, { n: 'Nuca', f: 1.15 }, { n: 'Scapola', f: 1 },
  { n: 'Schiena', f: 1 }, { n: 'Bassa schiena', f: 1.1 }, { n: 'Coscia', f: 1 }, { n: 'Polpaccio', f: 1 },
  { n: 'Stinco', f: 1.15 }, { n: 'Caviglia', f: 1.25 }
];

export const LAVORI = [
  { id: 'l-rondine', img: 'lavoro-rondine-avambraccio', t: 'Rondine, avambraccio', d: 'Old school di Ruggine. Foto scattata due anni dopo la seduta: il nero tiene, il petrolio si è appena ammorbidito.', fl: 'rondine', a: 'ruggine' },
  { id: 'l-falena', img: 'lavoro-falena-polpaccio', t: 'Falena, polpaccio', d: 'Fine line di Filo, un ago solo. Guarita in tre settimane, nessun ritocco.', fl: 'falena', a: 'filo' },
  { id: 'l-pantera', img: 'lavoro-pantera-schiena', t: 'Pantera, schiena', d: 'Blackwork di Pece tra le scapole. Nero pieno in due sedute da tre ore.', fl: 'pantera', a: 'pece' },
  { id: 'l-mani', img: 'mani-macchinetta', t: 'In seduta', d: 'Stencil viola sulla pelle, macchinetta coperta da pellicola nuova, inchiostri versati al momento.', a: null }
];

export const STEPS_HOW = [
  ['Consulenza', 'Venti minuti in studio o in videochiamata. Guardiamo zona, misura e stile, e ti diciamo un prezzo chiaro.'],
  ['Disegno', 'Se è un\'idea tua, la disegniamo e te la mandiamo prima della seduta. Due correzioni sono incluse.'],
  ['Seduta', 'Stencil sulla pelle, ultimo sguardo allo specchio, poi si parte. Pause quando servono.'],
  ['Guarigione', 'Due settimane di cura e un controllo gratuito. Il ritocco entro tre mesi non si paga.']
];

export const CURA = [
  ['Togli la pellicola dopo 3 ore.', 'Lava con acqua tiepida e sapone neutro, senza strofinare. Asciuga tamponando con carta da cucina.'],
  ['Crema due o tre volte al giorno.', 'Uno strato sottile, quanto basta a farla sparire. Se luccica, è troppa.'],
  ['Niente sole, mare, piscina e sauna.', 'Per quindici giorni. Dopo, protezione 50 ogni volta che esci.'],
  ['Lascia stare le crosticine.', 'Prude, lo sappiamo. Se le togli, si porta via anche il colore.'],
  ['Scrivici se qualcosa non ti convince.', 'Rossore che aumenta dopo il terzo giorno, calore, gonfiore: mandaci una foto e ti rispondiamo in giornata.']
];

export const IGIENE = [
  'Aghi, cartucce, guanti e coprimacchina monouso, aperti davanti a te.',
  'Strumenti riutilizzabili sterilizzati in autoclave, con registro dei cicli.',
  'Inchiostri con scheda di sicurezza conforme alle norme europee.',
  'Postazioni separate, piano di lavoro disinfettato tra un cliente e l\'altro.'
];

export const FAQ = [
  ['Fa male?', 'Un po\', dipende dalla zona. Avambraccio e coscia si sopportano bene, costole e caviglia meno. Facciamo pause quando vuoi.'],
  ['A che età si può fare?', 'Tatuiamo solo maggiorenni, con un documento d\'identità valido. Niente eccezioni, nemmeno con il consenso dei genitori.'],
  ['Perché la caparra?', '50 € bloccano la data e il lavoro sul disegno. Vengono scalati dal prezzo finale. Se sposti con almeno 48 ore di preavviso, la caparra resta valida.'],
  ['Il ritocco si paga?', 'No, se lo fai entro tre mesi e hai seguito la cura. Dopo, lo valutiamo insieme.'],
  ['Posso portare un disegno trovato online?', 'Come riferimento sì. Non copiamo il lavoro di altri tatuatori: lo ridisegniamo in modo che sia solo tuo.']
];

export const INFO = {
  via: 'Vicolo del Torchio 7',
  citta: '15121 Alessandria, a due passi da piazza della Libertà. Citofono "Ago & Carta", primo piano.',
  orari: [['Martedì – sabato', '11:00 – 20:00'], ['Domenica e lunedì', 'Chiuso']],
  tel: '0131 000 000',
  nota: 'Si entra solo su appuntamento. Indirizzo e numero sono dimostrativi.'
};

/* Il muro: dimensioni e posizione di ogni cosa appesa (coordinate in px del muro). */
/* Il muro. `start` è il centro della prima schermata sul computer; `phone` è il riquadro che il telefono
   inquadra all'apertura (nome, cosa si fa, mano, cartello Prenota). */
export const WALL = { w: 3600, h: 2500, start: { x: 1665, y: 1100 }, phone: { x: 1426, y: 478, w: 668, h: 1410 } };
