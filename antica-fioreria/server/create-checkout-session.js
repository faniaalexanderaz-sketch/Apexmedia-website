/* =============================================================
   ANTICA FIORERIA DEL CENTRO: crea la sessione di pagamento Stripe
   Dal sito arrivano SOLO: articoli (slug + taglia + quantità, o id
   dell'extra), codice coupon, email e dati di consegna. Prezzi,
   sconto, spedizione e totale li calcola il server (api/_prezzi.js):
   qualsiasi importo mandato dal browser viene ignorato.
   Qui NON si crea l'ordine e NON si scalano le scorte: lo fa solo il
   webhook firmato da Stripe (stripe-webhook.js) a pagamento riuscito.
   ============================================================= */
const Stripe = require('stripe');
const { sql, assicuraSchema } = require('./_db');
const { calcolaOrdine, ErroreOrdine } = require('./_prezzi');
const { leggiBody, ipRichiesta, dentroIlLimite, emailValida, validaConsegna } = require('./_sicurezza');
const { chiaveStripe, originePropria } = require('./_ambiente');

const SITO = (process.env.SITO_URL || 'https://anticafioreriadelcentro.it').replace(/\/+$/, '');
const ORIGINI_CONSENTITE = [SITO, 'https://anticafioreriadelcentro.it', 'https://www.anticafioreriadelcentro.it'];

/* dopo il pagamento Stripe rimanda SOLO al nostro dominio: mai a
   un'origine scelta da chi fa la richiesta (redirect verso siti falsi) */
function origineRitorno(req) {
  var o = String(req.headers.origin || '');
  if (ORIGINI_CONSENTITE.indexOf(o) !== -1) return o;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o) && process.env.VERCEL_ENV !== 'production') return o;
  // anteprima: si torna all'anteprima stessa (lì la chiave è sempre di prova)
  var propria = originePropria(req);
  if (propria) return propria;
  return SITO;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo non consentito' });
  var chiave = chiaveStripe(req);
  if (!chiave) {
    return res.status(503).json({ error: 'Il pagamento online non è disponibile in questo momento. Scegli il contrassegno o scrivici su WhatsApp.' });
  }

  var body = leggiBody(req);
  if (!body) return res.status(400).json({ error: 'Richiesta non valida' });

  var email = String(body.email || '').trim().toLowerCase();
  if (!emailValida(email)) return res.status(400).json({ error: 'Serve un\'email valida per la conferma d\'ordine.' });
  var ritiro = body.ritiro === true;
  var v = validaConsegna(body.consegna, { ritiro: ritiro });
  if (v.errore) return res.status(400).json({ error: v.errore });

  try {
    await assicuraSchema();
    if (!(await dentroIlLimite('checkout:' + ipRichiesta(req), 20, 10))) {
      return res.status(429).json({ error: 'Troppi tentativi ravvicinati: riprova tra qualche minuto.' });
    }

    var ordine = await calcolaOrdine(body.items, { coupon: body.coupon, email: email, contrassegno: false, ritiro: ritiro, iscrivimi: body.iscrivimi === true });

    var lineItems = ordine.righe.filter(function (r) { return r.unitCent > 0; }).map(function (r) {
      return {
        quantity: r.qty,
        price_data: { currency: 'eur', unit_amount: r.unitCent, product_data: { name: r.nome.slice(0, 120) } }
      };
    });
    if (ordine.spedizioneCent > 0) {
      lineItems.push({
        quantity: 1,
        price_data: { currency: 'eur', unit_amount: ordine.spedizioneCent, product_data: { name: 'Spedizione assicurata' } }
      });
    }

    var origin = origineRitorno(req);
    var stripe = Stripe(chiave);
    var session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      payment_method_types: ['card'],
      locale: 'it',
      customer_email: email,
      success_url: origin + '/ordine-completato?sessione={CHECKOUT_SESSION_ID}',
      cancel_url: origin + '/pagamento-annullato',
      metadata: { coupon: ordine.coupon ? ordine.coupon.codice : '' }
    });

    // il carrello calcolato qui resta sul server fino al webhook
    await sql`INSERT INTO checkout_in_attesa (sessione_stripe, dati) VALUES (${session.id}, ${JSON.stringify({
      email: email,
      consegna: v.consegna,
      ritiro: ritiro,
      articoli: ordine.articoli,
      coupon: ordine.coupon ? ordine.coupon.codice : null,
      spedizioneCent: ordine.spedizioneCent,
      totaleCent: ordine.totaleCent
    })})`;
    if (Math.random() < 0.05) {
      await sql`DELETE FROM checkout_in_attesa WHERE creato_il < now() - interval '3 days'`;
    }

    return res.status(200).json({ url: session.url, totaleCentesimi: ordine.totaleCent });
  } catch (err) {
    if (err instanceof ErroreOrdine) return res.status(409).json({ error: err.message, codice: err.codice });
    if (err && err.message === 'Database non collegato') {
      return res.status(503).json({ error: 'Gli ordini non sono attivi su questa anteprima: manca il database di prova.', codice: 'anteprima' });
    }
    console.error('Checkout:', err);
    return res.status(500).json({ error: 'Non siamo riusciti ad aprire il pagamento. Riprova tra poco o scrivici su WhatsApp.' });
  }
};
