/* =============================================================
   ANTICA FIORERIA DEL CENTRO: aspetto delle email
   Un'unica sorgente per conferma d'ordine, benvenuto e accesso.
   Stesso linguaggio del sito: fondo gesso, pannello carta, testo
   inchiostro, fascia blu notte, angoli vivi. HTML a tabelle con
   stili in linea, l'unico modo compatibile con i programmi di posta.
   ============================================================= */
const ORIGINE = 'https://anticafioreriadelcentro.it';
const WHATSAPP = 'https://wa.me/393273370547?text=Buongiorno%2C%20ho%20una%20domanda%20sul%20mio%20ordine.';

const TITOLO = "Georgia,'Times New Roman',serif";
const TESTO = 'Arial,Helvetica,sans-serif';
const C = { gesso: '#F4F1EA', carta: '#FCFBF8', inchiostro: '#14110F', pietra: '#6B655D', notte: '#0F1C33', ottone: '#B88A3E', filo: '#DAD6CD' };

/* ogni valore che arriva da un ordine passa da qui prima di finire
   nell'HTML dell'email: niente tag o link iniettati dal cliente */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function euro(centesimi) {
  var n = (centesimi / 100).toFixed(2).split('.');
  return n[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + n[1] + '\u00a0€';
}

function pulsante(href, testo, pieno) {
  return '<a href="' + href + '" style="display:inline-block;padding:14px 26px;font-family:' + TESTO + ';font-size:15px;font-weight:bold;text-decoration:none;border-radius:2px;' +
    (pieno ? 'background:' + C.inchiostro + ';color:' + C.carta + ';border:1px solid ' + C.inchiostro + ';'
           : 'background:' + C.carta + ';color:' + C.inchiostro + ';border:1px solid ' + C.inchiostro + ';') + '">' + testo + '</a>';
}

/* guscio comune: marchio tipografico in alto, contenuto, firma */
function guscio(titoloPagina, contenuto) {
  return '' +
'<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>' + esc(titoloPagina) + '</title></head>' +
'<body style="margin:0;padding:0;background:' + C.gesso + ';font-family:' + TESTO + ';color:' + C.inchiostro + ';">' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.gesso + ';padding:32px 16px;">' +
'<tr><td align="center">' +
'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:' + C.carta + ';border:1px solid ' + C.filo + ';">' +
  '<tr><td style="background:' + C.notte + ';padding:24px 36px;">' +
  '<p style="margin:0;font-family:' + TITOLO + ';font-size:20px;line-height:1.2;color:' + C.gesso + ';">Antica Fioreria del Centro</p>' +
  '<p style="margin:4px 0 0;font-family:' + TESTO + ';font-size:12px;color:#AFB1B3;">Alessandria, dal 1953</p>' +
  '</td></tr>' +
  contenuto +
  '<tr><td style="padding:20px 36px 28px;border-top:1px solid ' + C.filo + ';">' +
  '<p style="margin:0;font-family:' + TESTO + ';font-size:13px;line-height:1.6;color:' + C.pietra + ';">Antica Fioreria del Centro, Via Emilio Faà di Bruno 6, Alessandria. Per qualsiasi domanda rispondi a questa email o scrivi a <a href="mailto:info@anticafioreriadelcentro.it" style="color:' + C.inchiostro + ';">info@anticafioreriadelcentro.it</a>.</p>' +
  '</td></tr>' +
'</table>' +
'</td></tr></table>' +
'</body></html>';
}

/* opts: {
     numeroOrdine, email, righeArticoli (html <tr>...</tr>), righeExtra (html,
     facoltativo: spedizione o contrassegno), totaleCentesimi, avviso (testo
     facoltativo), indirizzoHtml (facoltativo), ritiro (bool), biglietto (testo)
   } */
function emailConfermaOrdine(opts) {
  var numeroOrdine = esc(opts.numeroOrdine || '');
  var trackingUrl = esc(ORIGINE + '/traccia-ordine?numero=' + encodeURIComponent(opts.numeroOrdine || '') +
    (opts.email ? '&email=' + encodeURIComponent(opts.email) : ''));

  var rigaAvviso = opts.avviso
    ? '<tr><td style="padding:0 36px 22px;"><p style="margin:0;padding:14px 16px;border:1px solid ' + C.ottone + ';font-family:' + TESTO + ';font-size:14px;line-height:1.55;color:' + C.inchiostro + ';">' + esc(opts.avviso) + '</p></td></tr>'
    : '';
  var rigaIndirizzo = opts.indirizzoHtml
    ? '<tr><td style="padding:0 36px 22px;">' +
      '<p style="margin:0 0 6px;font-family:' + TESTO + ';font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:' + C.pietra + ';">' + (opts.ritiro ? 'Ritiro' : 'Consegna a') + '</p>' +
      '<p style="margin:0;font-family:' + TESTO + ';font-size:15px;line-height:1.55;color:' + C.inchiostro + ';">' + opts.indirizzoHtml + '</p>' +
      '</td></tr>'
    : '';
  var rigaBiglietto = opts.biglietto
    ? '<tr><td style="padding:0 36px 22px;">' +
      '<p style="margin:0 0 6px;font-family:' + TESTO + ';font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:' + C.pietra + ';">Biglietto scritto a mano</p>' +
      '<p style="margin:0;font-family:' + TITOLO + ';font-size:16px;line-height:1.5;color:' + C.inchiostro + ';white-space:pre-line;">' + esc(opts.biglietto) + '</p>' +
      '</td></tr>'
    : '';
  var tempi = opts.ritiro
    ? 'La prepariamo in bottega. Ti scriviamo appena è pronta per il ritiro in Via Emilio Faà di Bruno 6, Alessandria.'
    : 'La prepariamo in bottega e la spediamo con corriere assicurato: arriva in 48/72 ore lavorative.';

  return guscio('Il tuo ordine è confermato',
  '<tr><td style="padding:32px 36px 6px;">' +
  '<h1 style="margin:0 0 10px;font-family:' + TITOLO + ';font-weight:normal;font-size:30px;line-height:1.1;color:' + C.inchiostro + ';">Ordine confermato</h1>' +
  '<p style="margin:0 0 18px;font-family:' + TESTO + ';font-size:13px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:' + C.pietra + ';">Numero ' + numeroOrdine + '</p>' +
  '<p style="margin:0 0 22px;font-family:' + TESTO + ';font-size:15px;line-height:1.6;color:' + C.inchiostro + ';">' + tempi + '</p>' +
  '</td></tr>' +
  '<tr><td style="padding:0 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
  opts.righeArticoli + (opts.righeExtra || '') +
  '</table></td></tr>' +
  '<tr><td style="padding:14px 36px 24px;">' +
  '<p style="margin:0;font-family:' + TESTO + ';font-size:18px;font-weight:bold;color:' + C.inchiostro + ';text-align:right;">Totale ' + euro(opts.totaleCentesimi) + '</p>' +
  '</td></tr>' +
  rigaAvviso + rigaIndirizzo + rigaBiglietto +
  '<tr><td style="padding:0 36px 30px;">' +
  '<table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
  '<td style="padding:0 10px 10px 0;">' + pulsante(trackingUrl, 'Segui il tuo ordine', true) + '</td>' +
  '<td style="padding:0 0 10px;">' + pulsante(WHATSAPP, 'Scrivici su WhatsApp', false) + '</td>' +
  '</tr></table>' +
  '</td></tr>');
}

function rigaArticolo(nome, qty) {
  return '<tr>' +
    '<td style="padding:10px 0;border-bottom:1px solid ' + C.filo + ';font-family:' + TESTO + ';color:' + C.inchiostro + ';font-size:15px;">' + esc(nome) + '</td>' +
    '<td style="padding:10px 0;border-bottom:1px solid ' + C.filo + ';font-family:' + TESTO + ';color:' + C.pietra + ';font-size:15px;text-align:right;white-space:nowrap;">× ' + (parseInt(qty, 10) || 1) + '</td>' +
    '</tr>';
}

function rigaExtra(etichetta, euroTesto) {
  return '<tr>' +
    '<td style="padding:10px 0;font-family:' + TESTO + ';color:' + C.pietra + ';font-size:14px;">' + esc(etichetta) + '</td>' +
    '<td style="padding:10px 0;font-family:' + TESTO + ';color:' + C.pietra + ';font-size:14px;text-align:right;white-space:nowrap;">' + esc(euroTesto) + '</td>' +
    '</tr>';
}

/* email breve con un titolo, un testo e un pulsante (benvenuto, accesso) */
function emailSemplice(o) {
  return guscio(o.titolo,
  '<tr><td style="padding:32px 36px 30px;">' +
  '<h1 style="margin:0 0 14px;font-family:' + TITOLO + ';font-weight:normal;font-size:30px;line-height:1.1;color:' + C.inchiostro + ';">' + esc(o.titolo) + '</h1>' +
  '<p style="margin:0 0 22px;font-family:' + TESTO + ';font-size:15px;line-height:1.6;color:' + C.inchiostro + ';">' + o.testoHtml + '</p>' +
  (o.evidenza ? '<p style="margin:0 0 22px;padding:14px 18px;border:1px solid ' + C.ottone + ';font-family:' + TESTO + ';font-size:20px;font-weight:bold;letter-spacing:.04em;color:' + C.inchiostro + ';text-align:center;">' + esc(o.evidenza) + '</p>' : '') +
  (o.pulsante ? pulsante(esc(o.pulsante.href), esc(o.pulsante.testo), true) : '') +
  (o.notaHtml ? '<p style="margin:22px 0 0;font-family:' + TESTO + ';font-size:13px;line-height:1.6;color:' + C.pietra + ';">' + o.notaHtml + '</p>' : '') +
  '</td></tr>');
}

module.exports = { emailConfermaOrdine, emailSemplice, rigaArticolo, rigaExtra, euro, esc };
