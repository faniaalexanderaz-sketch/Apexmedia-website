/* Autoscuola Marengo: TUTTI i contenuti del sito (presi dal sito vecchio, ritoccati dove serviva).
   Attività inventata: demo Apex Media. */

export const SCUOLA = {
  nome: 'Autoscuola Marengo',
  citta: 'Alessandria',
  via: 'Spalto Marengo 52',
  cap: '15121 Alessandria',
  tel: '0131 000 000',
  telNota: 'numero demo',
  dal: 1987,
  segreteria: [
    { g: 'Lunedì–venerdì', h: '9:00–12:00 e 15:00–19:30' },
    { g: 'Sabato e domenica', h: 'Chiuso' }
  ],
  arrivare: 'Parcheggio in piazza a due minuti. Autobus: fermata Spalto Marengo.',
  disclaimer: 'Demo realizzata da Apex Media. Attività non reale: nomi, prezzi e dati sono inventati.'
};

export const PATENTI = [
  { id: 'B', sigla: 'B', nome: 'Patente B', cosa: 'Auto fino a 3,5 tonnellate. La patente di quasi tutti.',
    prezzo: 'Pacchetto da 750 €',
    righe: [['Guide incluse', '6'], ['Guida extra', '45 €'], ['Età per l\'esame', '18 anni']],
    nota: 'Le 6 guide obbligatorie (autostrada, strade extraurbane e di notte) sono già dentro il prezzo.', cta: 'Scegli la B' },
  { id: 'A', sigla: 'A1 · A2 · A', nome: 'Patente moto', cosa: 'Moto, dalla 125 in su.',
    prezzo: 'Pacchetto da 650 €',
    righe: [['A1', '16 anni'], ['A2', '18 anni'], ['A', '24, o 20 con la A2']],
    nota: 'Sara ti porta prima in piazzale, poi in strada.', cta: 'Scegli la moto' },
  { id: 'AM', sigla: 'AM', nome: 'Patente AM', cosa: 'Il motorino. Da 14 anni, per andare a scuola da solo.',
    prezzo: 'Pacchetto 350 €', righe: [['Età', '14 anni']], nota: '', cta: 'Scegli l\'AM' },
  { id: 'PUNTI', sigla: '−6', nome: 'Recupero punti', cosa: 'Corso per riprendere fino a 6 punti sulla patente B.',
    prezzo: 'Corso 180 €', righe: [], nota: '', cta: 'Prenota il corso' }
];
export const PATENTI_NOTA = 'Prezzi chiari prima di iniziare. Le tasse della Motorizzazione sono a parte e te le diciamo al primo incontro, al centesimo.';

export const TAPPE = [
  { t: 'Iscrizione', d: 'Vieni in segreteria con documento, codice fiscale e due foto tessera. Ci vogliono venti minuti.', q: 'Giorno 1' },
  { t: 'Lezioni di teoria', d: 'In aula dal lunedì al venerdì, 18:00–19:30. Segnali, precedenze, velocità. Più quiz di prova dal telefono.', q: 'Circa 6 settimane' },
  { t: 'Esame di teoria', d: 'Quiz vero/falso al computer, in Motorizzazione. Prima ti facciamo fare simulazioni finché non sbagli più.', q: 'Quando sei pronto' },
  { t: 'Foglio rosa', d: 'Superata la teoria ricevi il foglio rosa: puoi guidare per esercitarti, sempre con qualcuno accanto che ha la patente da anni.', q: 'Subito dopo la teoria' },
  { t: 'Guide', d: 'Le 6 obbligatorie più quelle che servono a te. In città, extraurbana, autostrada e di notte. Doppi comandi, sempre.', q: 'Da 4 a 8 settimane' },
  { t: 'Esame di guida', d: 'Con l\'esaminatore della Motorizzazione e il tuo istruttore in macchina. Partenza dalla nostra sede.', q: 'Data fissata da noi' },
  { t: 'Patente', d: 'Ti diamo la ricevuta il giorno stesso, la tessera arriva a casa per posta. Da lì in poi guidi da solo.', q: 'Fine della strada' }
];

export const TEORIA = {
  intro: 'Lunedì–venerdì, 18:00–19:30. Dopo la scuola, prima di cena. Un argomento al giorno: se salti una sera sai cosa recuperare.',
  ora: '18:00–19:30',
  giorni: [
    { g: 'Lunedì', a: 'Segnali di pericolo e di precedenza' },
    { g: 'Martedì', a: 'Segnali di divieto e di obbligo' },
    { g: 'Mercoledì', a: 'Velocità, sorpasso e distanza di sicurezza' },
    { g: 'Giovedì', a: 'Fermata, sosta, incroci e rotatorie' },
    { g: 'Venerdì', a: 'Quiz in aula, tutti insieme, con le correzioni' }
  ]
};

export const ISTRUTTORI = [
  { n: 'Gianni Ravera', s: 'GR', d: 'Istruttore dal 1998. Ha accompagnato all\'esame mezza Alessandria, genitori compresi.', r: 'Patente B' },
  { n: 'Sara Bonelli', s: 'SB', d: 'Moto e patente A. Ti insegna prima a cadere bene, poi a non cadere.', r: 'Moto' },
  { n: 'Luca Cermelli', s: 'LC', d: 'Guide serali e autostrada. Calmo anche quando tu non lo sei.', r: 'Sera e autostrada' }
];

export const GENITORI = [
  { t: 'Sicurezza', d: 'Auto con doppi comandi e meno di quattro anni. Le prime guide in un piazzale chiuso: il traffico arriva solo quando è pronto.' },
  { t: 'Costi senza sorprese', d: 'Il pacchetto si paga in 3 rate senza interessi. Le guide extra si pagano solo se servono, e ve lo diciamo prima.' },
  { t: 'Sapete sempre a che punto è', d: 'Dopo ogni guida vi mandiamo un messaggio: cosa ha fatto bene e cosa va ancora rivisto.' }
];

/* Quiz: 10 domande vero/falso, 4 minuti, al massimo 1 errore (come il sito vecchio). */
export const QUIZ = { limite: 240, maxErr: 1 };
export const DOMANDE = [
  { s: 'precedenza', q: 'Questo segnale obbliga a dare la precedenza ai veicoli della strada in cui ci si immette.', a: true, why: 'È il triangolo rovesciato di «dare precedenza»: si rallenta e, se serve, ci si ferma.' },
  { s: 'stop', q: 'Allo STOP, se non arriva nessuno, basta rallentare senza fermarsi.', a: false, why: 'Allo STOP ci si ferma sempre, anche con la strada libera, poi si riparte dando precedenza.' },
  { s: 'senso', q: 'Questo segnale indica che in quella strada non si può entrare.', a: true, why: 'È il senso vietato: si può percorrere solo nell\'altra direzione.' },
  { s: 'sosta', q: 'Questo segnale vieta la sosta, ma permette la fermata.', a: true, why: 'Con il divieto di sosta puoi fermarti per poco tempo, restando pronto a ripartire. Una sola barra: sosta; la croce vieta anche la fermata.' },
  { s: 'incrocio', q: 'In un incrocio senza segnali si dà la precedenza a chi arriva da destra.', a: true, why: 'Senza segnali vale la regola generale: precedenza a destra. Qui l\'auto gialla deve far passare quella blu.' },
  { s: 'cintura', q: 'La cintura di sicurezza è obbligatoria solo per chi siede davanti.', a: false, why: 'La cintura va allacciata su tutti i posti, anche dietro.' },
  { s: 'striscia', q: 'Con la striscia continua al centro si può sorpassare invadendo l\'altra corsia, se la strada è libera.', a: false, why: 'La striscia continua non si può superare: niente sorpasso invadendo l\'altra corsia.' },
  { s: 'pericolo', q: 'Questo segnale indica un divieto.', a: false, why: 'Triangolo con bordo rosso vuol dire pericolo, non divieto. Con il punto esclamativo è «altri pericoli».' },
  { s: 'pioggia', q: 'Con la strada bagnata bisogna aumentare la distanza di sicurezza.', a: true, why: 'Sul bagnato si frena in più spazio: la distanza dal veicolo davanti va allungata.' },
  { s: 'semaforo', q: 'Il giallo fisso al semaforo vuol dire che si può passare accelerando.', a: false, why: 'Col giallo ci si deve fermare, a meno che non si sia così vicini da non poterlo fare in sicurezza.' }
];

/* Iscrizione */
export const PAT_ISC = [
  { v: 'B', t: 'B', d: 'Auto, da 750 €', min: 16 },
  { v: 'A1', t: 'A1', d: 'Moto 125, da 650 €', min: 16 },
  { v: 'A2', t: 'A2', d: 'Moto fino a 35 kW, da 650 €', min: 18 },
  { v: 'A', t: 'A', d: 'Tutte le moto, da 650 €', min: 20 },
  { v: 'AM', t: 'AM', d: 'Motorino, 350 €', min: 14 },
  { v: 'PUNTI', t: 'Punti', d: 'Recupero punti, 180 €', min: 18 }
];
export const PAT_LABEL = { B: 'Patente B', A1: 'Patente A1', A2: 'Patente A2', A: 'Patente A', AM: 'Patente AM', PUNTI: 'Recupero punti' };
export const FASCE = [
  { v: 'In aula', d: 'Lunedì–venerdì, 18:00–19:30' },
  { v: 'Mista', d: 'Video online, il venerdì in aula per i quiz' }
];
export const PORTARE = [
  'Documento d\'identità valido',
  'Codice fiscale (tessera sanitaria)',
  'Due foto tessera recenti',
  'Certificato medico per la patente (te lo prenotiamo noi)'
];
/* Orari in cui la segreteria riceve per il primo appuntamento (lun–ven). */
export const SLOT = ['9:30', '10:30', '11:30', '15:30', '16:30', '17:30', '18:30'];

/* Le tappe della strada: frazione del percorso (0..1) e cartello. */
export const STOPS = [
  { id: 'patenti', t: 'Patenti', s: 0.075, sign: 'patenti' },
  { id: 'strada', t: 'La strada per la patente', s: 0.175, sign: 'strada', until: 0.27 },
  { id: 'orari', t: 'Orari della teoria', s: 0.31, sign: 'orari' },
  { id: 'istruttori', t: 'Istruttori', s: 0.395, sign: 'istruttori' },
  { id: 'genitori', t: 'Per i genitori', s: 0.48, sign: 'genitori' },
  { id: 'dove', t: 'Dove siamo', s: 0.565, sign: 'dove' },
  { id: 'quiz', t: 'Quiz all\'incrocio', s: 0.655, sign: 'quiz' },
  { id: 'arrivo', t: 'Arrivo: iscriviti', s: 0.955, sign: 'arrivo' }
];

export const APEX = {
  url: 'https://infoapex.eu',
  t: 'Demo · Apex Media',
  d: 'Una strada da guidare al posto di una pagina da scorrere, e un quiz che porta iscritti ogni giorno. Lo facciamo anche per la tua autoscuola.'
};

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));

/* Stato della segreteria adesso (ora di Alessandria = ora del browser, è una demo). */
export function statoSegreteria(now = new Date()) {
  const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
  const feriale = d >= 1 && d <= 5;
  if (feriale && m >= 540 && m < 720) return { aperta: true, t: 'Segreteria aperta fino alle 12:00' };
  if (feriale && m >= 900 && m < 1170) return { aperta: true, t: m >= 1080 ? 'Teoria in corso, segreteria aperta fino alle 19:30' : 'Segreteria aperta fino alle 19:30' };
  let next;
  if (feriale && m < 540) next = 'oggi alle 9:00';
  else if (feriale && m >= 720 && m < 900) next = 'oggi alle 15:00';
  else if (d >= 1 && d <= 4) next = 'domani alle 9:00';
  else next = 'lunedì alle 9:00';
  return { aperta: false, t: 'Segreteria chiusa, riapre ' + next };
}
/* Argomento di teoria di oggi (o del prossimo giorno di lezione). */
export function argomentoOggi(now = new Date()) {
  const d = now.getDay();
  if (d >= 1 && d <= 5) return { oggi: true, i: d - 1, ...TEORIA.giorni[d - 1] };
  return { oggi: false, i: 0, ...TEORIA.giorni[0] };
}
