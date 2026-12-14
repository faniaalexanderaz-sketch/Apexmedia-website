/* =============================================================
   BAGNARINO — messaggi automatici modificabili dall'app
   (Altro → Messaggi automatici): la frase d'apertura delle email
   di conferma, di rifiuto e di proposta di un nuovo orario.
   Il resto dell'email (logo, riepilogo, pulsanti) resta protetto.
   Segnaposto ammessi: {nome}, {quando}, {proposta}.
   Salvati in contenuti ('comune', 'messaggi'); li carica
   impostazioni() in cfg.messaggiEmail.
   ============================================================= */
const T = require('./_email-template');
const { inviaEmail } = require('./_email');

const MESSAGGI = {
  conferma: { nome: 'Conferma', quando: 'Parte quando accetti una prenotazione', max: 300, base: T.BASE_MESSAGGI.conferma },
  rifiuto: { nome: 'Rifiuto', quando: 'Parte quando rifiuti una prenotazione', max: 300, base: T.BASE_MESSAGGI.rifiuto },
  rifiutoOccupato: { nome: 'Rifiuto: già occupato', quando: 'Si aggiunge se scegli il motivo “Già occupato”', max: 200, base: T.BASE_MESSAGGI.rifiutoOccupato },
  rifiutoChiuso: { nome: 'Rifiuto: chiuso quel giorno', quando: 'Si aggiunge se scegli il motivo “Chiuso quel giorno”', max: 200, base: T.BASE_MESSAGGI.rifiutoChiuso },
  proposta: { nome: 'Proposta di un altro orario', quando: 'Parte quando proponi un altro giorno o orario', max: 300, base: T.BASE_MESSAGGI.proposta }
};
function errore(codice, messaggio) { const e = new Error(messaggio); e.codice = codice; return e; }

function elenco(cfg) {
  const salvati = cfg.messaggiEmail || {};
  return { segnaposto: ['{nome}', '{quando}', '{proposta}'], messaggi: Object.keys(MESSAGGI).map(k => Object.assign({ id: k, testo: salvati[k] || MESSAGGI[k].base, cambiato: !!salvati[k] }, MESSAGGI[k])) };
}
function pulisci(b) {
  const pronti = {};
  Object.keys((b && b.messaggi) || {}).forEach(k => {
    if (!MESSAGGI[k]) return;
    const t = String(b.messaggi[k] == null ? '' : b.messaggi[k]).replace(/\s+/g, ' ').trim();
    if (t.length > MESSAGGI[k].max) throw errore('DATI', '“' + MESSAGGI[k].nome + '” è troppo lungo: al massimo ' + MESSAGGI[k].max + ' lettere.');
    if (t && t !== MESSAGGI[k].base) pronti[k] = t;
  });
  return pronti;
}
async function salva(b, cfg, q) {
  const dopo = Object.assign({}, cfg.messaggiEmail);
  const arrivati = (b && b.messaggi) || {}, pronti = pulisci(b);
  Object.keys(arrivati).forEach(k => { if (!MESSAGGI[k]) return; if (pronti[k]) dopo[k] = pronti[k]; else delete dopo[k]; });
  await q(`INSERT INTO contenuti (sito, chiave, pubblicato) VALUES ('comune', 'messaggi', $1)
           ON CONFLICT (sito, chiave) DO UPDATE SET pubblicato = EXCLUDED.pubblicato, aggiornato_il = now()`, [JSON.stringify(dopo)]);
  cfg.messaggiEmail = dopo;
  return elenco(cfg);
}
/* una prenotazione finta, per vedere l'email com'è */
function esempio(cfg) {
  const domani = new Date(Date.now() + 3 * 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  const P = require('./_prenotazioni');
  return P.completa({ id: 0, codice: 'BGN-PROVA', pacchetto: 'giornata', fascia: 'mattina', data_inizio: domani, data_fine: domani, prezzo_centesimi: Math.round((cfg.prezzoMezzaGiornata || 10) * 100),
    stato: 'confermata', nome: 'Luca', cognome: 'Rossi', email: 'luca.rossi@esempio.it', telefono: '347 123 4567', note: '' }, cfg);
}
function prepara(quale, cfg, sito, b) {
  const c = Object.assign({}, cfg, { messaggiEmail: Object.assign({}, cfg.messaggiEmail, b ? pulisci(b) : {}) });
  /* nell'anteprima un testo svuotato torna quello di partenza */
  Object.keys((b && b.messaggi) || {}).forEach(k => { if (MESSAGGI[k] && !c.messaggiEmail[k]) delete c.messaggiEmail[k]; });
  const p = esempio(c);
  if (quale === 'conferma') return T.prenotazioneConfermata(p, c, sito);
  if (quale === 'proposta') return T.propostaOrario(p, c, sito, { data: p.data_inizio, fascia: 'pomeriggio' }, sito + '/prenotazione');
  p.motivoRifiuto = quale === 'rifiutoOccupato' ? 'occupato' : quale === 'rifiutoChiuso' ? 'chiuso' : '';
  return T.nonDisponibile(p, c, sito);
}
function anteprima(quale, cfg, sito, b) { const m = prepara(quale, cfg, sito, b); return { oggetto: m.oggetto, html: m.html }; }
async function prova(quale, cfg, sito, email, b) {
  const m = prepara(quale, cfg, sito, b);
  const e = await inviaEmail({ to: email, subject: '[Prova] ' + m.oggetto, html: m.html, testo: m.testo });
  return { ok: true, inviata: !!e.inviata, a: email };
}

module.exports = { MESSAGGI, elenco, salva, anteprima, prova };
