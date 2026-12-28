/* =============================================================
   ANTICA FIORERIA DEL CENTRO: iscrizione alla newsletter
   Salva l'indirizzo (tabella newsletter_iscritti) e manda il codice
   di benvenuto. Limiti per IP e per indirizzo: senza, chiunque
   potrebbe far partire email a nome della bottega. Risponde sempre
   allo stesso modo, per non rivelare chi è già iscritto.
   ============================================================= */
const { inviaEmail } = require('./_email');
const { sql, assicuraSchema } = require('./_db');
const { leggiBody, ipRichiesta, dentroIlLimite, emailValida } = require('./_sicurezza');
const { emailSemplice } = require('./_email-template');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo non consentito' });
  var body = leggiBody(req) || {};
  var email = String(body.email || '').trim().toLowerCase();
  if (!emailValida(email)) return res.status(400).json({ error: 'Controlla l\'indirizzo email.' });
  if (body.consenso !== true) return res.status(400).json({ error: 'Per iscriverti serve il consenso a ricevere le nostre email.' });
  try {
    await assicuraSchema();
    if (!(await dentroIlLimite('newsletter-ip:' + ipRichiesta(req), 5, 60))) {
      return res.status(429).json({ error: 'Troppi tentativi: riprova tra un\'ora.' });
    }
    await sql`INSERT INTO newsletter_iscritti (email, origine) VALUES (${email}, 'sito') ON CONFLICT (email) DO NOTHING`;
    // una sola email di benvenuto ogni 30 giorni per indirizzo
    if (await dentroIlLimite('benvenuto-email:' + email, 1, 30 * 24 * 60)) {
      await inviaEmail({
        to: email,
        subject: 'Il tuo codice di benvenuto · Antica Fioreria del Centro',
        html: emailSemplice({
          titolo: 'Il tuo codice di benvenuto',
          testoHtml: 'Grazie per l\'iscrizione. Con questo codice hai il 10% di sconto sul primo ordine: scrivilo nel carrello prima di pagare, usando questa stessa email.',
          evidenza: 'BENVENUTO10',
          pulsante: { href: 'https://anticafioreriadelcentro.it/composizioni', testo: 'Vedi le composizioni' },
          notaHtml: 'Ti scriviamo solo quando in bottega c\'è qualcosa di nuovo. Per non ricevere più le nostre email rispondi a questo messaggio.'
        })
      });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Newsletter:', err.message);
    return res.status(503).json({ error: 'Iscrizione non disponibile in questo momento. Riprova tra poco.' });
  }
};
