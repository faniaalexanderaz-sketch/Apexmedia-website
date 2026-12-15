/* Tutti i contenuti di Ottica Diottria (attività inventata). Presi dal sito vecchio e sistemati. */

export const INFO = {
  nome: 'Ottica Diottria',
  via: 'Via Milano 41',
  cap: '15121 Alessandria',
  tel: '0131 000 000',
  telNota: 'numero dimostrativo',
  numero: 'N° 41',
  stagione: 'Inverno 2026',
  accesso: 'Parcheggio a pagamento in piazza, a 2 minuti a piedi. Negozio senza gradini.',
  optometrista: 'Optometrista abilitata in negozio',
  font: "Il testo di questo sito è in Atkinson Hyperlegible, un carattere disegnato per chi vede poco: ogni lettera è fatta per non confondersi con le altre.",
  disclaimer: 'Demo realizzata da Apex Media. Attività non reale.',
  disclaimer2: 'Nomi, indirizzo, prezzi e numeri sono inventati.'
};

/* Orari: martedì–sabato 9:00–12:30 e 15:30–19:30. Minuti dalla mezzanotte. */
export const DAYN = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
export const OPEN = d => d >= 2 && d <= 6;
export const FASCE = [[540, 750], [930, 1170]];
export const ORARIO = '9:00–12:30 · 15:30–19:30';

/* I capitoli della rivista. Ogni riga è anche una riga della tavola ottotipica (l'indice). */
export const CAPITOLI = [
  { id: 'copertina', titolo: 'Copertina', riga: 'DIOTTRIA', acuita: '1/10' },
  { id: 'collezioni', titolo: 'Collezioni', riga: 'COLLEZIONI', acuita: '2/10' },
  { id: 'esame', titolo: "L'esame della vista", riga: 'ESAME DELLA VISTA', acuita: '3/10' },
  { id: 'lenti', titolo: 'Lenti, spiegate semplici', riga: 'LENTI SPIEGATE SEMPLICI', acuita: '4/10' },
  { id: 'prova', titolo: 'Prova le montature', riga: 'PROVA LE MONTATURE', acuita: '5/10' },
  { id: 'gioco', titolo: 'Quanto vedi?', riga: 'QUANTO VEDI', acuita: '6/10' },
  { id: 'negozio', titolo: 'Negozio e laboratorio', riga: 'NEGOZIO E LABORATORIO', acuita: '7/10' },
  { id: 'prenota', titolo: 'Prenota', riga: 'PRENOTA UN APPUNTAMENTO', acuita: '8/10' },
  { id: 'colophon', titolo: 'Dove siamo e colophon', riga: 'DOVE SIAMO ORARI E COLOPHON', acuita: '10/10' }
];

export const EDITORIALE = {
  lede: 'Ottico e optometrista in centro ad Alessandria. Esame della vista, montature scelte una per una, lenti fatte nel nostro laboratorio.',
  testo: [
    'Questo numero si sfoglia di lato: scorri e le pagine girano. Al centro c\'è una lente di prova. Le foto le vedi a fuoco solo lì dentro, come quando ti sediamo davanti alla tavola. Il testo invece resta sempre nitido: è scritto per essere letto da tutti.'
  ],
  citazione: 'Vedi bene? Lo scopriamo in trenta minuti.'
};

export const COLLEZIONI = {
  intro: 'Settecento montature, nessuna presa a scatola chiusa. Le scegliamo andando dai produttori, soprattutto piccoli laboratori del Cadore.',
  nota: 'Prezzi indicativi della sola montatura.',
  linee: [
    { nome: 'Tutti i giorni', testo: 'Acetati leggeri e titanio, da portare dalle 7 alle 23 senza accorgertene.', prezzo: 89 },
    { nome: 'Sole', testo: 'Lenti polarizzate, anche graduate. Le provi con noi alla luce vera della vetrina.', prezzo: 119 },
    { nome: 'Ragazzi', testo: 'Montature flessibili che sopravvivono a zaini e palloni. Se si rompono entro un anno, le cambiamo.', prezzo: 69 },
    { nome: 'Cadore', testo: 'Pezzi numerati di due piccoli laboratori artigiani. Pochi esemplari per modello.', prezzo: 210 },
    { nome: 'Sport', testo: 'Avvolgenti, con lenti graduate per bici, corsa e sci.', prezzo: 99 }
  ]
};

export const ESAME = {
  durata: 30,
  lede: 'Trenta minuti, seduti comodi, con un\'optometrista che ti spiega cosa sta misurando mentre lo misura.',
  prezzo: 'Gratuito se poi scegli gli occhiali da noi. Altrimenti 30 €, e ti porti a casa la tua prescrizione scritta.',
  tappe: [
    { nome: 'Due chiacchiere', testo: 'Cosa fai tutto il giorno: schermo, guida, lettura. Cambia quale lente ti serve.', min: 5 },
    { nome: 'Lontano', testo: 'La tavola con le lettere, un occhio alla volta, poi insieme.', min: 10 },
    { nome: 'Vicino e schermo', testo: 'Lettura a 40 cm e a distanza di monitor, dove nascono quasi tutti i mal di testa.', min: 10 },
    { nome: 'Cosa ne facciamo', testo: 'Ti diciamo i numeri, cosa significano e se ti serve davvero un occhiale nuovo.', min: 5 }
  ],
  nota: "L'esame optometrico misura la vista: non sostituisce la visita dall'oculista, che ti consigliamo una volta l'anno dopo i 40 anni."
};

/* Schemi delle lenti: SVG 400×300, colori dalla palette (ocra, petrolio, inchiostro). */
export const LENTI = [
  { id: 'mono', tab: 'Monofocali', titolo: 'Una distanza, a fuoco', chi: 'Per chi ha bisogno di vedere bene da lontano oppure da vicino.',
    testo: 'Tutta la lente corregge allo stesso modo. Sono le più semplici e le più economiche.', prezzo: 'da 60 € la coppia',
    svg: `<ellipse cx="200" cy="150" rx="170" ry="120" fill="#0F4542" opacity=".22"/><ellipse cx="200" cy="150" rx="170" ry="120" fill="none" stroke="currentColor" stroke-width="3"/><text x="200" y="158" text-anchor="middle" font-size="22" fill="currentColor">tutto a fuoco</text>` },
  { id: 'prog', tab: 'Progressive', titolo: 'Lontano, schermo e libro in una lente', chi: 'Per chi dopo i 45 anni allontana il telefono per leggere.',
    testo: "In alto vedi lontano, al centro a distanza di computer, in basso il libro. Ai lati c'è una zona sfocata: per questo serve qualche giorno per abituarsi, e noi ti seguiamo.", prezzo: 'da 290 € la coppia',
    svg: `<defs><pattern id="tratteggio" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="currentColor" stroke-width="1.4" opacity=".4"/></pattern><clipPath id="clipProg"><ellipse cx="200" cy="150" rx="170" ry="120"/></clipPath></defs><g clip-path="url(#clipProg)"><rect width="400" height="300" fill="url(#tratteggio)"/><path d="M0 112Q200 40 400 112L400 0L0 0Z" fill="#0F4542" opacity=".55"/></g><path d="M48 112Q200 50 352 112Q290 130 230 150L222 200Q260 215 290 245Q200 290 110 245Q140 215 178 200L170 150Q110 130 48 112Z" fill="#D49B3A"/><ellipse cx="200" cy="150" rx="170" ry="120" fill="none" stroke="currentColor" stroke-width="3"/><text x="200" y="92" text-anchor="middle" font-size="20" fill="#F3EEE4">lontano</text><text x="200" y="182" text-anchor="middle" font-size="16" fill="#17140F">schermo</text><text x="200" y="252" text-anchor="middle" font-size="20" fill="#17140F">libro</text>` },
  { id: 'pc', tab: 'Da computer', titolo: 'Per chi passa la giornata al monitor', chi: 'Per chi lavora tra schermo e scrivania e ha mal di testa la sera.',
    testo: "Una lente pensata per le distanze dell'ufficio: da 50 cm a 1 metro e mezzo. Non è per guidare.", prezzo: 'da 180 € la coppia',
    svg: `<ellipse cx="200" cy="150" rx="170" ry="120" fill="#D49B3A"/><path d="M60 210Q200 260 340 210Q300 262 200 270Q100 262 60 210Z" fill="#0F4542" opacity=".75"/><ellipse cx="200" cy="150" rx="170" ry="120" fill="none" stroke="currentColor" stroke-width="3"/><text x="200" y="140" text-anchor="middle" font-size="22" fill="#17140F">monitor e scrivania</text><text x="200" y="250" text-anchor="middle" font-size="16" fill="#F3EEE4">tastiera e fogli</text>` },
  { id: 'lac', tab: 'A contatto', titolo: 'Niente montatura', chi: 'Per lo sport, le serate, o chi semplicemente non vuole occhiali.',
    testo: 'Giornaliere, da buttare la sera, o mensili da pulire ogni giorno. La prima volta te le facciamo mettere e togliere noi, con calma.', prezzo: 'giornaliere da 22 € al mese',
    svg: `<path d="M40 150Q200 20 360 150Q200 280 40 150Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="200" cy="150" r="70" fill="#0F4542" opacity=".6"/><circle cx="200" cy="150" r="30" fill="currentColor"/><path d="M118 112A95 95 0 0 1 282 112" fill="none" stroke="#D49B3A" stroke-width="8" stroke-linecap="round"/><text x="200" y="290" text-anchor="middle" font-size="18" fill="currentColor">la lente si appoggia sull'occhio</text>` }
];

/* Prova montature. Le foto delle montature sono ritagli frontali di circa 245 px di larghezza.
   cy: piccola correzione verticale (in % dell'altezza della montatura) per allineare le lenti alle pupille. */
export const MONTATURE = [
  { id: 'tartaruga', nome: 'Squadrata', colore: 'tartaruga', forma: 'squadrata', prezzo: 149, linea: 'Cadore', cy: 0 },
  { id: 'oro', nome: 'Tonda', colore: 'oro', forma: 'tonda', prezzo: 129, linea: 'Tutti i giorni', cy: 0 },
  { id: 'nero', nome: 'Rettangolare', colore: 'nero', forma: 'rettangolare', prezzo: 119, linea: 'Tutti i giorni', cy: 0 },
  { id: 'cristallo', nome: 'Pantos', colore: 'cristallo', forma: 'pantos', prezzo: 129, linea: 'Tutti i giorni', cy: 0 },
  { id: 'rosso', nome: 'Cat-eye', colore: 'rosso', forma: 'cat-eye', prezzo: 149, linea: 'Cadore', cy: 4 },
  { id: 'titanio', nome: 'Sottile', colore: 'titanio', forma: 'rettangolare', prezzo: 159, linea: 'Tutti i giorni', cy: 2 },
  { id: 'oliva', nome: 'Tonda spessa', colore: 'oliva', forma: 'tonda', prezzo: 139, linea: 'Cadore', cy: 0 },
  { id: 'miele', nome: 'Ponte a chiave', colore: 'miele', forma: 'pantos', prezzo: 139, linea: 'Cadore', cy: 0 }
];

export const VISI = {
  ovale: { label: 'Ovale', ideale: 138, buone: ['tonda', 'squadrata', 'cat-eye', 'pantos', 'rettangolare'], meno: [],
    perche: 'Il viso ovale regge quasi ogni forma: scegli pensando al carattere, non alle regole.' },
  tondo: { label: 'Tondo', ideale: 144, buone: ['squadrata', 'rettangolare', 'cat-eye'], meno: ['tonda'],
    perche: 'Con un viso tondo funzionano gli angoli: danno struttura e allungano.' },
  squadrato: { label: 'Squadrato', ideale: 140, buone: ['tonda', 'pantos', 'cat-eye'], meno: ['squadrata', 'rettangolare'],
    perche: 'Una mascella decisa si ammorbidisce con curve e forme tonde.' },
  cuore: { label: 'A cuore', ideale: 136, buone: ['pantos', 'tonda', 'rettangolare'], meno: ['cat-eye'],
    perche: 'Fronte larga e mento stretto: meglio montature che pesano poco in alto.' }
};
export const LARGHEZZA = { min: 128, max: 148, base: 138 };

/* Gioco "Quanto vedi?": lettere di Sloan, 10 righe sempre più piccole. */
export const GIOCO = {
  lettere: 'CDHKNORSVZ',
  misure: [150, 118, 94, 74, 58, 45, 35, 27, 20, 15],
  nota: 'È un gioco, non un esame della vista. Lo schermo, la luce e la distanza cambiano tutto.'
};

export const NEGOZIO = {
  lede: "Dietro la vetrina c'è il laboratorio: le lenti le montiamo qui, davanti a te se vuoi guardare.",
  fatti: [
    { k: '3 giorni', v: 'lavorativi per occhiali monofocali, 7 per le progressive' },
    { k: 'Riparazioni', v: 'di viti e naselli mentre aspetti, gratis per chi è già cliente' },
    { k: 'Garanzia', v: 'di adattamento sulle progressive: se non ti trovi, rifacciamo le lenti' },
    { k: 'Lenti a contatto', v: 'giornaliere e mensili, con prova e controllo' }
  ]
};

export const TIPI = [
  { id: 'esame', nome: 'Esame della vista', dur: 30, desc: '30 minuti. Gratuito se scegli gli occhiali da noi, altrimenti 30 €.', porta: 'Gli occhiali che porti adesso, anche se vecchi' },
  { id: 'prova', nome: 'Prova montature', dur: 30, desc: '30 minuti con un ottico che ti fa provare quello che ti sta bene. Gratuita.', porta: 'Gli occhiali che porti adesso, anche se vecchi' },
  { id: 'lac', nome: 'Lenti a contatto', dur: 30, desc: 'Prima prova o controllo delle lenti che porti già. Gratuito.', porta: 'Le lenti che usi e la loro confezione' }
];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = n => String(n).padStart(2, '0');
export const hm = m => `${Math.floor(m / 60)}:${pad(m % 60)}`;
