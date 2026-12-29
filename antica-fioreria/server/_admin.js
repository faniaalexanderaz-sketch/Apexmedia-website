/* =============================================================
   ANTICA FIORERIA DEL CENTRO: autenticazione del pannello interno
   Un solo account (la titolare): la password vive solo nella
   variabile ADMIN_PASSWORD su Vercel. Il cookie contiene una data di
   scadenza firmata (HMAC) con una chiave derivata dalla password:
   - scade da solo dopo 14 giorni;
   - cambiando ADMIN_PASSWORD tutte le sessioni aperte decadono;
   - non contiene la password e non si può falsificare.
   ============================================================= */
const crypto = require('crypto');

const DURATA_SECONDI = 60 * 60 * 24 * 14;

function chiave() {
  return crypto.createHash('sha256').update('afc-admin-sessione::' + process.env.ADMIN_PASSWORD).digest();
}
function firma(testo) {
  return crypto.createHmac('sha256', chiave()).update(testo).digest('hex');
}
function uguali(a, b) {
  var ba = Buffer.from(String(a)), bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function leggiCookie(req, nome) {
  var raw = req.headers.cookie || '';
  var m = raw.match(new RegExp('(?:^|; )' + nome + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}

function sessioneValida(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  var v = leggiCookie(req, 'afc_admin');
  var m = /^(\d{10})\.([a-f0-9]{64})$/.exec(v || '');
  if (!m) return false;
  if (parseInt(m[1], 10) < Math.floor(Date.now() / 1000)) return false;
  return uguali(m[2], firma(m[1]));
}

function passwordCorretta(inserita) {
  if (!process.env.ADMIN_PASSWORD) return false;
  // confronto a tempo costante sulle impronte (lunghezze sempre uguali)
  var h = function (s) { return crypto.createHash('sha256').update(String(s)).digest('hex'); };
  return uguali(h(inserita), h(process.env.ADMIN_PASSWORD));
}

function impostaCookieSessione(res) {
  var scade = String(Math.floor(Date.now() / 1000) + DURATA_SECONDI);
  res.setHeader('Set-Cookie',
    'afc_admin=' + scade + '.' + firma(scade) +
    '; HttpOnly; Secure; Path=/api; Max-Age=' + DURATA_SECONDI + '; SameSite=Strict');
}

module.exports = { sessioneValida, passwordCorretta, impostaCookieSessione };
