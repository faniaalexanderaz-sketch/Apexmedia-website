/* =============================================================
   ANTICA FIORERIA DEL CENTRO: ordine con pagamento alla consegna
   Il contrassegno non passa da Stripe: l'ordine si registra subito
   (si paga di persona al corriere). Come per il pagamento online,
   dal sito arrivano solo articoli, coupon e dati di consegna: il
   totale lo calcola il server. Limiti per IP ed email per evitare
   ordini finti che bloccano le scorte.
   ============================================================= */
const crypto = require('crypto');
const { assicuraSchema } = require('./_db');
const { inviaEmail } = require('./_email');
const { calcolaOrdine, nomeArticolo, registraOrdine, ErroreOrdine } = require('./_prezzi');
const { leggiBody, ipRichiesta, dentroIlLimite, emailValida, validaConsegna, escapeHtml } = require('./_sicurezza');
const { emailConfermaOrdine, rigaArticolo, rigaExtra, euro } = require('./_email-template');
const { avvisaBottega } = require('./_avviso-bottega');

/* numero d'ordine casuale e non indovinabile (niente numeri in fila) */
function nuovoNumeroOrdine() {
  var alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var b = crypto.randomBytes(8), s = '';
  for (var i = 0; i < 8; i++) s += alfabeto[b[i] % alfabeto.length];
  return s;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo non consentito' });

  var body = leggiBody(req);
  if (!body) return res.status(400).json({ error: 'Richiesta non valida' });

  var email = String(body.email || '').trim().toLowerCase();
  if (!emailValida(email)) return res.status(400).json({ error: 'Serve un\'email valida per la conferma d\'ordine.' });
  var v = validaConsegna(body.consegna);
  if (v.errore) return res.status(400).json({ error: v.errore });
  var c = v.consegna;

  try {
    await assicuraSchema();
    if (!(await dentroIlLimite('cod-ip:' + ipRichiesta(req), 4, 60)) ||
        !(await dentroIlLimite('cod-email:' + email, 3, 24 * 60))) {
      return res.status(429).json({ error: 'Hai già fatto diversi ordini in contrassegno: per altri scrivici su WhatsApp, ti aiutiamo subito.' });
    }

    var ordine = await calcolaOrdine(body.items, { coupon: body.coupon, email: email, contrassegno: true, iscrivimi: body.iscrivimi === true });
    var numeroOrdine = nuovoNumeroOrdine();
    var messaggio = (c.messaggio ? c.messaggio + '\n' : '') + '[Pagamento: contrassegno alla consegna]';

    var id = await registraOrdine({
      chiave: 'COD-' + numeroOrdine, numeroOrdine: numeroOrdine, email: email, articoli: ordine.articoli,
      totaleCent: ordine.totaleCent, nome: c.nome, telefono: c.telefono, via: c.via, cap: c.cap,
      citta: c.citta, messaggio: messaggio, giorno: c.giorno || null,
      coupon: ordine.coupon ? ordine.coupon.codice : null
    });
    if (!id) throw new Error('Numero ordine duplicato');

    await avvisaBottega({
      numeroOrdine: numeroOrdine, email: email, articoli: ordine.articoli, totaleCent: ordine.totaleCent,
      consegna: c, ritiro: false, pagamento: 'Contrassegno: paga al corriere', coupon: ordine.coupon ? ordine.coupon.codice : null
    });

    try {
      var righeArticoli = ordine.articoli.map(function (a) { return rigaArticolo(nomeArticolo(a), a[1]); }).join('');
      var righeExtra = rigaExtra('Contrassegno alla consegna (spedizione inclusa)', euro(ordine.contrassegnoCent));
      var indirizzoHtml = [c.nome, c.via, c.cap + ' ' + c.citta].map(escapeHtml).join('<br/>');
      await inviaEmail({
        to: email,
        subject: 'Il tuo ordine è confermato · Antica Fioreria del Centro',
        html: emailConfermaOrdine({
          numeroOrdine: numeroOrdine, email: email, righeArticoli: righeArticoli, righeExtra: righeExtra,
          totaleCentesimi: ordine.totaleCent,
          avviso: 'Pagamento alla consegna: tieni pronto l\'importo in contanti o con carta per il corriere.',
          indirizzoHtml: indirizzoHtml, biglietto: c.messaggio || null
        })
      });
    } catch (err) {
      console.error('Invio email conferma fallito:', err.message);
    }

    return res.status(200).json({ ok: true, numeroOrdine: numeroOrdine, totaleCentesimi: ordine.totaleCent });
  } catch (err) {
    if (err instanceof ErroreOrdine) return res.status(409).json({ error: err.message, codice: err.codice });
    if (err && err.message === 'Database non collegato') {
      return res.status(503).json({ error: 'Gli ordini non sono attivi su questa anteprima: manca il database di prova.', codice: 'anteprima' });
    }
    console.error('Contrassegno:', err);
    return res.status(500).json({ error: 'Non siamo riusciti a registrare l\'ordine. Riprova tra poco o scrivici su WhatsApp.' });
  }
};
