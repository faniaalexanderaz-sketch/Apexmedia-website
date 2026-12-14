/* =============================================================
   BAGNARINO COWORKING — impostazioni correnti
   Base: config.js. Sopra: le modifiche fatte dalla titolare
   nell'area riservata (tabella impostazioni, chiave 'config').
   Il listino si fonde per id: si può cambiare un prezzo senza
   riscrivere tutta la formula.
   ============================================================= */
const BASE = require('../config.js');
const { q, disponibile } = require('./_db');

function copia(o) { return JSON.parse(JSON.stringify(o)); }

function fondi(base, extra) {
  if (!extra || typeof extra !== 'object') return base;
  Object.keys(extra).forEach(k => {
    const v = extra[k];
    if (k === 'listino' && Array.isArray(v)) {
      base.listino = base.listino.map(p => {
        const m = v.find(x => x && x.id === p.id);
        return m ? Object.assign({}, p, m) : p;
      });
    } else if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      base[k] = fondi(base[k], v);
    } else {
      base[k] = v;
    }
  });
  return base;
}

/* le modifiche salvate (oggetto parziale). Gli orari fissi non esistono
   più: se sono rimasti salvati da prima, non tornano sul sito. */
async function modifiche() {
  if (!disponibile()) return {};
  try {
    const r = await q("SELECT valore FROM impostazioni WHERE chiave = 'config'");
    const m = r.length ? r[0].valore : {};
    if (m && m.orari) delete m.orari;
    /* le foto di base prendono sempre i testi di config.js: così una
       correzione fatta lì (es. niente più stampanti) vale anche per le
       foto già salvate dall'app */
    if (m && Array.isArray(m.galleria)) {
      m.galleria = m.galleria.map(f => {
        const b = f && (BASE.galleria || []).find(x => x.id === f.id);
        return b ? Object.assign({}, f, { alt: b.alt, didascalia: b.didascalia }) : f;
      });
    }
    return m || {};
  } catch (e) { return {}; }
}

/* impostazioni complete: config.js + modifiche + chiusure dal database.
   chiusureTutte = giorni chiusi per intero; chiusureFasce = mezze giornate */
async function impostazioni() {
  const cfg = fondi(copia(BASE), await modifiche());
  cfg.chiusureTutte = (cfg.chiusure || []).slice();
  cfg.chiusureFasce = {};
  if (disponibile()) {
    try {
      const r = await q("SELECT to_char(data, 'YYYY-MM-DD') AS d, fascia FROM chiusure");
      r.forEach(x => {
        if (x.fascia === 'mattina' || x.fascia === 'pomeriggio') cfg.chiusureFasce[x.d] = x.fascia;
        else cfg.chiusureTutte.push(x.d);
      });
    } catch (e) { /* tabella non pronta: solo config.js */ }
    try { await sopra(cfg); } catch (e) { /* tabella dei contenuti non pronta */ }
  }
  return cfg;
}

/* Quello che la titolare cambia da "Dati dell'attività" e da "Prezzi":
   - telefono, WhatsApp, email, indirizzo e apertura valgono per i due siti;
   - un prezzo in offerta vale fino alla sua data, poi torna quello pieno;
   - l'email degli avvisi salvata nell'app vince sulla variabile d'ambiente. */
async function sopra(cfg) {
  const r = await q("SELECT sito, chiave, pubblicato FROM contenuti WHERE (sito = 'comune' AND chiave IN ('dati', 'notifiche', 'messaggi')) OR (sito = 'coworking' AND chiave = 'prezzi')");
  const scelte = (r.find(x => x.chiave === 'notifiche') || {}).pubblicato || {};
  require('./_notifiche').impostaPushSpente({ prenotazioni: scelte.prenotazioni === false, richieste: scelte.richieste === false, verifiche: scelte.verifiche === false });
  cfg.messaggiEmail = (r.find(x => x.chiave === 'messaggi') || {}).pubblicato || {};
  const email = require('./_email');
  const d = (r.find(x => x.sito === 'comune' && x.chiave === 'dati') || {}).pubblicato;
  email.impostaNotifiche(d && d.emailNotifiche ? d.emailNotifiche : '');
  if (d) {
    const cifre = t => String(t || '').replace(/\D/g, '').replace(/^(0039|39)(?=3\d{8,9}$)/, '');
    if (d.telefono) { cfg.contatti.cellulareVisibile = d.telefono; cfg.contatti.cellulare = '+39' + cifre(d.telefono); }
    if (d.whatsapp) cfg.contatti.whatsapp = '39' + cifre(d.whatsapp);
    if (d.telefonoFisso) { cfg.azienda.telefonoFissoVisibile = d.telefonoFisso; cfg.azienda.telefonoFisso = '+39' + String(d.telefonoFisso).replace(/\D/g, ''); }
    ['email', 'indirizzo', 'cap', 'citta', 'provincia'].forEach(k => { if (d[k]) cfg.azienda[k] = d[k]; });
    if (d.aperturaCoworking && cfg.apertura) cfg.apertura.testo = d.aperturaCoworking;
    cfg.social = { instagram: d.instagram || '', facebook: d.facebook || '' };
  }
  const prezzi = (r.find(x => x.sito === 'coworking') || {}).pubblicato;
  if (prezzi) {
    const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
    cfg.offerte = {};
    Object.keys(prezzi).forEach(id => {
      const p = prezzi[id];
      if (!p || p.offerta == null || (p.offertaFino && p.offertaFino < oggi)) return;
      if (id === 'mezza') { cfg.offerte.mezza = { pieno: cfg.prezzoMezzaGiornata, fino: p.offertaFino || null }; cfg.prezzoMezzaGiornata = p.offerta; return; }
      const voce = cfg.listino.find(x => x.id === id);
      if (voce) { cfg.offerte[id] = { pieno: voce.prezzo, fino: p.offertaFino || null }; voce.prezzo = p.offerta; }
    });
  }
}

function pacchetto(cfg, id) { return cfg.listino.find(p => p.id === id) || null; }

module.exports = { impostazioni, modifiche, fondi, pacchetto, BASE };
