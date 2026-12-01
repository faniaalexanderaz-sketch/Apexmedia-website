/* =============================================================
   ANTICA FIORERIA DEL CENTRO: accesso al pannello interno
   Massimo 8 tentativi ogni 15 minuti per IP: indovinare la
   password a raffica non è possibile.
   ============================================================= */
const { impostaCookieSessione, passwordCorretta } = require('./_admin');
const { assicuraSchema } = require('./_db');
const { leggiBody, ipRichiesta, dentroIlLimite } = require('./_sicurezza');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo non consentito' });
  if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: 'Pannello non ancora configurato' });

  var body = leggiBody(req) || {};
  try {
    await assicuraSchema();
    if (!(await dentroIlLimite('admin-login:' + ipRichiesta(req), 8, 15))) {
      return res.status(429).json({ error: 'Troppi tentativi: riprova tra 15 minuti.' });
    }
  } catch (err) {
    console.error('Admin login:', err);
    return res.status(500).json({ error: 'Errore, riprova tra poco' });
  }

  if (!passwordCorretta(String(body.password || '').slice(0, 200))) {
    return res.status(401).json({ error: 'Password errata' });
  }
  impostaCookieSessione(res);
  return res.status(200).json({ ok: true });
};
