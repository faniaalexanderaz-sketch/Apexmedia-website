/* =============================================================
   ANTICA FIORERIA DEL CENTRO: traccia il tuo ordine
   Ricerca pubblica protetta contro l'IDOR: serve la coppia numero
   ordine (8 caratteri casuali, non progressivi) + email dell'ordine.
   Messaggio identico se manca l'uno o l'altra (non si scopre se un
   numero esiste) e limite di tentativi per IP contro i tentativi a
   raffica. Non restituisce mai indirizzo, telefono o messaggio.
   ============================================================= */
const { sql, assicuraSchema } = require('./_db');
const { nomeArticolo } = require('./_prezzi');
const { leggiBody, ipRichiesta, dentroIlLimite, emailValida } = require('./_sicurezza');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo non consentito' });

  var body = leggiBody(req) || {};
  var numeroOrdine = String(body.numeroOrdine || '').trim().replace(/^#/, '').toUpperCase();
  var email = String(body.email || '').trim().toLowerCase();
  if (!/^[A-Z0-9_-]{6,12}$/.test(numeroOrdine) || !emailValida(email)) {
    return res.status(400).json({ error: 'Inserisci il numero d\'ordine e l\'email che hai usato per ordinare.' });
  }

  try {
    await assicuraSchema();
    if (!(await dentroIlLimite('traccia:' + ipRichiesta(req), 15, 15))) {
      return res.status(429).json({ error: 'Troppi tentativi: riprova tra un quarto d\'ora o scrivici su WhatsApp.' });
    }

    var righe = await sql`
      SELECT numero_ordine, articoli, totale_centesimi, stato, creato_il
      FROM ordini
      WHERE numero_ordine = ${numeroOrdine} AND lower(email) = ${email}
      LIMIT 1`;
    if (!righe.length) {
      return res.status(404).json({ error: 'Nessun ordine trovato con questi dati. Controlla numero ed email nella mail di conferma.' });
    }

    var o = righe[0];
    var articoli = Array.isArray(o.articoli) ? o.articoli : [];
    return res.status(200).json({
      numeroOrdine: o.numero_ordine,
      stato: o.stato,
      totaleCentesimi: o.totale_centesimi,
      creatoIl: o.creato_il,
      articoli: articoli.map(function (a) { return { nome: nomeArticolo(a), qty: a[1] }; })
    });
  } catch (err) {
    console.error('Traccia ordine:', err);
    return res.status(500).json({ error: 'Servizio momentaneamente non disponibile, riprova tra poco.' });
  }
};
