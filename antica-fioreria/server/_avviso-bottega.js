/* =============================================================
   ANTICA FIORERIA DEL CENTRO: avviso alla bottega a ogni ordine
   Parte dopo che l'ordine è stato registrato (webhook firmato o
   contrassegno). Non blocca mai l'ordine: se l'invio fallisce si
   scrive nel registro e si va avanti.
   Destinatario: EMAIL_BOTTEGA su Vercel, altrimenti l'indirizzo
   pubblico della bottega.
   ============================================================= */
const { inviaEmail } = require('./_email');
const { nomeArticolo } = require('./_prezzi');
const { euro, esc } = require('./_email-template');

async function avvisaBottega(o) {
  try {
    var a = (process.env.EMAIL_BOTTEGA || 'info@anticafioreriadelcentro.it').replace(/[\r\n\s]+/g, '');
    var c = o.consegna || {};
    var riga = function (k, v) {
      return v ? '<tr><td style="padding:6px 14px 6px 0;color:#6B655D;vertical-align:top;white-space:nowrap;">' + k + '</td><td style="padding:6px 0;white-space:pre-line;">' + esc(v) + '</td></tr>' : '';
    };
    var articoli = (o.articoli || []).map(function (x) { return (parseInt(x[1], 10) || 1) + ' × ' + nomeArticolo(x); }).join('\n');
    var html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#14110F;max-width:560px;">' +
      '<p style="font-size:20px;font-weight:bold;margin:0 0 12px;">Nuovo ordine ' + esc(o.numeroOrdine) + ' · ' + euro(o.totaleCent || 0) + '</p>' +
      '<table cellpadding="0" cellspacing="0" style="font-size:15px;">' +
      riga('Articoli', articoli) +
      riga('Pagamento', o.pagamento) +
      riga('Codice sconto', o.coupon) +
      riga(o.ritiro ? 'Ritira' : 'Riceve', c.nome) +
      riga('Telefono', c.telefono) +
      riga('Email', o.email) +
      riga('Consegna', o.ritiro ? 'RITIRO IN BOTTEGA' : [c.via, [c.cap, c.citta].filter(Boolean).join(' ')].filter(Boolean).join('\n')) +
      riga('Giorno richiesto', c.giorno) +
      riga('Biglietto da scrivere', c.messaggio) +
      '</table></div>';
    await inviaEmail({
      to: a,
      subject: 'Nuovo ordine ' + o.numeroOrdine + (o.ritiro ? ' · ritiro in bottega' : '') + ' · ' + euro(o.totaleCent || 0),
      html: html
    });
  } catch (err) {
    console.error('Avviso alla bottega fallito:', err.message);
  }
}

module.exports = { avvisaBottega };
