/* =============================================================
   ANTICA FIORERIA DEL CENTRO: area clienti senza password
   Si entra con un link mandato all'email usata per ordinare. Niente
   password da ricordare o da custodire. Il link vale 30 minuti, la
   sessione 30 giorni, in un cookie che il browser non può leggere
   da script (HttpOnly). Tutto è firmato con ACCOUNT_SECRET, se
   c'è, altrimenti con una chiave ricavata da quella del database.
   Senza database l'area clienti resta spenta.
   L'area mostra solo numero, stato, data, articoli e totale degli
   ordini di quell'email: mai indirizzi, telefoni o biglietti.
   ============================================================= */
const crypto = require('crypto');
const { sql, assicuraSchema } = require('./_db');
const { inviaEmail } = require('./_email');
const { nomeArticolo } = require('./_prezzi');
const { leggiBody, ipRichiesta, dentroIlLimite, emailValida } = require('./_sicurezza');
const { emailSemplice } = require('./_email-template');
const { sitoVero, originePropria } = require('./_ambiente');

const COOKIE = 'afc_sessione';
const MINUTI_LINK = 30;
const GIORNI_SESSIONE = 30;

function segreto() {
  var s = String(process.env.ACCOUNT_SECRET || '');
  if (s.length >= 24) return s;
  // senza variabile dedicata la chiave si ricava da quella del database,
  // che è già segreta e resta sul server: non si può risalire all'originale
  var db = String(process.env.DATABASE_URL || '');
  return db ? crypto.createHmac('sha256', db).update('afc-area-clienti-v1').digest('hex') : null;
}
function firma(testo) {
  return crypto.createHmac('sha256', segreto()).update(testo).digest('base64url');
}
function crea(tipo, email, minuti) {
  var corpo = Buffer.from(JSON.stringify({ t: tipo, e: email, s: Date.now() + minuti * 60000 })).toString('base64url');
  return corpo + '.' + firma(corpo);
}
function leggi(gettone, tipo) {
  if (!segreto() || typeof gettone !== 'string') return null;
  var p = gettone.split('.');
  if (p.length !== 2) return null;
  var attesa = Buffer.from(firma(p[0])), data = Buffer.from(p[1]);
  if (attesa.length !== data.length || !crypto.timingSafeEqual(attesa, data)) return null;
  try {
    var d = JSON.parse(Buffer.from(p[0], 'base64url').toString('utf8'));
    if (d.t !== tipo || !(d.s > Date.now()) || !emailValida(d.e)) return null;
    return d.e;
  } catch (e) { return null; }
}
function cookieSessione(req) {
  var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)').exec(String((req.headers && req.headers.cookie) || ''));
  return m ? leggi(decodeURIComponent(m[1]), 'sessione') : null;
}
function origine(req) {
  return sitoVero(req) ? 'https://anticafioreriadelcentro.it' : (originePropria(req) || 'https://anticafioreriadelcentro.it');
}

/* POST { email }: manda il link. Risposta sempre uguale. */
async function richiedi(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo non consentito' });
  if (!segreto()) return res.status(503).json({ error: 'L\'area clienti non è ancora attiva. Per vedere un ordine usa «Segui il tuo ordine».' });
  var body = leggiBody(req) || {};
  var email = String(body.email || '').trim().toLowerCase();
  if (!emailValida(email)) return res.status(400).json({ error: 'Controlla l\'indirizzo email.' });
  try {
    await assicuraSchema();
    if (!(await dentroIlLimite('accesso-ip:' + ipRichiesta(req), 6, 30)) ||
        !(await dentroIlLimite('accesso-email:' + email, 3, 30))) {
      return res.status(429).json({ error: 'Troppi tentativi: riprova tra mezz\'ora.' });
    }
    var link = origine(req) + '/api/accesso-entra?codice=' + encodeURIComponent(crea('link', email, MINUTI_LINK));
    await inviaEmail({
      to: email,
      subject: 'Il tuo link per entrare · Antica Fioreria del Centro',
      html: emailSemplice({
        titolo: 'Entra nella tua area',
        testoHtml: 'Con questo link vedi i tuoi ordini e a che punto sono. Vale 30 minuti.',
        pulsante: { href: link, testo: 'Entra nella tua area' },
        notaHtml: 'Se non hai chiesto tu questo link puoi ignorare l\'email: nessuno può entrare senza aprirla.'
      })
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Accesso:', err.message);
    return res.status(503).json({ error: 'Servizio momentaneamente non disponibile. Riprova tra poco.' });
  }
}

/* GET ?codice=...: apre la sessione e porta alla pagina */
function entra(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  var email = leggi(String((req.query && req.query.codice) || ''), 'link');
  if (!email) { res.writeHead(302, { Location: '/account?esito=scaduto' }); return res.end(); }
  var sicuro = !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(String(req.headers.host || ''));
  res.setHeader('Set-Cookie', COOKIE + '=' + encodeURIComponent(crea('sessione', email, GIORNI_SESSIONE * 24 * 60)) +
    '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + GIORNI_SESSIONE * 86400 + (sicuro ? '; Secure' : ''));
  res.writeHead(302, { Location: '/account' });
  return res.end();
}

/* GET: gli ordini dell'email della sessione */
async function ordini(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Metodo non consentito' });
  var email = cookieSessione(req);
  if (!email) return res.status(401).json({ error: 'Accesso richiesto', attiva: !!segreto() });
  try {
    await assicuraSchema();
    var righe = await sql`
      SELECT numero_ordine, articoli, totale_centesimi, stato, creato_il
      FROM ordini WHERE lower(email) = ${email}
      ORDER BY creato_il DESC LIMIT 50`;
    return res.status(200).json({
      email: email,
      ordini: righe.map(function (o) {
        return {
          numeroOrdine: o.numero_ordine, stato: o.stato, totaleCentesimi: o.totale_centesimi, creatoIl: o.creato_il,
          articoli: (Array.isArray(o.articoli) ? o.articoli : []).map(function (a) { return { nome: nomeArticolo(a), qty: a[1] }; })
        };
      })
    });
  } catch (err) {
    console.error('Account:', err.message);
    return res.status(503).json({ error: 'Servizio momentaneamente non disponibile. Riprova tra poco.' });
  }
}

/* POST: chiude la sessione */
function esci(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', COOKIE + '=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  return res.status(200).json({ ok: true });
}

module.exports = { richiedi, entra, ordini, esci, _prova: { crea, leggi } };
