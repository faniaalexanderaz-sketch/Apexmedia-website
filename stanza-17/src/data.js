/* Stanza 17 · TUTTI i contenuti del sito (testi, prezzi, orari, enigmi). Attività inventata. */

export const INFO = {
  nome: 'Stanza 17',
  tipo: 'Escape room',
  indirizzo: 'Via dei Mercanti 17, Alessandria',
  via: 'Via dei Mercanti 17',
  citta: 'Alessandria',
  telefono: '0131 000 017',
  telefonoNota: 'numero dimostrativo',
  durata: 60,
  apex: 'https://infoapex.eu',
  disclaimer: 'Demo realizzata da Apex Media. Attività non reale.',
  disclaimerLungo: 'Nomi, prezzi, statistiche e indirizzo sono inventati.'
};

/* Le stanze: difficoltà su 5, tasso di uscita dal sito originale (statistiche di una attività inventata). */
export const STANZE = [
  {
    id: 'caveau', nome: 'Il Caveau', breve: 'Il più difficile', etichetta: 'Fascicolo A',
    sotto: 'Banca Popolare del Tanaro, notte del 31 dicembre',
    storia: [
      'Il direttore se n\'è andato con la combinazione.',
      { pre: 'Nel caveau ci sono le cassette di sicurezza di mezza città e ', cifra: '7', romano: 'I', post: ' serrature che non si aprono con la forza.' },
      'Alle 00:00 scatta l\'allarme.'
    ],
    difficolta: 5, uscita: 31, eta: 'dagli 8 anni con un adulto'
  },
  {
    id: 'sala', nome: 'La Sala Prove', breve: 'Media, musicale', etichetta: 'Fascicolo B',
    sotto: 'Un gruppo sparito alla vigilia del primo concerto',
    storia: [
      'Strumenti ancora accordati, una scaletta a metà e un pianoforte con tre tasti stonati.',
      'Non serve saper suonare: serve saper ascoltare.',
      'Tutti gli enigmi hanno una soluzione anche senza orecchio musicale.'
    ],
    difficolta: 3, uscita: 58, eta: 'dagli 8 anni con un adulto'
  },
  {
    id: 'dottore', nome: 'Il Gabinetto del Dottor B.', breve: 'Dai 14 anni', etichetta: 'Fascicolo C',
    sotto: 'Studio medico chiuso dal 1931. Qualcuno ci torna ogni notte.',
    storia: [
      'Paura sì, sangue no.',
      'Il dottore ha lasciato le sue cartelle in disordine e l\'ultimo paziente, quello del letto uno, non è mai stato dimesso.',
      'Luci basse, rumori veri, nessun attore che vi tocca.'
    ],
    difficolta: 4, uscita: 44, eta: 'dai 14 anni'
  }
];

/* Prezzo a persona per numero di giocatori. Si paga sul posto. */
export const PREZZO = { 2: 25, 3: 23, 4: 21, 5: 19, 6: 18 };
export const MIN_G = 2, MAX_G = 6;

/* Come funziona: 4 tappe, una per quarto d'ora sul quadrante. */
export const TAPPE = [
  { n: 1, t: 'Arrivate', d: 'Dieci minuti prima dell\'orario. Lasciate telefoni e giacche nell\'armadietto: dentro non servono.' },
  { n: 2, t: 'Il briefing', d: 'Il game master vi racconta la storia e le poche regole. Poi chiude la porta.' },
  { n: 3, t: 'Sessanta minuti', d: { pre: 'Cercate, collegate, discutete. Se vi bloccate, chiedete un indizio alla radio: ne avete ', cifra: '3', romano: 'II', post: '.' } },
  { n: 4, t: 'Fuori, o quasi', d: 'Foto di gruppo con il tempo finale. Se non ce l\'avete fatta, vi raccontiamo come si usciva.' }
];

/* Orari: 0 = domenica. null = chiuso. Minuti dalla mezzanotte. */
export const ORARI = {
  0: [600, 1440], 1: null, 2: [960, 1440], 3: [960, 1440], 4: [960, 1440], 5: [960, 1440], 6: [600, 1440]
};
export const ORARI_TESTO = [
  ['Lunedì', 'Chiuso'],
  ['Martedì – Venerdì', '16:00 – 24:00'],
  ['Sabato – Domenica', '10:00 – 24:00']
];
/* Turni da 60 minuti ogni 90 minuti, dall'apertura finché l'ultimo finisce entro mezzanotte. */
export const PASSO_TURNI = 90;

export const REGOLE = [
  { t: 'Niente forza.', d: 'Se un oggetto non si apre con le mani, non si apre con un calcio. Tutto si risolve con la testa.', cifra: '1', romano: 'III' },
  { t: 'Porta rossa, adesivo con la X.', d: 'Quello che c\'è dietro non fa parte del gioco. Non toccatelo.' },
  { t: 'Si esce sempre.', d: 'Le stanze sono sempre apribili dall\'interno in caso di necessità. Basta premere il pulsante verde accanto alla porta.' },
  { t: 'Si gioca sobri.', d: 'Chi arriva alticcio resta a guardare dal monitor con noi, e paga lo stesso.' },
  { t: 'Quindici minuti di ritardo, al massimo.', d: 'Dopo, il vostro tempo si accorcia di quanto siete in ritardo.' }
];
export const REGOLE_INTRO = 'Poche, ma valgono per tutti. Le abbiamo scritte dopo aver visto cose che non vi raccontiamo.';

export const FAQ = [
  ['Fa paura?', 'Il Caveau e la Sala Prove no. Il Gabinetto del Dottor B. ha luci basse e qualche rumore improvviso, ma nessuno vi insegue e nessuno vi tocca. Dai 14 anni.'],
  ['E se qualcuno soffre di claustrofobia?', 'Le stanze sono ampie, la porta non è mai chiusa a chiave e si apre con il pulsante verde. Ditecelo prima: lasciamo la porta socchiusa senza cambiare il gioco.'],
  ['Serve essere bravi con gli enigmi?', 'No. Servono occhi diversi: chi nota i dettagli, chi fa i conti, chi tiene il tempo. I gruppi misti escono più spesso.'],
  ['Posso venire con dei bambini?', 'Dagli 8 anni nel Caveau e nella Sala Prove, sempre con almeno un adulto in squadra. Il Gabinetto del Dottor B. dai 14.'],
  ['Come si paga?', 'Sul posto, in contanti o con carta, prima di entrare. La prenotazione online non chiede pagamenti.'],
  ['Posso spostare la prenotazione?', 'Fino a 24 ore prima, scrivendoci. Dopo, se non venite, il turno resta perso per tutti.']
];

export const GRUPPI = {
  intro: 'Da 7 a 18 persone giocano nelle tre stanze in contemporanea, con una sfida a tempo tra le squadre. Alla fine, la classifica appesa in bacheca.',
  voci: [
    ['Compleanno', 'Dai 12 anni, con sala per la torta per un\'ora dopo il gioco.'],
    ['Aziende', 'Debriefing di 20 minuti su come avete lavorato insieme, con un game master che vi ha osservato.'],
    ['Addio al celibato', 'Sì, ma vale la regola numero quattro.']
  ],
  cta: 'Per un preventivo di gruppo chiamate lo 0131 000 017 (numero dimostrativo).'
};

export const DOVE = {
  testo: { pre: 'A ', cifra: '9', romano: 'IV', post: ' minuti a piedi dalla stazione, citofono "Stanza 17".' },
  accesso: 'Si scende una rampa di scale: se vi serve un accesso senza gradini, avvisateci e vi apriamo l\'ingresso sul cortile.'
};

/* ---------- Le tre prove della porta ---------- */
/* Lucchetto: 4 cifre cerchiate nei primi piani, il numero romano dice la posizione. */
export const CODICE = '7319';
/* Messaggio cifrato con la ruota di Cesare: spostamento 17, scritto sulla targhetta della porta. */
export const CHIAVE_CIFRARIO = 17;
export const CIFRATO = 'CR TYZRMV UFIDV JLCCF JTRWWRCV UVZ CZSIZ'; // LA CHIAVE DORME SULLO SCAFFALE DEI LIBRI
/* La chiave nascosta nella stanza, in coordinate della foto panoramica (0..1). */
export const CHIAVE_POS = { x: 0.062, y: 0.384 };

export const PROVE = [
  { id: 'lucchetto', t: 'Il lucchetto a quattro cifre', dove: 'Sullo schedario. Le cifre sono cerchiate negli altri oggetti, il numero romano dice la posizione.' },
  { id: 'cifrario', t: 'Il messaggio cifrato', dove: 'Sulla porta. Lo spostamento giusto è scritto sulla porta stessa.' },
  { id: 'chiave', t: 'L\'oggetto nascosto', dove: 'Da qualche parte nella stanza, al buio. Il messaggio dice dove.' }
];

/* Oggetti della stanza = navigazione. x, y, w, h in frazioni della foto panoramica (1344 × 576). */
export const OGGETTI = [
  { id: 'scrivania', nome: 'Il fascicolo', etichetta: 'Fascicolo: le stanze', x: 0.135, y: 0.70, w: 0.25, h: 0.17, img: 'scrivania', ratio: '3 / 2' },
  { id: 'orologio', nome: 'L\'orologio', etichetta: 'Orologio: orari, 60 minuti', x: 0.155, y: 0.03, w: 0.11, h: 0.52 },
  { id: 'mappa', nome: 'La mappa', etichetta: 'Mappa: dove siamo, gruppi', x: 0.278, y: 0.13, w: 0.232, h: 0.52, img: 'mappa', ratio: '3 / 2' },
  { id: 'lucchetto', nome: 'Lo schedario', etichetta: 'Schedario: regole e domande', x: 0.555, y: 0.37, w: 0.148, h: 0.57, img: 'lucchetto', ratio: '4 / 5' },
  { id: 'porta', nome: 'La porta', etichetta: 'Porta 17: prenota', x: 0.758, y: 0.10, w: 0.225, h: 0.86, img: 'porta', ratio: '4 / 5' }
];

/* Utilità condivise */
export const pad = n => String(n).padStart(2, '0');
export const hhmm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
/* Testo con cifra cerchiata e numero romano a margine */
export const conCifra = t => typeof t === 'string' ? esc(t)
  : `${esc(t.pre)}<span class="cerchio" data-romano="${t.romano}" aria-label="${t.cifra}, cerchiato a penna, posizione ${t.romano}">${t.cifra}<sup aria-hidden="true">${t.romano}</sup></span>${esc(t.post)}`;

/* Ora di Alessandria, indipendente dal fuso del visitatore */
export function oraRoma(d = new Date()) {
  const p = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d);
  const g = k => p.find(x => x.type === k)?.value;
  const wd = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'].indexOf(g('weekday').slice(0, 3).toLowerCase());
  return { wd, h: +g('hour'), m: +g('minute'), s: +g('second') };
}
export function statoApertura() {
  const { wd, h, m } = oraRoma();
  const min = h * 60 + m, o = ORARI[wd];
  if (o && min >= o[0] && min < o[1]) return { aperto: true, testo: `Aperti adesso, fino a mezzanotte.` };
  for (let i = 0; i < 8; i++) {
    const d = (wd + i) % 7, oo = ORARI[d];
    if (!oo) continue;
    if (i === 0 && min < oo[0]) return { aperto: false, testo: `Chiusi adesso. Apriamo oggi alle ${hhmm(oo[0])}.` };
    if (i > 0) return { aperto: false, testo: `Chiusi adesso. Apriamo ${i === 1 ? 'domani' : ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'][d]} alle ${hhmm(oo[0])}.` };
  }
  return { aperto: false, testo: 'Chiusi adesso.' };
}
