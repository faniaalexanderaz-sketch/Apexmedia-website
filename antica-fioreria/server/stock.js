/* =============================================================
   ANTICA FIORERIA DEL CENTRO — scorte in tempo reale
   GET pubblico: usato dalle pagine del sito per sapere quanti
   pezzi restano di ogni composizione e mostrare "Esaurito".
   ============================================================= */
const { sql, assicuraSchema, collegato } = require('./_db');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Metodo non consentito' });
    return;
  }
  // senza database (anteprime) le scorte non si conoscono: il sito non mostra né «esaurito» né «pezzi rimasti»
  if (!collegato()) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ scorte: {}, collegato: false });
    return;
  }
  try {
    await assicuraSchema();
    const righe = await sql`SELECT slug, quantita FROM prodotti_scorte`;
    const scorte = {};
    righe.forEach((r) => { scorte[r.slug] = r.quantita; });
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ scorte });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Errore imprevisto, riprova tra poco' });
  }
};
