/* Tutti i contenuti di Colata: gusti, prezzi, orari, laboratorio, asporto, domande.
   Gelateria inventata: indirizzo, telefono e prezzi sono di esempio. */

/* I 18 gusti. id = nome delle foto (v-<id> vaschetta, p-<id> pallina se c'è).
   c = colore del gelato, tg = cartellini filtro, a = allergeni.
   ball = come si disegna la pallina quando non c'è la foto: base, tinta, metodo e decorazioni. */
export const F = [
  { id: 'fiordilatte', n: 'Fior di latte', c: '#F3EBDD', d: 'Solo latte intero, panna e zucchero. Il gusto con cui giudichiamo ogni gelateria, compresa la nostra.', a: ['latte'], tg: [], photo: true },
  { id: 'nocciola', n: 'Nocciola Piemonte IGP', c: '#B98A57', d: 'Nocciole delle Langhe tostate il giorno prima, macinate fino a diventare una pasta che profuma di forno.', a: ['latte', 'frutta a guscio'], tg: ['guscio'], photo: true },
  { id: 'pistacchio', n: 'Pistacchio', c: '#97A061', d: 'Pasta di pistacchio puro e un pizzico di sale. Verde vero, non verde evidenziatore.', a: ['latte', 'frutta a guscio'], tg: ['guscio'], photo: true },
  { id: 'fondente', n: 'Cioccolato fondente 70%', c: '#4A2A1E', d: 'Fatto con acqua, cacao e cioccolato. Più intenso di quello al latte, e senza un goccio di latte.', a: [], tg: ['lattosio', 'vegano'], photo: true },
  { id: 'fragola', n: 'Fragola', c: '#E2707A', d: 'Sorbetto con le fragole del mercato e succo di limone. Quando non sono buone, non lo facciamo.', a: [], tg: ['lattosio', 'vegano'], photo: true },
  { id: 'limone', n: 'Limone e zenzero', c: '#F1DE8A', d: "Limoni non trattati spremuti a mano e zenzero fresco grattugiato. Pizzica un po', apposta.", a: [], tg: ['lattosio', 'vegano'], photo: true },
  { id: 'mirtillo', n: 'Yogurt e mirtillo', c: '#E9E1EA', d: 'Yogurt intero con una colata di mirtilli cotti poco, che restano interi.', a: ['latte'], tg: [], ball: { base: 'fiordilatte', tint: '#EEE6F0', mode: 'multiply', swirl: '#43295F', berries: '#2E2148' } },
  { id: 'gianduia', n: 'Gianduia', c: '#7A4A30', d: 'Cioccolato e nocciola nella proporzione torinese: una parte di nocciola ogni due di cacao.', a: ['latte', 'frutta a guscio'], tg: ['guscio'], ball: { base: 'nocciola', tint: '#8A5236', mode: 'multiply' } },
  { id: 'stracciatella', n: 'Stracciatella', c: '#F1E9DC', d: 'Fior di latte con cioccolato fondente colato a filo mentre la macchina gira.', a: ['latte'], tg: [], ball: { base: 'fiordilatte', chips: '#2A1610' } },
  { id: 'bacio', n: 'Bacio di dama', c: '#D2A67A', d: "Crema di nocciola con pezzi del biscotto di Tortona. L'unico gusto con il glutine.", a: ['latte', 'frutta a guscio', 'glutine', 'uova'], tg: ['guscio'], ball: { base: 'nocciola', tint: '#E8C9A0', mode: 'multiply', crumbs: '#B07A3E' } },
  { id: 'pesca', n: 'Pesca di Volpedo', c: '#F2A06B', d: "Sorbetto con le pesche della val Curone, quando è stagione. Il resto dell'anno le aspettiamo.", a: [], tg: ['lattosio', 'vegano'], ball: { base: 'limone', tint: '#F08A4E', mode: 'color' } },
  { id: 'caffe', n: 'Caffè', c: '#8A5A3B', d: 'Espresso fatto al momento e versato nella miscela ancora calda. Si sente la tazzina.', a: ['latte'], tg: [], ball: { base: 'nocciola', tint: '#9A6A48', mode: 'multiply', beans: true } },
  { id: 'ricotta', n: 'Ricotta e fichi', c: '#F1E4D4', d: 'Ricotta di pecora e confettura di fichi neri fatta da noi a settembre.', a: ['latte'], tg: [], ball: { base: 'fiordilatte', tint: '#F6EBDD', mode: 'multiply', swirl: '#6A2440' } },
  { id: 'lampone', n: 'Lampone', c: '#C2364F', d: 'Sorbetto aspro e pieno, con i semi lasciati dentro perché il lampone è così.', a: [], tg: ['lattosio', 'vegano'], ball: { base: 'fragola', tint: '#D2475E', mode: 'multiply', seeds: '#6E1426' } },
  { id: 'basilico', n: 'Basilico e limone', c: '#B3C67A', d: "Basilico genovese frullato a freddo con il sorbetto al limone. Per le sere d'agosto.", a: [], tg: ['lattosio', 'vegano'], ball: { base: 'limone', tint: '#C7D79A', mode: 'multiply', specks: '#4E6B2A' } },
  { id: 'zabaione', n: 'Zabaione al Moscato', c: '#EBC253', d: "Tuorli montati con Moscato d'Asti. L'alcol evapora in cottura, il profumo no.", a: ['latte', 'uova'], tg: [], ball: { base: 'limone', tint: '#E9B43A', mode: 'color' } },
  { id: 'cremino', n: 'Cremino', c: '#E8D2B0', d: 'Fior di latte con strati di gianduia fusa che si induriscono a contatto col freddo.', a: ['latte', 'frutta a guscio'], tg: ['guscio'], ball: { base: 'fiordilatte', tint: '#EBD8BA', mode: 'multiply', swirl: '#3E2216' } },
  { id: 'mela', n: 'Mela e cannella', c: '#E6CF95', d: 'Mele renette cotte al forno con cannella. Sa di torta della nonna, senza la torta.', a: [], tg: ['lattosio', 'vegano'], ball: { base: 'fiordilatte', tint: '#E9D19A', mode: 'multiply', specks: '#8B4E25' } }
];
export const FM = Object.fromEntries(F.map(f => [f.id, f]));

/* Cartellini filtro sul vetro. "guscio" mostra i gusti SENZA frutta a guscio. */
export const FILTRI = [
  { k: 'lattosio', n: 'Senza lattosio', test: f => f.tg.includes('lattosio') },
  { k: 'vegano', n: 'Vegani', test: f => f.tg.includes('vegano') },
  { k: 'guscio', n: 'Senza frutta a guscio', test: f => !f.a.includes('frutta a guscio') }
];
export const TAGN = { lattosio: 'senza lattosio', vegano: 'vegano', guscio: 'frutta a guscio' };

/* Coppetta e cono. Prezzi in centesimi. */
export const MISURE = [
  { k: 2, n: 'Piccola', g: '2 gusti', p: 280 },
  { k: 3, n: 'Media', g: '3 gusti', p: 350 },
  { k: 4, n: 'Grande', g: '4 gusti', p: 450 }
];
export const EXTRA = { panna: { n: 'Panna montata', p: 50 }, granella: { n: 'Granella di nocciole', p: 50 } };
export const LIMIT_MSG = {
  2: 'Due gusti nella piccola. Per il terzo serve la media.',
  3: 'Tre gusti nella media. Il quarto ci sta solo nella grande.',
  4: "Quattro palline al massimo: oltre, è un'impalcatura."
};

/* Il laboratorio in tre tempi */
export const LAB = [
  { h: '7:00', t: 'Alle sette arriva il latte', d: 'Intero, da due stalle tra Tortona e Novi Ligure. Lo pastorizziamo noi a 85 gradi con zucchero, panna e poco altro: niente basi pronte, niente polveri.' },
  { h: '8:00', t: 'Poi riposa quattro ore', d: 'La miscela matura in frigo, così le proteine del latte si legano e il gelato resta cremoso anche dopo un\'ora in vetrina. La nocciola la tostiamo il giorno prima.' },
  { h: '12:00', t: 'A mezzogiorno si manteca', d: 'Pochi litri per volta, una vaschetta per gusto. La frutta entra al momento: pesche di Volpedo d\'estate, cachi e mele in autunno. Quello che avanza la sera non torna in vetrina.' }
];

/* Che tempo fa? Un gusto per tempo, la frase cambia con la fascia oraria (prima delle 15, 15-19, sera). */
export const OGGI = {
  sole: { n: 'Sole', id: 'limone', why: ['Sole e mezzogiorno: limone e zenzero, che sveglia invece di appesantire.', 'Pomeriggio di sole: limone e zenzero, in coppetta, da mangiare camminando.', 'Sera limpida: limone e zenzero, per chiudere leggeri.'] },
  afa: { n: 'Caldo afoso', id: 'basilico', why: ['Afa già a pranzo: basilico e limone, il sorbetto più fresco che abbiamo.', 'Pomeriggio da trentaquattro gradi: basilico e limone, prima che si sciolga tutto.', "Sera afosa: basilico e limone, e una panchina all'ombra."] },
  pioggia: { n: 'Pioggia', id: 'gianduia', why: ["Piove all'ora di pranzo: una gianduia, che consola.", 'Pomeriggio di pioggia: gianduia e un ombrello. Si mangia sotto la tettoia.', 'Sera di pioggia: gianduia in vaschetta, da mangiare sul divano.'] },
  freddo: { n: 'Freddo', id: 'zabaione', why: ['Freddo a mezzogiorno: zabaione al Moscato, che scalda anche se è gelato.', 'Pomeriggio freddo: zabaione al Moscato. Fidati, funziona.', 'Sera fredda: zabaione al Moscato, il dessert dopo la cena.'] }
};

/* Vaschette da asporto. g = gusti massimi. */
export const VASCHETTE = [
  { k: 500, n: '500 grammi', short: '500 g', g: 3, p: 1300, per: '3 gusti, per 3–4 persone' },
  { k: 750, n: '750 grammi', short: '750 g', g: 4, p: 1800, per: '4 gusti, per 5–6 persone' },
  { k: 1000, n: 'un chilo', short: '1 kg', g: 5, p: 2300, per: '5 gusti, per la cena con i parenti' }
];
export const ASPORTO_NOTA = "Vaschette in polistirolo spesso: reggono venti minuti di macchina d'estate. Le prepariamo all'ora che scegli tu.";

export const TORTE = {
  t: 'Torte gelato su ordinazione',
  d: 'Semifreddo al torrone, zuccotto, torta di compleanno con i gusti che scegliete voi.',
  come: 'Ordinatele con almeno due giorni di anticipo, al bancone o al telefono.',
  p: 'da 28 € per 8 persone',
  tipi: ['Semifreddo al torrone', 'Zuccotto', 'Torta di compleanno']
};

/* Orari: estate (aprile-settembre) tutti i giorni 12-24; inverno (ottobre-marzo) martedì-domenica 14-20. */
export const ORARI = [
  { t: 'Da aprile a settembre', d: 'Tutti i giorni, dalle 12 a mezzanotte' },
  { t: 'Da ottobre a marzo', d: 'Da martedì a domenica, dalle 14 alle 20', n: 'Il lunedì laboratorio chiuso' }
];
export const INFO = {
  via: 'Via dei Guasco 18',
  cap: '15121 Alessandria',
  tel: '0131 000 000',
  telNota: 'numero dimostrativo',
  come: 'A due minuti a piedi da piazza della Libertà. Parcheggio comodo in piazza Garibaldi la sera.'
};

export const FAQ = [
  { q: 'Avete gusti adatti a chi è celiaco?', a: 'Quasi tutti i gusti sono senza glutine, tranne il Bacio di dama. Ma nel laboratorio lavoriamo anche biscotti e coni, quindi non possiamo garantire l\'assenza di tracce. Se sei celiaco, chiedici la coppetta: la prepariamo con una paletta pulita.' },
  { q: 'Quali gusti sono senza lattosio?', a: 'Tutti i sorbetti alla frutta e il cioccolato fondente, che facciamo con acqua. In vetrina tocca il cartellino "Senza lattosio".' },
  { q: 'Usate frutta a guscio?', a: 'Sì, molta: nocciola, pistacchio, gianduia. Le palette sono separate per i gusti con frutta a guscio, ma la vetrina è una sola. Se hai un\'allergia grave, dillo a chi ti serve.' },
  { q: 'Posso ordinare la vaschetta e pagarla al ritiro?', a: 'Sì. Ordini qui, passi all\'orario scelto e paghi in negozio, anche con carta.' },
  { q: 'Il cono è fatto da voi?', a: 'Il cono classico arriva da un forno di Valenza. Il cono al cacao lo cuociamo noi il sabato e la domenica.' }
];

export const DISCLAIMER = 'Demo realizzata da Apex Media. Attività non reale.';

/* ---------- utilità ---------- */
export const euro = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
export const euroShort = c => (c % 100 ? (c / 100).toFixed(2).replace('.', ',') : String(c / 100)) + ' €';
export const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
export function rng(seed) { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* Ora di Alessandria, qualunque sia il fuso del visitatore */
export function romeNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
}
export const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
export const isWinter = d => { const m = d.getMonth(); return m >= 9 || m <= 2; };
export const hoursFor = d => isWinter(d) ? (d.getDay() === 1 ? null : [14, 20]) : [12, 24];
export function statusNow() {
  const now = romeNow(), h = now.getHours() + now.getMinutes() / 60, today = hoursFor(now);
  if (today && h >= today[0] && h < today[1]) return { open: true, t: 'Aperto adesso', s: `chiude ${today[1] === 24 ? 'a mezzanotte' : 'alle ' + today[1]}` };
  if (today && h < today[0]) return { open: false, t: 'Chiuso adesso', s: `apriamo alle ${today[0]}` };
  for (let i = 1; i < 8; i++) { const d = new Date(now); d.setDate(d.getDate() + i); const hh = hoursFor(d); if (hh) return { open: false, t: 'Chiuso adesso', s: `riapriamo ${i === 1 ? 'domani' : GIORNI[d.getDay()]} alle ${hh[0]}` }; }
  return { open: false, t: 'Chiuso', s: '' };
}


/* Testi della pagina (rifatta il 30/12/2026: una pagina normale che scorre in verticale). */
export const TESTI = {
  nome: 'Colata',
  titolo: `Gelato fatto ogni mattina in ${INFO.via}, Alessandria.`,
  apertura: `Cono o coppetta da ${euro(MISURE[0].p)}. Vaschette da asporto da ${euroShort(VASCHETTE[0].p)}, pronte all'ora che scegli.`,
  ordina: 'Ordina una vaschetta',
  gusti: { t: `${F.length} gusti`, p: 'Sono le vaschette in vetrina oggi. Tocca un gusto per vedere come è fatto e quali allergeni contiene.', filtri: 'Mostra solo' },
  lab: {
    t: 'Si scioglie.',
    sub: 'Per questo si mangia subito.',
    p: 'Lo facciamo ogni mattina nel laboratorio dietro il bancone, pochi litri per volta, una vaschetta per gusto. Niente basi pronte, niente polveri: senza quelle, al sole dura poco.',
    foto: 'Il mantecatore, ore 7:40'
  },
  coppetta: {
    t: 'Coppetta o cono',
    p: 'Stesso prezzo, cambia solo dove lo mangi. Il cono contiene glutine, la granella è di nocciole.',
    cta: 'Componi la coppetta',
    nota: 'Scegli i gusti e le palline cadono davvero nella coppetta: prezzo e allergeni si aggiornano da soli. Poi la ordini al bancone.',
    meteo: 'Non sai cosa prendere? Dicci che tempo fa.'
  },
  asporto: { t: 'A casa', sub: 'Vaschette da asporto, pronte all\'ora che scegli.', paga: 'Ordini qui, passi a prenderla e paghi in negozio, anche con carta.' },
  torte: { t: 'Torte gelato', tel: 'Chiama per ordinarla' },
  orari: { t: 'Orari', faq: 'Allergeni e domande' },
  fine: 'A domani.'
};
