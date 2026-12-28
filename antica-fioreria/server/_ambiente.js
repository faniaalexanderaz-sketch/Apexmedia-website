/* =============================================================
   ANTICA FIORERIA DEL CENTRO: dove sta girando il sito
   Regola fissa: una chiave di pagamento REALE si usa solo quando la
   richiesta arriva dal dominio vero. Su qualsiasi altro indirizzo
   (anteprime, prove) si accettano solo chiavi di prova: da
   un'anteprima non può mai partire un pagamento vero.
   ============================================================= */
const DOMINI_VERI = ['anticafioreriadelcentro.it', 'www.anticafioreriadelcentro.it'];

function hostRichiesta(req) {
  var h = (req && req.headers) || {};
  return String(h['x-forwarded-host'] || h.host || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
}
function sitoVero(req) {
  return DOMINI_VERI.indexOf(hostRichiesta(req)) !== -1;
}
/* la chiave Stripe da usare per questa richiesta, oppure null */
function chiaveStripe(req) {
  var k = String(process.env.STRIPE_SECRET_KEY || '').trim();
  if (!k) return null;
  if (!sitoVero(req) && !/^(sk|rk)_test_/.test(k)) return null;
  return k;
}
/* l'indirizzo di questa stessa pubblicazione (solo fuori dal dominio vero) */
function originePropria(req) {
  var host = hostRichiesta(req);
  if (!host || sitoVero(req)) return null;
  return (/^(localhost|127\.0\.0\.1)$/.test(host) ? 'http://' + String(req.headers.host) : 'https://' + host);
}

module.exports = { sitoVero, chiaveStripe, originePropria, hostRichiesta };
