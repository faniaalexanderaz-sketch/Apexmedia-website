/* =============================================================
   ANTICA FIORERIA DEL CENTRO: esito del pagamento (SOLO LETTURA)
   Usato da ordine-completato.html dopo il ritorno da Stripe per
   sapere se il pagamento è davvero andato a buon fine e con quale
   importo (serve anche per la conversione di Google Ads).
   Non crea ordini, non segna nulla come pagato, non tocca le
   scorte: quello lo fa solo il webhook firmato.
   ============================================================= */
const Stripe = require('stripe');
const { chiaveStripe } = require('./_ambiente');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Metodo non consentito' });
  var id = String((req.query && req.query.sessione) || '');
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return res.status(400).json({ error: 'Sessione non valida' });
  var chiave = chiaveStripe(req);
  if (!chiave) return res.status(503).json({ error: 'Pagamenti non configurati' });

  try {
    var s = await Stripe(chiave).checkout.sessions.retrieve(id);
    return res.status(200).json({
      pagato: s.payment_status === 'paid',
      inAttesa: s.status === 'complete' && s.payment_status === 'unpaid',
      numeroOrdine: s.id.slice(-8).toUpperCase(),
      totaleCentesimi: s.amount_total || 0
    });
  } catch (err) {
    return res.status(404).json({ error: 'Pagamento non trovato' });
  }
};
