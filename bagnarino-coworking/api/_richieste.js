/* =============================================================
   BAGNARINO — richieste dal sito Bagnarino s.r.l.
   "Richiamami", "Chiedi informazioni su un prodotto" e i promemoria
   della verificazione periodica dei registratori di cassa.
   Il sito s.r.l. le consegna a /api/srl (con il segreto); qui si
   salvano, si avvisa la titolare (email + notifica) e si preparano
   per la scheda "Richieste" dell'app.
   Stati di una richiesta: nuova → richiamato → chiusa.
   ============================================================= */
const { q } = require('./_db');
const T = require('./_email-template');
const { avvisaTitolare } = require('./_notifiche');

const TIPI = { registratore: 'registratore di cassa', stampante: 'stampante', calcolatrice: 'calcolatrice', altro: 'altro' };
const STATI = ['nuova', 'richiamato', 'chiusa'];
function errore(codice, messaggio) { const e = new Error(messaggio); e.codice = codice; return e; }
function testo(v, max) { const t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max || 200); return t || null; }
function soloCifre(t) { return String(t || '').replace(/\D/g, ''); }
function internazionale(t) {
  let n = soloCifre(t).replace(/^00/, '');
  if (/^3\d{8,9}$/.test(n) || /^0\d{5,10}$/.test(n)) n = '39' + n;
  return n;
}
function nomeTipo(t) {
  const k = String(t || '').toLowerCase();
  if (/registrator|cassa/.test(k)) return TIPI.registratore;
  if (/stampant/.test(k)) return TIPI.stampante;
  if (/calcolatr/.test(k)) return TIPI.calcolatrice;
  return k && k !== 'altro' ? k : TIPI.altro;
}
function isoValida(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) && !isNaN(new Date(d + 'T12:00:00Z')); }
function dataLunga(iso) { return new Date(iso + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }); }
function chi(r) { return r.attivita || r.nome; }
function telLink(t) { return '<a href="tel:+' + internazionale(t) + '" style="color:#111922;font-weight:700">' + T.h(t) + '</a>'; }

/* ---------- arrivo dal sito ---------- */
async function riceviRichiesta(b, sito) {
  const nome = testo(b && b.nome, 80), telefono = testo(b && b.telefono, 30);
  if (!nome || soloCifre(telefono).length < 6) throw errore('DATI', 'Servono nome e telefono.');
  const r = {
    nome, telefono, attivita: testo(b.attivita, 120), tipo: testo(b.tipo, 40) || 'altro', fascia_oraria: testo(b.fascia_oraria, 60),
    messaggio: testo(b.messaggio, 1200), pagina_origine: testo(b.pagina_origine, 200), utm_source: testo(b.utm_source, 80),
    utm_campaign: testo(b.utm_campaign, 120), modello: testo(b.modello, 120)
  };
  const [riga] = await q(
    `INSERT INTO srl_richieste (nome, attivita, telefono, tipo, fascia_oraria, messaggio, pagina_origine, utm_source, utm_campaign, modello)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [r.nome, r.attivita, r.telefono, r.tipo, r.fascia_oraria, r.messaggio, r.pagina_origine, r.utm_source, r.utm_campaign, r.modello]);
  r.id = riga.id;
  /* l'oggetto dice subito da quale sito arriva e cosa serve */
  const oggetto = r.modello
    ? '[Bagnarino S.r.l.] Informazioni su ' + r.modello + ' · ' + chi(r)
    : '[Bagnarino S.r.l.] Da richiamare · ' + chi(r) + ', ' + nomeTipo(r.tipo);
  const corpo = T.sTitolo(r.modello ? 'Chiede informazioni' : 'Da richiamare') + T.sRighe([
    ['Chi', r.nome + (r.attivita ? ' · ' + r.attivita : '')],
    ['Telefono', telLink(r.telefono), true],
    ['Per cosa', r.modello ? r.modello : nomeTipo(r.tipo)],
    r.fascia_oraria ? ['Quando richiamare', r.fascia_oraria] : null,
    r.messaggio ? ['Messaggio', r.messaggio] : null
  ]) + T.sBottone(sito + '/gestione?srl=' + r.id, 'Apri nell’app', true);
  const esito = await avvisaTitolare({
    oggetto, html: T.layoutSemplice({ titolo: 'Richiesta dal sito Bagnarino s.r.l.', anteprima: chi(r) + ' · ' + r.telefono, corpo }),
    testo: oggetto + ' · ' + r.telefono, tipo: 'richieste',
    push: { titolo: r.modello ? 'Chiede informazioni · ' + chi(r) : 'Da richiamare · ' + chi(r), corpo: (r.modello || nomeTipo(r.tipo)) + ' · ' + r.telefono, url: '/gestione?srl=' + r.id, tag: 'srl-' + r.id }
  });
  return { ok: true, id: r.id, email: !!(esito.email && esito.email.inviata) };
}

async function ricevePromemoria(b, sito) {
  const nome = testo(b && b.nome, 80), telefono = testo(b && b.telefono, 30);
  if (!nome || soloCifre(telefono).length < 6 || !isoValida(b.scadenza)) throw errore('DATI', 'Servono nome, telefono e data di scadenza.');
  const r = { nome, telefono, attivita: testo(b.attivita, 120), email: testo(b.email, 120), modello: testo(b.modello, 120),
    ultima: isoValida(b.ultima_verifica) ? b.ultima_verifica : null, scadenza: b.scadenza };
  const [riga] = await q(
    `INSERT INTO srl_promemoria (nome, attivita, telefono, email, modello, ultima_verifica, scadenza) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [r.nome, r.attivita, r.telefono, r.email, r.modello, r.ultima, r.scadenza]);
  const oggetto = '[Bagnarino S.r.l.] Nuovo promemoria verifica · ' + chi(r) + ', scade il ' + dataLunga(r.scadenza);
  const corpo = T.sTitolo('Promemoria della verifica') + T.sTesto('Un cliente ha chiesto di essere avvisato prima della scadenza della verifica del registratore.') + T.sRighe([
    ['Chi', r.nome + (r.attivita ? ' · ' + r.attivita : '')], ['Telefono', telLink(r.telefono), true],
    r.email ? ['Email', r.email] : null, r.modello ? ['Registratore', r.modello] : null, ['Scade il', dataLunga(r.scadenza)]
  ]) + T.sBottone(sito + '/gestione?verifiche=1', 'Apri nell’app', true);
  const esito = await avvisaTitolare({ oggetto, html: T.layoutSemplice({ titolo: 'Promemoria verifica', anteprima: chi(r), corpo }), testo: oggetto, rispondiA: r.email || undefined });
  return { ok: true, id: riga.id, email: !!(esito.email && esito.email.inviata) };
}

/* ogni mattina: le verifiche che scadono entro 30 giorni, una email per cliente, una volta sola */
async function avvisaScadenze(sito, adesso) {
  const oggi = (adesso || new Date()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  const r = await q(`SELECT id, nome, attivita, telefono, email, modello, to_char(scadenza, 'YYYY-MM-DD') AS scadenza FROM srl_promemoria
                     WHERE NOT avvisato AND richiamato_il IS NULL AND scadenza <= ($1::date + 30) ORDER BY scadenza LIMIT 40`, [oggi]);
  let inviate = 0;
  for (const p of r) {
    const oggetto = '[Bagnarino S.r.l.] Verifica in scadenza il ' + dataLunga(p.scadenza) + ' · ' + chi(p);
    const corpo = T.sTitolo('Verifica in scadenza') + T.sRighe([
      ['Chi', p.nome + (p.attivita ? ' · ' + p.attivita : '')], ['Telefono', telLink(p.telefono), true],
      p.modello ? ['Registratore', p.modello] : null, ['Scade il', dataLunga(p.scadenza)]
    ]) + T.sBottone(sito + '/gestione?verifiche=1', 'Apri nell’app', true);
    const esito = await avvisaTitolare({
      oggetto, html: T.layoutSemplice({ titolo: 'Verifica in scadenza', anteprima: chi(p) + ' · ' + dataLunga(p.scadenza), corpo }), testo: oggetto, rispondiA: p.email || undefined, tipo: 'verifiche',
      push: { titolo: 'Verifica in scadenza · ' + chi(p), corpo: 'Scade il ' + dataLunga(p.scadenza) + ' · ' + p.telefono, url: '/gestione?verifiche=1', tag: 'verifica-' + p.id }
    });
    if (esito.email && esito.email.inviata) { inviate++; await q('UPDATE srl_promemoria SET avvisato = true WHERE id = $1', [p.id]); }
  }
  return { trovate: r.length, inviate };
}

/* ---------- per l'app ---------- */
function riga(r) {
  const tel = internazionale(r.telefono);
  return {
    id: r.id, nome: r.nome, attivita: r.attivita || '', chi: chi(r), telefono: r.telefono, telefonoLink: tel ? '+' + tel : '', whatsapp: tel,
    tipo: nomeTipo(r.tipo), modello: r.modello || '', messaggio: r.messaggio || '', pagina: r.pagina_origine || '', orario: r.fascia_oraria || '',
    stato: r.stato, note: r.note || '', ricevuta: r.creato_il, informazioni: !!r.modello
  };
}
async function elenco(filtro) {
  const dove = filtro === 'chiuse' ? "stato = 'chiusa'" : filtro === 'tutte' ? 'true' : "stato IN ('nuova', 'richiamato')";
  const r = await q('SELECT * FROM srl_richieste WHERE ' + dove + " ORDER BY (stato = 'nuova') DESC, creato_il DESC LIMIT 150");
  const n = await q("SELECT stato, COUNT(*)::int AS n FROM srl_richieste GROUP BY stato");
  const conta = s => (n.find(x => x.stato === s) || { n: 0 }).n;
  return { filtro: filtro || 'da-richiamare', richieste: r.map(riga), nuove: conta('nuova'), richiamate: conta('richiamato'), chiuse: conta('chiusa') };
}
async function nuove(limite) {
  const r = await q("SELECT * FROM srl_richieste WHERE stato = 'nuova' ORDER BY creato_il DESC LIMIT $1", [limite || 10]);
  return r.map(riga);
}
async function contaNuove() { return (await q("SELECT COUNT(*)::int AS n FROM srl_richieste WHERE stato = 'nuova'"))[0].n; }
async function leggi(id) {
  const r = await q('SELECT * FROM srl_richieste WHERE id = $1', [parseInt(id, 10) || 0]);
  if (!r.length) throw errore('NON_TROVATA', 'Questa richiesta non c’è più.');
  return riga(r[0]);
}
async function cambiaStato(id, stato) {
  if (STATI.indexOf(stato) === -1) throw errore('DATI', 'Stato non valido.');
  const r = await q('UPDATE srl_richieste SET stato = $2, aggiornato_il = now() WHERE id = $1 RETURNING *', [parseInt(id, 10) || 0, stato]);
  if (!r.length) throw errore('NON_TROVATA', 'Questa richiesta non c’è più.');
  return riga(r[0]);
}
async function salvaNota(id, nota) {
  const r = await q('UPDATE srl_richieste SET note = $2, aggiornato_il = now() WHERE id = $1 RETURNING *', [parseInt(id, 10) || 0, String(nota || '').trim().slice(0, 2000)]);
  if (!r.length) throw errore('NON_TROVATA', 'Questa richiesta non c’è più.');
  return riga(r[0]);
}
/* verifiche: prima quelle che scadono prima; quelle già richiamate restano in fondo per 60 giorni */
async function verifiche(adesso) {
  const oggi = (adesso || new Date()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  const r = await q(`SELECT id, nome, attivita, telefono, email, modello, note, to_char(scadenza, 'YYYY-MM-DD') AS scadenza, richiamato_il, (scadenza - $1::date) AS giorni
                     FROM srl_promemoria WHERE richiamato_il IS NULL OR richiamato_il > now() - interval '60 days'
                     ORDER BY (richiamato_il IS NOT NULL), scadenza LIMIT 200`, [oggi]);
  return { oggi, verifiche: r.map(p => {
    const tel = internazionale(p.telefono);
    return { id: p.id, nome: p.nome, attivita: p.attivita || '', chi: chi(p), telefono: p.telefono, telefonoLink: tel ? '+' + tel : '', whatsapp: tel, email: p.email || '',
      modello: p.modello || '', scadenza: p.scadenza, giorni: Number(p.giorni), richiamato: !!p.richiamato_il, note: p.note || '' };
  }) };
}
async function verificaRichiamata(id, fatto) {
  const r = await q('UPDATE srl_promemoria SET richiamato_il = ' + (fatto === false ? 'NULL' : 'now()') + ' WHERE id = $1 RETURNING id', [parseInt(id, 10) || 0]);
  if (!r.length) throw errore('NON_TROVATA', 'Questo promemoria non c’è più.');
  return { ok: true };
}

module.exports = { riceviRichiesta, ricevePromemoria, avvisaScadenze, elenco, nuove, contaNuove, leggi, cambiaStato, salvaNota, verifiche, verificaRichiamata, nomeTipo };
