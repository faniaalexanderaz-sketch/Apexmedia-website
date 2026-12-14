/* =============================================================
   BAGNARINO COWORKING — accesso all'app di gestione (/gestione)
   Email + password una volta sola, poi il telefono resta dentro
   per 90 giorni (che ripartono a ogni utilizzo).
   - La password è salvata solo come impronta (scrypt + sale).
   - Nel cookie (HttpOnly, Secure, SameSite=Lax) c'è un gettone
     casuale; nel database solo la sua impronta. Chi legge il
     database non può entrare, chi cambia la password fa uscire
     tutti i telefoni.
   - Recupero password: link via email, valido un'ora, una volta.
   - Primo avvio: se non esiste nessun accesso, nasce quello della
     titolare con l'email di NOTIFICATION_EMAIL e la password
     dell'area riservata di prima (ADMIN_PASSWORD).
   - Due ruoli: "titolare" (Marcella) e "apex" (Apex Media). Fanno
     le stesse cose; solo "apex" aggiorna i numeri di social, Google
     e pubblicità di "Come va". L'accesso di Apex Media nasce da
     solo quando esiste APEX_PASSWORD: email di APEX_EMAIL (se manca,
     quella dello studio), password quella dell'area riservata di prima.
   Le pagine e le API di /gestione controllano la sessione sul
   server: senza sessione non esce nessun dato.
   ============================================================= */
const crypto = require('crypto');
const { q } = require('./_db');
const { emailTitolare, inviaEmail } = require('./_email');
const BASE = require('../config.js');

const COOKIE = 'bgn_gestione';
const GIORNI_SESSIONE = 90;
const MINUTI_RECUPERO = 60;
const PASSWORD_MINIMA = 8;

function errore(codice, messaggio) { const e = new Error(messaggio); e.codice = codice; return e; }
function impronta(v) { return crypto.createHash('sha256').update(String(v)).digest('hex'); }
function gettone() { return crypto.randomBytes(32).toString('base64url'); }

/* la tastiera del telefono "aiuta" troppo: spazi in coda, prima lettera
   maiuscola, trattino lungo al posto di quello corto. Le password si
   confrontano in forma semplice, come nell'area riservata di prima. */
function normalizza(p) {
  return String(p || '').normalize('NFKC').replace(/[‐-―−]/g, '-')
    .replace(/[\s​-‍﻿]+/g, '').toLowerCase();
}
function scrypt(password, sale) {
  return new Promise((ok, no) => crypto.scrypt(normalizza(password), sale, 32, { N: 16384, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k)));
}
async function creaImpronta(password) {
  const sale = crypto.randomBytes(16);
  return 'scrypt$' + sale.toString('base64url') + '$' + (await scrypt(password, sale)).toString('base64url');
}
async function passwordGiusta(password, salvata) {
  const p = String(salvata || '').split('$');
  if (p.length !== 3 || p[0] !== 'scrypt') { await scrypt(password, Buffer.alloc(16)); return false; }
  const attesa = Buffer.from(p[2], 'base64url');
  const calcolata = await scrypt(password, Buffer.from(p[1], 'base64url'));
  return attesa.length === calcolata.length && crypto.timingSafeEqual(attesa, calcolata);
}

function emailAccesso() { return String(process.env.NOTIFICATION_EMAIL || process.env.EMAIL_NOTIFICHE || BASE.azienda.email || '').trim().toLowerCase(); }
/* l'indirizzo con cui entra Apex Media: quello pubblico dello studio, salvo diversa scelta */
const EMAIL_APEX = 'studio@infoapex.eu';
function emailApex() { return String(process.env.APEX_EMAIL || EMAIL_APEX).trim().toLowerCase(); }

/* primo avvio: l'accesso della titolare e, se c'è la sua password, quello di Apex Media */
async function assicuraUtente() {
  const n = await q("SELECT COUNT(*) FILTER (WHERE ruolo <> 'apex')::int AS titolari, COUNT(*) FILTER (WHERE ruolo = 'apex')::int AS apex FROM utenti");
  const email = emailAccesso();
  if (n[0].titolari === 0 && email) {
    /* senza ADMIN_PASSWORD nasce con una password che nessuno conosce:
       si entra la prima volta da "Password dimenticata" */
    const iniziale = process.env.ADMIN_PASSWORD || crypto.randomBytes(24).toString('hex');
    await q("INSERT INTO utenti (email, nome, password_hash, ruolo) VALUES ($1, $2, $3, 'titolare') ON CONFLICT (email) DO NOTHING",
      [email, process.env.GESTIONE_NOME || 'Marcella', await creaImpronta(iniziale)]);
  }
  const apex = emailApex();
  if (n[0].apex === 0 && process.env.APEX_PASSWORD && apex && apex !== email) {
    await q("INSERT INTO utenti (email, nome, password_hash, ruolo) VALUES ($1, 'Apex Media', $2, 'apex') ON CONFLICT (email) DO NOTHING",
      [apex, await creaImpronta(process.env.APEX_PASSWORD)]);
  }
}

/* ---------- cookie ---------- */
function leggiCookie(req, nome) {
  const m = String(req.headers.cookie || '').match(new RegExp('(?:^|; )' + nome + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}
function sicuro(req) { return !/^(localhost|127\.)/.test(String(req.headers.host || '')); }
function scriviCookie(req, res, valore, secondi) {
  res.setHeader('Set-Cookie', COOKIE + '=' + valore + '; HttpOnly; Path=/; Max-Age=' + secondi + '; SameSite=Lax' + (sicuro(req) ? '; Secure' : ''));
}

/* ---------- sessioni ---------- */
async function apriSessione(req, res, utenteId) {
  const t = gettone();
  await q("INSERT INTO sessioni (token_hash, utente_id, scade_il) VALUES ($1, $2, now() + ($3::text || ' days')::interval)", [impronta(t), utenteId, String(GIORNI_SESSIONE)]);
  scriviCookie(req, res, t, GIORNI_SESSIONE * 24 * 60 * 60);
  if (Math.random() < 0.1) await q('DELETE FROM sessioni WHERE scade_il < now()');
}

/* chi sta usando l'app (null = nessuno). Con res, i 90 giorni ripartono
   da oggi quando ne è passato più di uno dall'ultimo rinnovo. */
async function sessione(req, res) {
  const t = leggiCookie(req, COOKIE);
  if (!t || t.length < 20 || t.length > 100) return null;
  let r;
  try {
    r = await q(
      `SELECT u.id, u.email, u.nome, u.ruolo, u.preferenze, s.scade_il < now() + ($2::text || ' days')::interval AS da_rinnovare
       FROM sessioni s JOIN utenti u ON u.id = s.utente_id WHERE s.token_hash = $1 AND s.scade_il > now()`, [impronta(t), String(GIORNI_SESSIONE - 1)]);
  } catch (e) { if (e && e.codice === 'DB_ASSENTE') return null; throw e; }
  if (!r.length) return null;
  if (res && r[0].da_rinnovare) {
    await q("UPDATE sessioni SET scade_il = now() + ($2::text || ' days')::interval, ultimo_uso = now() WHERE token_hash = $1", [impronta(t), String(GIORNI_SESSIONE)]);
    scriviCookie(req, res, t, GIORNI_SESSIONE * 24 * 60 * 60);
  }
  return { id: r[0].id, email: r[0].email, nome: r[0].nome, ruolo: r[0].ruolo === 'apex' ? 'apex' : 'titolare', preferenze: r[0].preferenze || {} };
}

async function chiudiSessione(req, res) {
  const t = leggiCookie(req, COOKIE);
  if (t) await q('DELETE FROM sessioni WHERE token_hash = $1', [impronta(t)]);
  scriviCookie(req, res, '', 0);
}

/* ---------- accesso ---------- */
async function accedi(req, res, email, password) {
  await assicuraUtente();
  email = String(email || '').trim().toLowerCase();
  const u = (await q('SELECT id, password_hash FROM utenti WHERE email = $1', [email]))[0];
  /* si calcola sempre, così il tempo di risposta non dice se l'email esiste */
  const ok = await passwordGiusta(password, u ? u.password_hash : '');
  if (!u || !ok) throw errore('PASSWORD', 'Email o password non corrette. Riprova.');
  await apriSessione(req, res, u.id);
  return { ok: true };
}

/* ---------- recupero password ---------- */
async function chiediRecupero(email, sito) {
  await assicuraUtente();
  email = String(email || '').trim().toLowerCase();
  const u = (await q('SELECT id, email FROM utenti WHERE email = $1', [email]))[0];
  if (!u) return { ok: true };   /* stessa risposta: non si rivela se l'email esiste */
  const t = gettone();
  await q("INSERT INTO recuperi (token_hash, utente_id, scade_il) VALUES ($1, $2, now() + ($3::text || ' minutes')::interval)", [impronta(t), u.id, String(MINUTI_RECUPERO)]);
  const T = require('./_email-template');
  const m = T.recuperoPassword(sito + '/gestione/password?t=' + t);
  const e = await inviaEmail({ to: u.email, subject: m.oggetto, html: m.html });
  return { ok: true, inviata: !!e.inviata };
}

async function recuperoValido(token) {
  const r = await q('SELECT utente_id FROM recuperi WHERE token_hash = $1 AND NOT usato AND scade_il > now()', [impronta(String(token || ''))]);
  return r.length ? r[0].utente_id : null;
}

async function nuovaPassword(req, res, token, password) {
  const utenteId = await recuperoValido(token);
  if (!utenteId) throw errore('LINK_SCADUTO', 'Questo link non vale più. Chiedine uno nuovo da "Password dimenticata".');
  if (normalizza(password).length < PASSWORD_MINIMA) throw errore('DATI', 'La password deve avere almeno ' + PASSWORD_MINIMA + ' caratteri.');
  await q('UPDATE utenti SET password_hash = $2, password_il = now() WHERE id = $1', [utenteId, await creaImpronta(password)]);
  await q('UPDATE recuperi SET usato = true WHERE utente_id = $1', [utenteId]);
  /* escono tutti i telefoni che erano dentro; questo entra subito */
  await q('DELETE FROM sessioni WHERE utente_id = $1', [utenteId]);
  await apriSessione(req, res, utenteId);
  return { ok: true };
}

/* ---------- preferenze di chi usa l'app (testo più grande, guida già vista…) ---------- */
async function salvaPreferenze(utenteId, b) {
  const r = await q('SELECT preferenze FROM utenti WHERE id = $1', [utenteId]);
  const p = Object.assign({}, r.length && r[0].preferenze);
  ['testoGrande', 'guidaVista', 'installaVista'].forEach(k => { if (b && b[k] !== undefined) p[k] = !!b[k]; });
  if (b && (b.ultimoSito === 'coworking' || b.ultimoSito === 'srl')) p.ultimoSito = b.ultimoSito;
  await q('UPDATE utenti SET preferenze = $2 WHERE id = $1', [utenteId, JSON.stringify(p)]);
  return p;
}
/* "Esci da tutti i dispositivi": restano fuori tutti, questo compreso */
async function esciOvunque(req, res, utenteId) {
  await q('DELETE FROM sessioni WHERE utente_id = $1', [utenteId]);
  scriviCookie(req, res, '', 0);
}

/* ---------- link via email: si entra con un tocco, senza password ---------- */
const MINUTI_LINK = 20;
async function chiediLink(email, sito) {
  await assicuraUtente();
  email = String(email || '').trim().toLowerCase();
  const u = (await q('SELECT id, email FROM utenti WHERE email = $1', [email]))[0];
  if (!u) return { ok: true };   /* stessa risposta: non si rivela se l'email esiste */
  const t = 'L' + gettone();
  await q("INSERT INTO recuperi (token_hash, utente_id, scade_il) VALUES ($1, $2, now() + ($3::text || ' minutes')::interval)", [impronta(t), u.id, String(MINUTI_LINK)]);
  const T = require('./_email-template');
  const m = T.linkAccesso(sito + '/gestione/entra?t=' + t, MINUTI_LINK);
  const e = await inviaEmail({ to: u.email, subject: m.oggetto, html: m.html });
  return { ok: true, inviata: !!e.inviata };
}
async function entraConLink(req, res, token) {
  token = String(token || '');
  const r = token.charAt(0) === 'L' ? await q('UPDATE recuperi SET usato = true WHERE token_hash = $1 AND NOT usato AND scade_il > now() RETURNING utente_id', [impronta(token)]) : [];
  if (!r.length) throw errore('LINK_SCADUTO', 'Questo link non vale più. Chiedine uno nuovo dalla pagina di accesso.');
  await apriSessione(req, res, r[0].utente_id);
  return { ok: true };
}

/* ---------- passkey: Face ID, impronta o blocco schermo del telefono ----------
   Nel database resta solo la chiave pubblica: con quella non si può entrare. */
function webauthn() { return require('@simplewebauthn/server'); }
function dominio(req) { return String(req.headers['x-forwarded-host'] || req.headers.host || '').split(':')[0]; }
function origine(req) { const h = String(req.headers['x-forwarded-host'] || req.headers.host || ''); return (sicuro(req) ? 'https://' : 'http://') + h; }
async function nuovaSfida(sfida, utenteId) {
  const id = gettone();
  await q('DELETE FROM sfide WHERE scade_il < now()');
  await q("INSERT INTO sfide (id, sfida, utente_id, scade_il) VALUES ($1, $2, $3, now() + interval '5 minutes')", [id, sfida, utenteId || null]);
  return id;
}
async function prendiSfida(id) {
  const r = await q('DELETE FROM sfide WHERE id = $1 AND scade_il > now() RETURNING sfida, utente_id', [String(id || '')]);
  if (!r.length) throw errore('DATI', 'È passato troppo tempo. Riprova.');
  return r[0];
}
async function elencoPasskey(utenteId) {
  const r = await q('SELECT id, nome, creato_il, ultimo_uso FROM passkey WHERE utente_id = $1 ORDER BY creato_il', [utenteId]);
  return r.map(x => ({ id: x.id, nome: x.nome, creata: x.creato_il, ultimoUso: x.ultimo_uso }));
}
/* dall'app, già dentro: aggiungere questo telefono */
async function passkeyOpzioni(req, utente) {
  const gia = await q('SELECT id FROM passkey WHERE utente_id = $1', [utente.id]);
  const o = await webauthn().generateRegistrationOptions({
    rpName: 'Bagnarino', rpID: dominio(req), userName: utente.email, userDisplayName: utente.nome || utente.email,
    userID: Buffer.from('bgn-' + utente.id), attestationType: 'none',
    excludeCredentials: gia.map(x => ({ id: x.id })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' }
  });
  return { opzioni: o, sfida: await nuovaSfida(o.challenge, utente.id) };
}
async function passkeyRegistra(req, utente, b) {
  const s = await prendiSfida(b && b.sfida);
  if (s.utente_id !== utente.id) throw errore('DATI', 'Riprova.');
  let v;
  try {
    v = await webauthn().verifyRegistrationResponse({ response: b.risposta, expectedChallenge: s.sfida, expectedOrigin: origine(req), expectedRPID: dominio(req), requireUserVerification: false });
  } catch (e) { throw errore('DATI', 'Non sono riuscita ad attivare l’accesso con l’impronta su questo telefono.'); }
  if (!v.verified || !v.registrationInfo) throw errore('DATI', 'Non sono riuscita ad attivare l’accesso con l’impronta su questo telefono.');
  const c = v.registrationInfo.credential;
  const nome = String((b && b.nome) || 'Questo telefono').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Questo telefono';
  await q('INSERT INTO passkey (id, utente_id, chiave_pubblica, contatore, nome) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
    [c.id, utente.id, Buffer.from(c.publicKey).toString('base64url'), c.counter || 0, nome]);
  return { ok: true, nome };
}
async function passkeyTogli(utenteId, id) {
  await q('DELETE FROM passkey WHERE utente_id = $1 AND id = $2', [utenteId, String(id || '')]);
  return { ok: true };
}
/* dalla pagina di accesso: il telefono propone da solo la passkey salvata */
async function passkeySfida(req) {
  const o = await webauthn().generateAuthenticationOptions({ rpID: dominio(req), userVerification: 'preferred' });
  return { opzioni: o, sfida: await nuovaSfida(o.challenge, null) };
}
async function passkeyEntra(req, res, b) {
  const s = await prendiSfida(b && b.sfida);
  const id = String((b && b.risposta && b.risposta.id) || '');
  const r = await q('SELECT id, utente_id, chiave_pubblica, contatore FROM passkey WHERE id = $1', [id]);
  if (!r.length) throw errore('PASSWORD', 'Questo telefono non è ancora collegato. Entra con il link via email.');
  let v;
  try {
    v = await webauthn().verifyAuthenticationResponse({
      response: b.risposta, expectedChallenge: s.sfida, expectedOrigin: origine(req), expectedRPID: dominio(req), requireUserVerification: false,
      credential: { id: r[0].id, publicKey: new Uint8Array(Buffer.from(r[0].chiave_pubblica, 'base64url')), counter: Number(r[0].contatore) }
    });
  } catch (e) { throw errore('PASSWORD', 'Non sono riuscita a riconoscerti. Riprova, oppure entra con il link via email.'); }
  if (!v.verified) throw errore('PASSWORD', 'Non sono riuscita a riconoscerti. Riprova, oppure entra con il link via email.');
  await q('UPDATE passkey SET contatore = $2, ultimo_uso = now() WHERE id = $1', [r[0].id, v.authenticationInfo.newCounter || 0]);
  await apriSessione(req, res, r[0].utente_id);
  return { ok: true };
}

module.exports = {
  salvaPreferenze, esciOvunque, chiediLink, entraConLink, elencoPasskey, passkeyOpzioni, passkeyRegistra, passkeyTogli, passkeySfida, passkeyEntra,
  sessione, accedi, chiudiSessione, chiediRecupero, recuperoValido, nuovaPassword, assicuraUtente,
  normalizza, creaImpronta, passwordGiusta, emailApex, COOKIE, GIORNI_SESSIONE, PASSWORD_MINIMA
};
