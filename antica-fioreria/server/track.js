/* =============================================================
   ANTICA FIORERIA DEL CENTRO — conteggio visite, minimale
   Nessun cookie di profilazione, nessun dato personale: solo un
   contatore per pagina, per il pannello interno.
   ============================================================= */
const { sql, assicuraSchema, collegato } = require('./_db');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end();
    return;
  }
  var body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  // solo percorsi del sito (es. "/prodotto.html"), niente testo arbitrario
  var percorso = String(body.percorso || '/').split('?')[0].slice(0, 120);
  if (!/^\/[A-Za-z0-9._\/-]*$/.test(percorso)) {
    res.status(204).end();
    return;
  }

  // senza database (anteprime) non c'è niente da contare
  if (!collegato()) { res.status(204).end(); return; }

  try {
    await assicuraSchema();
    await sql`INSERT INTO visite (percorso) VALUES (${percorso})`;
    res.status(204).end();
  } catch (err) {
    res.status(500).end();
  }
};
