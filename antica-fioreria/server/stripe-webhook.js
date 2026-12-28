/* =============================================================
   ANTICA FIORERIA DEL CENTRO: webhook Stripe
   Unico punto in cui un ordine online diventa "pagato": la richiesta
   arriva da Stripe ed è valida solo se la firma crittografica
   (STRIPE_WEBHOOK_SECRET) corrisponde. Solo qui si crea l'ordine
   definitivo e si scalano le scorte. La pagina di ritorno dal
   pagamento (ordine-completato.html) può solo LEGGERE lo stato.
   Eventi da attivare su Stripe per questo endpoint:
     checkout.session.completed
     checkout.session.async_payment_succeeded
   ============================================================= */
const Stripe = require('stripe');
const { sql, assicuraSchema } = require('./_db');
const { inviaEmail } = require('./_email');
const { nomeArticolo, registraOrdine } = require('./_prezzi');
const { escapeHtml } = require('./_sicurezza');
const { emailConfermaOrdine, rigaArticolo, rigaExtra, euro } = require('./_email-template');
const { chiaveStripe } = require('./_ambiente');
const { avvisaBottega } = require('./_avviso-bottega');

function leggiCorpoGrezzo(req) {
  return new Promise((resolve, reject) => {
    var pezzi = [];
    req.on('data', (c) => pezzi.push(c));
    req.on('end', () => resolve(Buffer.concat(pezzi)));
    req.on('error', reject);
  });
}

/* sessioni create prima di questo aggiornamento: i dati stavano nei metadata */
function datiDaMetadata(sessione) {
  var meta = sessione.metadata || {};
  var articoli = [];
  try { articoli = JSON.parse(meta.articoli || '[]'); } catch (e) { articoli = []; }
  return {
    email: sessione.customer_details ? sessione.customer_details.email : null,
    consegna: { nome: meta.nome_ricevente, telefono: meta.telefono, via: meta.via, cap: meta.cap, citta: meta.citta, giorno: meta.giorno_consegna, messaggio: meta.messaggio },
    articoli: Array.isArray(articoli) ? articoli : [],
    coupon: meta.coupon || null,
    spedizioneCent: (parseInt(meta.spedizione, 10) || 0) * 100
  };
}

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Metodo non consentito');
  var chiave = chiaveStripe(req);
  if (!chiave || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).send('Webhook non configurato');
  }

  var stripe = Stripe(chiave);
  var evento;
  try {
    var corpo = await leggiCorpoGrezzo(req);
    evento = stripe.webhooks.constructEvent(corpo, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send('Firma non valida');
  }

  if (evento.type !== 'checkout.session.completed' && evento.type !== 'checkout.session.async_payment_succeeded') {
    return res.status(200).send('ignorato');
  }
  var sessione = evento.data.object;
  // pagamenti non ancora incassati (es. bonifici): si aspetta async_payment_succeeded
  if (sessione.payment_status !== 'paid') return res.status(200).send('in attesa del pagamento');

  try {
    await assicuraSchema();

    var attesa = await sql`SELECT dati FROM checkout_in_attesa WHERE sessione_stripe = ${sessione.id}`;
    var d = attesa.length ? attesa[0].dati : datiDaMetadata(sessione);
    var c = d.consegna || {};
    var email = (sessione.customer_details && sessione.customer_details.email) || d.email || null;
    var numeroOrdine = String(sessione.id).slice(-8).toUpperCase();

    if (attesa.length && d.totaleCent !== sessione.amount_total) {
      console.error('Importo diverso dal calcolato', sessione.id, d.totaleCent, sessione.amount_total);
    }

    // ordine + scorte in un colpo solo; se Stripe rimanda lo stesso
    // evento (o ne arrivano due insieme) l'ordine si crea una volta sola
    var id = await registraOrdine({
      chiave: sessione.id, numeroOrdine: numeroOrdine, email: email, articoli: d.articoli || [],
      totaleCent: sessione.amount_total || 0, nome: c.nome || null, telefono: c.telefono || null,
      via: c.via || null, cap: c.cap || null, citta: c.citta || null,
      messaggio: ((c.messaggio || '') + (d.ritiro ? (c.messaggio ? '\n' : '') + '[Ritiro in bottega]' : '')) || null,
      giorno: c.giorno || null, coupon: d.coupon || null
    });
    if (!id) return res.status(200).send('già registrato');
    await sql`DELETE FROM checkout_in_attesa WHERE sessione_stripe = ${sessione.id}`;

    // avviso alla bottega: a ogni ordine, anche se l'email al cliente non parte
    await avvisaBottega({
      numeroOrdine: numeroOrdine, email: email, articoli: d.articoli || [], totaleCent: sessione.amount_total || 0,
      consegna: c, ritiro: !!d.ritiro, pagamento: 'Pagato online con carta', coupon: d.coupon || null
    });

    if (email) {
      try {
        var righeArticoli = (d.articoli || []).map(function (a) { return rigaArticolo(nomeArticolo(a), a[1]); }).join('');
        var righeExtra = d.spedizioneCent ? rigaExtra('Spedizione assicurata', euro(d.spedizioneCent)) : '';
        var indirizzoHtml = [c.nome, c.via, [c.cap, c.citta].filter(Boolean).join(' ')]
          .filter(Boolean).map(escapeHtml).join('<br/>') || null;
        if (d.ritiro) indirizzoHtml = escapeHtml(c.nome || '') + '<br/>Ritiro in bottega: Via Emilio Faà di Bruno 6, Alessandria';
        await inviaEmail({
          to: email,
          subject: 'Il tuo ordine è confermato · Antica Fioreria del Centro',
          html: emailConfermaOrdine({
            numeroOrdine: numeroOrdine, email: email, righeArticoli: righeArticoli, righeExtra: righeExtra,
            totaleCentesimi: sessione.amount_total || 0, indirizzoHtml: indirizzoHtml,
            ritiro: !!d.ritiro, biglietto: c.messaggio || null
          })
        });
      } catch (err) {
        console.error('Invio email conferma fallito:', err.message);
      }
    }
    return res.status(200).send('ok');
  } catch (err) {
    console.error('Webhook:', err);
    return res.status(500).send('Errore');
  }
}

/* la firma si verifica sul corpo grezzo: niente parsing automatico.
   (config va assegnato DOPO module.exports, altrimenti si perde) */
module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
