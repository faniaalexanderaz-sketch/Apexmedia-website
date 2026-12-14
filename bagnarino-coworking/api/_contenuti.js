/* =============================================================
   BAGNARINO — contenuti dei due siti, gestiti dall'app (/gestione → Siti)
   Un solo posto per i testi, le foto, i prezzi e gli elenchi del
   sito del coworking e del sito Bagnarino s.r.l.

   - Ogni sito descrive i propri campi in un "modello" (nomi in
     italiano semplice, lunghezza massima, valore di partenza):
       coworking → api/_modello-coworking.json (node strumenti/modello.js)
       srl       → {SITO_SRL_URL}/api/modello (l'ultima copia letta
                   resta nel database, per quando il sito non risponde)
   - Tabella `contenuti` (sito, chiave): `pubblicato` è quello che si
     vede sul sito, `bozza` le modifiche non ancora pubblicate.
       chiave 'testi'      { chiaveCampo: testo }          solo i cambiati
       chiave 'foto'       { chiaveCampo: { url, alt } }
       chiave 'prezzi'     { id: { prezzo, mostra, offerta, offertaFino } }
       chiave 'elenco:ID'  [ { id, visibile, …campi } ]    elenco completo
       sito 'comune', chiave 'dati'  telefono, email, indirizzo, apertura…
     Nelle bozze di testi, foto e prezzi `null` vuol dire "torna al
     valore di partenza".
   - Pubblicare: la bozza diventa `pubblicato`, quello che c'era
     prima finisce in `contenuti_versioni` (cronologia), il sito
     giusto viene avvisato di aggiornarsi.
   - Quello che si elimina va nel `cestino` per 30 giorni.
   Il design non si tocca da qui: solo contenuti, con i limiti di
   lunghezza decisi dal modello.
   ============================================================= */
const crypto = require('crypto');
const { q } = require('./_db');
const BASE = require('../config.js');
const token = require('./_token');

const SITI = {
  coworking: { nome: 'Coworking', colore: '#5E7A5F', descrizione: 'Il sito per prenotare una postazione' },
  srl: { nome: 'Bagnarino s.r.l.', colore: '#1B2A3A', descrizione: 'Assistenza e prodotti Olivetti' }
};
const GIORNI_CESTINO = 30;

function errore(codice, messaggio, extra) { const e = new Error(messaggio); e.codice = codice; if (extra) e.extra = extra; return e; }
function copia(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
function senzaBarra(u) { return String(u || '').trim().replace(/\/+$/, ''); }
function oggiIso() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }); }

/* gli indirizzi dei due siti stanno solo nelle variabili d'ambiente */
function urlSito(sito) {
  if (sito === 'srl') return senzaBarra(process.env.SITO_SRL_URL);
  return senzaBarra(process.env.SITO_COWORKING_URL || process.env.SITO_URL);
}
function controllaSito(sito) { if (!SITI[sito]) throw errore('DATI', 'Sito sconosciuto.'); return sito; }

/* ---------- modello ---------- */
let modelloCoworking = null;
function leggiModelloCoworking() {
  if (modelloCoworking) return modelloCoworking;
  try { modelloCoworking = require('./_modello-coworking.json'); } catch (e) { modelloCoworking = { sito: 'coworking', pagine: [], elenchi: [], prezzi: [] }; }
  return modelloCoworking;
}
/* i prezzi del coworking nascono dal listino: sono gli stessi che usa il motore delle prenotazioni */
function prezziCoworking(cfg) {
  const voci = [{ id: 'mezza', gruppo: 'Postazioni', nome: 'Mezza giornata', unita: 'mattina o pomeriggio', base: cfg.prezzoMezzaGiornata, sempreVisibile: true }];
  (cfg.listino || []).forEach(p => {
    if (p.id === 'sala' && !(cfg.sala && cfg.sala.attiva)) return;
    voci.push({ id: p.id, gruppo: p.id === 'sala' ? 'Sale' : p.id === 'giornata' ? 'Postazioni' : 'Pacchetti', nome: p.nome, unita: p.unita || '', base: p.prezzo, sempreVisibile: true });
  });
  return voci;
}

const memoria = { srl: null, quando: 0 };
let leggiRemoto = async function (url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(4000), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error('stato ' + r.status);
  return r.json();
};
function impostaLettore(f) { leggiRemoto = f; memoria.srl = null; memoria.quando = 0; }

async function modelloSrl() {
  if (memoria.srl && Date.now() - memoria.quando < 60000) return memoria.srl;
  const base = urlSito('srl');
  let m = null;
  if (base) {
    try {
      m = await leggiRemoto(base + '/api/modello');
      if (!m || !Array.isArray(m.pagine)) m = null;
    } catch (e) { m = null; }
  }
  if (m) {
    await q(`INSERT INTO contenuti (sito, chiave, pubblicato) VALUES ('srl', '_modello', $1)
             ON CONFLICT (sito, chiave) DO UPDATE SET pubblicato = EXCLUDED.pubblicato, aggiornato_il = now()`, [JSON.stringify(m)]);
  } else {
    const r = await q("SELECT pubblicato FROM contenuti WHERE sito = 'srl' AND chiave = '_modello'");
    m = r.length ? r[0].pubblicato : { sito: 'srl', pagine: [], elenchi: [], prezzi: [] };
  }
  memoria.srl = m; memoria.quando = Date.now();
  return m;
}
async function modello(sito, cfg) {
  if (sito === 'srl') { const m = await modelloSrl(); return { sito, pagine: m.pagine || [], elenchi: m.elenchi || [], prezzi: m.prezzi || [] }; }
  const m = leggiModelloCoworking();
  return { sito, pagine: m.pagine || [], elenchi: m.elenchi || [], prezzi: cfg ? prezziCoworking(cfg) : [] };
}
/* chiave del campo → { campo, pagina, sezione } */
function indice(m) {
  const mappa = {};
  m.pagine.forEach(p => (p.sezioni || []).forEach(s => (s.campi || []).forEach(c => { mappa[c.chiave] = { campo: c, pagina: p, sezione: s }; })));
  return mappa;
}

/* ---------- lettura e scrittura delle righe ---------- */
async function righe(sito) {
  const r = await q('SELECT chiave, pubblicato, bozza, aggiornato_il, pubblicato_il FROM contenuti WHERE sito = $1', [sito]);
  const m = {};
  r.forEach(x => { m[x.chiave] = x; });
  return m;
}
async function scrivi(sito, chiave, campi) {
  const ha = k => Object.prototype.hasOwnProperty.call(campi, k);
  await q(
    `INSERT INTO contenuti (sito, chiave, pubblicato, bozza, pubblicato_il) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (sito, chiave) DO UPDATE SET
       pubblicato = CASE WHEN $6 THEN EXCLUDED.pubblicato ELSE contenuti.pubblicato END,
       bozza = CASE WHEN $7 THEN EXCLUDED.bozza ELSE contenuti.bozza END,
       pubblicato_il = CASE WHEN $6 THEN now() ELSE contenuti.pubblicato_il END,
       aggiornato_il = now()`,
    [sito, chiave, ha('pubblicato') ? JSON.stringify(campi.pubblicato) : null, ha('bozza') && campi.bozza != null ? JSON.stringify(campi.bozza) : null,
      ha('pubblicato') ? new Date() : null, ha('pubblicato'), ha('bozza')]);
}
function vuoto(o) { return !o || (typeof o === 'object' && !Array.isArray(o) && !Object.keys(o).length); }
/* pubblicato + bozza (null nella bozza = torna al valore di partenza) */
function unisci(pubblicato, bozza) {
  const r = Object.assign({}, pubblicato);
  Object.keys(bozza || {}).forEach(k => { if (bozza[k] === null) delete r[k]; else r[k] = bozza[k]; });
  return r;
}

/* ---------- prezzi: l'offerta vale fino alla sua data, poi sparisce da sola ---------- */
function prezzoEffettivo(v, base, oggi) {
  const r = { prezzo: v && v.prezzo != null ? v.prezzo : base.base, mostra: v && v.mostra != null ? !!v.mostra : base.mostra !== false };
  if (v && v.offerta != null && (!v.offertaFino || v.offertaFino >= oggi)) { r.offerta = v.offerta; if (v.offertaFino) r.offertaFino = v.offertaFino; }
  return r;
}

/* ---------- dati comuni ai due siti ---------- */
function soloCifre(t) { return String(t || '').replace(/\D/g, ''); }
function nazionale(t) { return soloCifre(t).replace(/^(0039|39)(?=3\d{8,9}$)/, ''); }
function telefonoVisibile(n) {
  const c = nazionale(n);
  if (/^3\d{8,9}$/.test(c)) return c.slice(0, 3) + ' ' + c.slice(3, 6) + ' ' + c.slice(6);
  const f = soloCifre(n).replace(/^(0039|39)(?=0)/, '');
  return /^0\d{5,10}$/.test(f) ? f.slice(0, 4) + ' ' + f.slice(4) : c;
}
/* i valori di partenza arrivano dalla configurazione del coworking (già con le modifiche fatte prima dall'app) */
function comuneBase(cfg) {
  const a = cfg.azienda || {}, c = cfg.contatti || {};
  return {
    telefono: c.cellulareVisibile || '', whatsapp: telefonoVisibile(c.whatsapp), telefonoFisso: a.telefonoFissoVisibile || '',
    email: a.email || '', indirizzo: a.indirizzo || '', cap: a.cap || '', citta: a.citta || '', provincia: a.provincia || '',
    aperturaCoworking: (cfg.apertura && cfg.apertura.testo) || '', aperturaSrl: 'Su appuntamento, tutti i giorni',
    instagram: '', facebook: '', emailNotifiche: ''
  };
}
const CAMPI_COMUNE = {
  telefono: { etichetta: 'Telefono', aiuto: 'Il numero che si chiama toccando “Chiama” sui due siti', max: 20, obbligatorio: true },
  whatsapp: { etichetta: 'WhatsApp', aiuto: 'Il cellulare che riceve i messaggi dai pulsanti WhatsApp', max: 20, obbligatorio: true },
  telefonoFisso: { etichetta: 'Telefono fisso del negozio', aiuto: 'Compare in fondo alle pagine', max: 20 },
  email: { etichetta: 'Email scritta sui siti', aiuto: 'L’indirizzo che i clienti leggono sui due siti', max: 80, obbligatorio: true },
  indirizzo: { etichetta: 'Via e numero', aiuto: 'Per esempio: Corso Lamarmora 46', max: 60, obbligatorio: true },
  cap: { etichetta: 'CAP', aiuto: 'Cinque numeri', max: 5, obbligatorio: true },
  citta: { etichetta: 'Città', aiuto: '', max: 40, obbligatorio: true },
  provincia: { etichetta: 'Provincia', aiuto: 'Due lettere, per esempio AL', max: 2, obbligatorio: true },
  aperturaCoworking: { etichetta: 'Apertura del coworking', aiuto: 'La frase che dice quando è aperto il coworking', max: 60, obbligatorio: true },
  aperturaSrl: { etichetta: 'Apertura del negozio', aiuto: 'La frase che dice quando è aperto il negozio', max: 60, obbligatorio: true },
  instagram: { etichetta: 'Pagina Instagram', aiuto: 'L’indirizzo completo, per esempio https://instagram.com/bagnarino. Vuoto = non compare', max: 120 },
  facebook: { etichetta: 'Pagina Facebook', aiuto: 'L’indirizzo completo. Vuoto = non compare', max: 120 },
  emailNotifiche: { etichetta: 'Email dove ricevi gli avvisi', aiuto: 'Qui arrivano prenotazioni e richieste dei due siti. Vuoto = info@bagnarino.it', max: 80 }
};
async function comune(cfg, riga) {
  if (riga === undefined) { const r = await q("SELECT pubblicato FROM contenuti WHERE sito = 'comune' AND chiave = 'dati'"); riga = r.length ? r[0].pubblicato : null; }
  return Object.assign(comuneBase(cfg), riga || {});
}
/* come li vuole il sito: numeri già pronti per tel: e wa.me */
function comunePerSito(d, sito) {
  const tel = nazionale(d.telefono), wa = nazionale(d.whatsapp), fisso = soloCifre(d.telefonoFisso);
  return {
    telefono: telefonoVisibile(d.telefono), telefonoE164: tel ? '+39' + tel : '', whatsapp: wa ? '39' + wa : '',
    telefonoFisso: d.telefonoFisso, telefonoFissoE164: fisso ? '+39' + fisso : '', email: d.email,
    indirizzo: d.indirizzo, cap: d.cap, citta: d.citta, provincia: d.provincia,
    apertura: sito === 'srl' ? d.aperturaSrl : d.aperturaCoworking, social: { instagram: d.instagram || '', facebook: d.facebook || '' }
  };
}
async function salvaComune(b, cfg, utente) {
  const prima = await comune(cfg), dopo = {};
  Object.keys(CAMPI_COMUNE).forEach(k => {
    const c = CAMPI_COMUNE[k];
    const v = String(b && b[k] != null ? b[k] : prima[k] || '').replace(/\s+/g, ' ').trim();
    if (c.obbligatorio && !v) throw errore('DATI', 'Manca: ' + c.etichetta + '.');
    if (v.length > c.max) throw errore('DATI', c.etichetta + ': al massimo ' + c.max + ' lettere.');
    dopo[k] = v;
  });
  if (!/^(3\d{8,9}|0\d{5,10})$/.test(nazionale(dopo.telefono))) throw errore('DATI', 'Controlla il numero di telefono: per esempio 347 123 4567.');
  if (!/^3\d{8,9}$/.test(nazionale(dopo.whatsapp))) throw errore('DATI', 'Controlla il numero di WhatsApp: deve essere un cellulare, per esempio 347 123 4567.');
  if (dopo.telefonoFisso && !/^0\d{5,10}$/.test(soloCifre(dopo.telefonoFisso))) throw errore('DATI', 'Controlla il telefono fisso: per esempio 0131 444845.');
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email.test(dopo.email)) throw errore('DATI', 'Controlla l’email scritta sui siti.');
  if (dopo.emailNotifiche && !email.test(dopo.emailNotifiche)) throw errore('DATI', 'Controlla l’email dove ricevi gli avvisi.');
  if (!/^\d{5}$/.test(dopo.cap)) throw errore('DATI', 'Il CAP ha cinque numeri.');
  ['instagram', 'facebook'].forEach(k => { if (dopo[k] && !/^https:\/\/[^\s]+$/.test(dopo[k])) throw errore('DATI', 'L’indirizzo di ' + CAMPI_COMUNE[k].etichetta + ' deve iniziare con https://'); });
  dopo.telefono = telefonoVisibile(dopo.telefono); dopo.whatsapp = telefonoVisibile(dopo.whatsapp);
  dopo.provincia = dopo.provincia.toUpperCase(); dopo.email = dopo.email.toLowerCase(); dopo.emailNotifiche = dopo.emailNotifiche.toLowerCase();
  const cambiati = Object.keys(dopo).filter(k => dopo[k] !== (prima[k] || ''));
  if (!cambiati.length) return { dati: dopo, cambiati: 0 };
  await versione('comune', 'dati', prima, 'Dati dell’attività: ' + cambiati.map(k => CAMPI_COMUNE[k].etichetta).join(', '), utente);
  await scrivi('comune', 'dati', { pubblicato: dopo });
  await registra(utente, 'dati-attivita', cambiati.map(k => CAMPI_COMUNE[k].etichetta).join(', '));
  const avvisi = await avvisaSiti(['coworking', 'srl']);
  return { dati: dopo, cambiati: cambiati.length, siti: avvisi };
}

/* ---------- registro attività e cronologia ---------- */
async function registra(utente, azione, dettagli) {
  try {
    await q('INSERT INTO registro (utente_id, chi, ruolo, azione, dettagli) VALUES ($1, $2, $3, $4, $5)',
      [utente && utente.id || null, (utente && (utente.nome || utente.email)) || '', (utente && utente.ruolo) || '', azione, String(dettagli || '').slice(0, 600)]);
  } catch (e) { /* il registro non deve mai fermare un'azione */ }
}
async function versione(sito, chiave, valore, riepilogo, utente) {
  await q('INSERT INTO contenuti_versioni (sito, chiave, valore, riepilogo, autore) VALUES ($1, $2, $3, $4, $5)',
    [sito, chiave, JSON.stringify(valore == null ? null : valore), String(riepilogo || '').slice(0, 400), (utente && (utente.nome || utente.email)) || '']);
}

/* ---------- avvisare i siti che c'è qualcosa di nuovo ----------
   s.r.l.: POST /api/revalidate con il segreto. Coworking: legge
   /api/impostazioni, che resta in memoria pochi secondi. */
let avvisaRemoto = async function (url, segreto) {
  const r = await fetch(url, { method: 'POST', headers: { 'x-revalidate-secret': segreto }, signal: AbortSignal.timeout(5000) });
  return r.ok;
};
function impostaAvviso(f) { avvisaRemoto = f; }
async function avvisaSiti(siti) {
  const esito = {};
  for (const s of siti) {
    if (s !== 'srl') { esito[s] = true; continue; }
    const base = urlSito('srl'), segreto = process.env.REVALIDATE_SECRET || '';
    if (!base || !segreto) { esito.srl = false; continue; }
    try { esito.srl = await avvisaRemoto(base + '/api/revalidate', segreto); } catch (e) { esito.srl = false; }
  }
  return esito;
}

/* ---------- controllo dei valori ---------- */
function pulisciTesto(v, lungo) {
  let t = String(v == null ? '' : v).replace(/\r/g, '');
  t = lungo ? t.split('\n').map(r => r.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim() : t.replace(/\s+/g, ' ').trim();
  return t;
}
function fotoValida(v) {
  if (!v || typeof v !== 'object') return null;
  const url = String(v.url || '');
  /* solo foto caricate dall'app (database o Vercel Blob) oppure quelle già nel sito */
  if (!/^\/api\/foto\?id=[a-f0-9]{16}&t=[pg]$/.test(url) && !/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[\w\-./%]+$/i.test(url) && !/^\/[\w\-./]+\.(webp|jpe?g|png|avif)$/i.test(url)) return null;
  return { url, alt: pulisciTesto(v.alt).slice(0, 160) };
}
function controllaCampo(campo, v) {
  if (campo.tipo === 'foto') {
    const f = fotoValida(v);
    if (!f) throw errore('DATI', 'Non sono riuscita a leggere la foto. Riprova con un’altra.');
    return f;
  }
  if (campo.tipo === 'interruttore') return !!v;
  if (campo.tipo === 'numero' || campo.tipo === 'prezzo') {
    if (v === '' || v == null) return null;
    const n = Math.round(Number(String(v).replace(',', '.')) * 100) / 100;
    if (!Number.isFinite(n) || n < 0 || n > 100000) throw errore('DATI', campo.etichetta + ': scrivi solo il numero, per esempio 145.');
    return n;
  }
  const t = pulisciTesto(v, campo.tipo === 'testo-lungo');
  if (campo.max && t.length > campo.max) throw errore('DATI', '“' + campo.etichetta + '” è troppo lungo: al massimo ' + campo.max + ' lettere (ora sono ' + t.length + ').');
  return t;
}
function uguali(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

/* ---------- bozze ---------- */
async function salvaBozza(sito, b, cfg, utente) {
  controllaSito(sito);
  const m = await modello(sito, cfg), ind = indice(m), r = await righe(sito), oggi = oggiIso();
  const fatto = { testi: 0, foto: 0, prezzi: 0, elenchi: 0 };

  /* testi e foto dei campi */
  for (const tipo of ['testi', 'foto']) {
    const arrivati = b && b[tipo];
    if (!arrivati || typeof arrivati !== 'object') continue;
    const pubblicato = (r[tipo] && r[tipo].pubblicato) || {}, bozza = Object.assign({}, r[tipo] && r[tipo].bozza);
    Object.keys(arrivati).forEach(k => {
      const x = ind[k];
      if (!x || (tipo === 'foto') !== (x.campo.tipo === 'foto')) return;
      const base = x.campo.base;
      let v = arrivati[k] === null ? null : controllaCampo(x.campo, arrivati[k]);
      if (v !== null && uguali(v, base)) v = null;                       /* uguale alla partenza */
      const ora = Object.prototype.hasOwnProperty.call(pubblicato, k) ? pubblicato[k] : null;
      if (uguali(v, ora)) delete bozza[k]; else bozza[k] = v;          /* uguale a ciò che è online: niente da pubblicare */
      fatto[tipo]++;
    });
    await scrivi(sito, tipo, { bozza: vuoto(bozza) ? null : bozza });
  }

  /* prezzi */
  if (b && b.prezzi && typeof b.prezzi === 'object') {
    const pubblicato = (r.prezzi && r.prezzi.pubblicato) || {}, bozza = Object.assign({}, r.prezzi && r.prezzi.bozza);
    Object.keys(b.prezzi).forEach(id => {
      const voce = m.prezzi.find(p => p.id === id), a = b.prezzi[id];
      if (!voce || !a) return;
      const online = Object.assign({ prezzo: voce.base, mostra: voce.mostra !== false, offerta: null, offertaFino: null }, pubblicato[id]);
      const v = Object.assign({}, online, bozza[id]);
      if (a.prezzo !== undefined) {
        const n = controllaCampo({ tipo: 'prezzo', etichetta: voce.nome }, a.prezzo);
        if (n === null || n <= 0) throw errore('DATI', 'Scrivi il prezzo di “' + voce.nome + '”, per esempio 18.');
        v.prezzo = n;
      }
      if (a.mostra !== undefined) v.mostra = voce.sempreVisibile ? true : !!a.mostra;
      if (a.offerta !== undefined) v.offerta = a.offerta === '' || a.offerta === null ? null : controllaCampo({ tipo: 'prezzo', etichetta: 'Prezzo in offerta' }, a.offerta);
      if (a.offertaFino !== undefined) v.offertaFino = a.offertaFino ? String(a.offertaFino) : null;
      if (v.offerta != null) {
        if (v.offerta <= 0 || v.offerta >= v.prezzo) throw errore('DATI', 'Il prezzo in offerta di “' + voce.nome + '” deve essere più basso del prezzo normale.');
        if (v.offertaFino && (!/^\d{4}-\d{2}-\d{2}$/.test(v.offertaFino) || v.offertaFino < oggi)) throw errore('DATI', 'La data di fine dell’offerta deve essere da oggi in poi.');
      } else v.offertaFino = null;
      if (uguali(v, online)) delete bozza[id]; else bozza[id] = v;
      fatto.prezzi++;
    });
    await scrivi(sito, 'prezzi', { bozza: vuoto(bozza) ? null : bozza });
  }

  /* un elenco intero (domande, servizi…): voci, ordine, visibile sì/no */
  if (b && b.elenco && b.elenco.id) {
    const def = m.elenchi.find(x => x.id === b.elenco.id);
    if (!def) throw errore('DATI', 'Elenco sconosciuto.');
    const chiave = 'elenco:' + def.id, online = (r[chiave] && r[chiave].pubblicato) || def.base || [];
    const voci = Array.isArray(b.elenco.voci) ? b.elenco.voci : [];
    if (def.max && voci.length > def.max) throw errore('DATI', 'Qui ci stanno al massimo ' + def.max + ' voci: togline una prima di aggiungerne un’altra.');
    const visti = {};
    const pronte = voci.map(v => {
      let id = String((v && v.id) || '').replace(/[^\w-]/g, '').slice(0, 40);
      if (!id || visti[id]) id = 'v' + crypto.randomBytes(5).toString('hex');
      visti[id] = true;
      const prima = online.find(x => x.id === id) || {};
      const voce = Object.assign({}, prima, { id, visibile: v.visibile !== false });
      (def.campi || []).forEach(c => { if (v[c.chiave] !== undefined) voce[c.chiave] = v[c.chiave] === null ? null : controllaCampo(c, v[c.chiave]); });
      return voce;
    });
    await scrivi(sito, chiave, { bozza: uguali(pronte, online) ? null : pronte });
    fatto.elenchi++;
  }
  await segnaModifica(sito, b && b.sezione);
  return Object.assign({ ok: true, salvato: new Date().toISOString() }, fatto);
}
/* data dell'ultima modifica di ogni sezione, per il menu */
async function segnaModifica(sito, sezione) {
  if (!sezione) return;
  const r = await q("SELECT pubblicato FROM contenuti WHERE sito = $1 AND chiave = '_date'", [sito]);
  const d = Object.assign({}, r.length && r[0].pubblicato);
  d[String(sezione).slice(0, 80)] = new Date().toISOString();
  await q(`INSERT INTO contenuti (sito, chiave, pubblicato) VALUES ($1, '_date', $2)
           ON CONFLICT (sito, chiave) DO UPDATE SET pubblicato = EXCLUDED.pubblicato, aggiornato_il = now()`, [sito, JSON.stringify(d)]);
}

/* ambito: { campi: [chiavi] | 'tutti', prezzi: true, elenchi: [id] | 'tutti' } — niente = tutto */
function nellAmbito(ambito, tipo, k) {
  if (!ambito) return true;
  if (tipo === 'campi') return ambito.campi === 'tutti' || (Array.isArray(ambito.campi) && ambito.campi.indexOf(k) !== -1);
  if (tipo === 'prezzi') return !!ambito.prezzi;
  return ambito.elenchi === 'tutti' || (Array.isArray(ambito.elenchi) && ambito.elenchi.indexOf(k) !== -1);
}
function taglia(t, n) { t = String(t == null ? '' : t); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
function euro(n) { return (Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2).replace('.', ',')) + ' €'; }

/* cosa cambierebbe pubblicando adesso, in parole semplici */
async function riepilogo(sito, ambito, cfg) {
  controllaSito(sito);
  const m = await modello(sito, cfg), ind = indice(m), r = await righe(sito);
  const righeTesto = [], mancanti = [], conta = { testi: 0, foto: 0, prezzi: 0, elenchi: 0 }, pagine = {};
  ['testi', 'foto'].forEach(tipo => {
    const bozza = (r[tipo] && r[tipo].bozza) || {}, pubblicato = (r[tipo] && r[tipo].pubblicato) || {};
    Object.keys(bozza).forEach(k => {
      const x = ind[k];
      if (!x || !nellAmbito(ambito, 'campi', k)) return;
      conta[tipo]++; pagine[x.pagina.nome] = true;
      const prima = Object.prototype.hasOwnProperty.call(pubblicato, k) ? pubblicato[k] : x.campo.base, dopo = bozza[k] === null ? x.campo.base : bozza[k];
      if (tipo === 'foto') righeTesto.push(x.campo.etichetta + ': foto nuova');
      else {
        if (x.campo.obbligatorio && !dopo) mancanti.push(x.campo.etichetta + ' (' + x.sezione.nome + ')');
        righeTesto.push(x.campo.etichetta + ': da “' + taglia(prima, 60) + '” a “' + taglia(dopo, 60) + '”');
      }
    });
  });
  if (nellAmbito(ambito, 'prezzi')) {
    const bozza = (r.prezzi && r.prezzi.bozza) || {}, pubblicato = (r.prezzi && r.prezzi.pubblicato) || {};
    Object.keys(bozza).forEach(id => {
      const voce = m.prezzi.find(p => p.id === id);
      if (!voce) return;
      conta.prezzi++;
      const prima = Object.assign({ prezzo: voce.base, mostra: voce.mostra !== false, offerta: null }, pubblicato[id]), dopo = bozza[id], pezzi = [];
      const unita = voce.unita ? ' ' + voce.unita : '';
      if (dopo.prezzo !== prima.prezzo) pezzi.push('da ' + euro(prima.prezzo) + ' a ' + euro(dopo.prezzo) + unita);
      if (dopo.mostra !== prima.mostra) pezzi.push(dopo.mostra ? 'il prezzo torna visibile' : 'sul sito comparirà “Prezzo su richiesta”');
      if ((dopo.offerta || null) !== (prima.offerta || null) || (dopo.offertaFino || null) !== (prima.offertaFino || null)) {
        pezzi.push(dopo.offerta ? 'in offerta a ' + euro(dopo.offerta) + (dopo.offertaFino ? ' fino al ' + dataBreve(dopo.offertaFino) : '') : 'offerta tolta');
      }
      righeTesto.push(voce.nome + ': ' + pezzi.join(', '));
    });
  }
  m.elenchi.forEach(def => {
    const x = r['elenco:' + def.id];
    if (!x || !x.bozza || !nellAmbito(ambito, 'elenchi', def.id)) return;
    conta.elenchi++;
    const prima = x.pubblicato || def.base || [], dopo = x.bozza;
    const nuove = dopo.filter(v => !prima.some(p => p.id === v.id)).length, tolte = prima.filter(p => !dopo.some(v => v.id === p.id)).length;
    const cambiate = dopo.filter(v => { const p = prima.find(y => y.id === v.id); return p && !uguali(p, v); }).length;
    const ordine = !nuove && !tolte && !cambiate;
    const pezzi = [];
    if (nuove) pezzi.push(nuove === 1 ? 'una voce nuova' : nuove + ' voci nuove');
    if (cambiate) pezzi.push(cambiate === 1 ? 'una voce modificata' : cambiate + ' voci modificate');
    if (tolte) pezzi.push(tolte === 1 ? 'una voce eliminata (va nel cestino)' : tolte + ' voci eliminate (vanno nel cestino)');
    if (ordine) pezzi.push('ordine cambiato');
    righeTesto.push(def.nome + ': ' + pezzi.join(', '));
    dopo.forEach(v => (def.campi || []).forEach(c => { if (c.obbligatorio && v.visibile !== false && (v[c.chiave] == null || v[c.chiave] === '')) mancanti.push(c.etichetta + ' (' + def.nome + ')'); }));
  });
  const pezzi = [];
  if (conta.testi) pezzi.push(conta.testi === 1 ? '1 testo' : conta.testi + ' testi');
  if (conta.foto) pezzi.push(conta.foto === 1 ? '1 foto' : conta.foto + ' foto');
  if (conta.prezzi) pezzi.push(conta.prezzi === 1 ? '1 prezzo' : conta.prezzi + ' prezzi');
  if (conta.elenchi) pezzi.push(conta.elenchi === 1 ? '1 elenco' : conta.elenchi + ' elenchi');
  const dove = Object.keys(pagine);
  const totale = conta.testi + conta.foto + conta.prezzi + conta.elenchi;
  return {
    totale, righe: righeTesto, mancanti,
    frase: totale ? 'Hai cambiato ' + pezzi.join(pezzi.length > 2 ? ', ' : ' e ') + (dove.length === 1 ? ' nella pagina “' + dove[0] + '”' : '') + '.' : 'Non c’è niente da pubblicare.'
  };
}
function dataBreve(iso) { return new Date(iso + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }); }

async function annullaBozza(sito, ambito) {
  controllaSito(sito);
  const r = await righe(sito);
  for (const tipo of ['testi', 'foto']) {
    const bozza = Object.assign({}, r[tipo] && r[tipo].bozza);
    Object.keys(bozza).forEach(k => { if (nellAmbito(ambito, 'campi', k)) delete bozza[k]; });
    if (r[tipo]) await scrivi(sito, tipo, { bozza: vuoto(bozza) ? null : bozza });
  }
  if (r.prezzi && nellAmbito(ambito, 'prezzi')) await scrivi(sito, 'prezzi', { bozza: null });
  for (const k of Object.keys(r)) if (/^elenco:/.test(k) && nellAmbito(ambito, 'elenchi', k.slice(7))) await scrivi(sito, k, { bozza: null });
  return { ok: true };
}

/* Pubblica: la bozza va online, il prima finisce in cronologia, il sito viene avvisato */
async function pubblica(sito, ambito, cfg, utente) {
  controllaSito(sito);
  const riep = await riepilogo(sito, ambito, cfg);
  if (!riep.totale) return { ok: true, totale: 0, frase: riep.frase, siti: {} };
  if (riep.mancanti.length) throw errore('DATI', 'Prima di pubblicare manca: ' + riep.mancanti.join('; ') + '.', { mancanti: riep.mancanti });
  const m = await modello(sito, cfg), r = await righe(sito);
  const testoVersione = riep.righe.join(' · ');
  for (const tipo of ['testi', 'foto']) {
    const bozza = Object.assign({}, r[tipo] && r[tipo].bozza), pubblicato = Object.assign({}, r[tipo] && r[tipo].pubblicato), prima = copia(pubblicato);
    let toccato = false;
    Object.keys(bozza).forEach(k => {
      if (!nellAmbito(ambito, 'campi', k)) return;
      if (bozza[k] === null) delete pubblicato[k]; else pubblicato[k] = bozza[k];
      delete bozza[k]; toccato = true;
    });
    if (!toccato) continue;
    await versione(sito, tipo, prima, testoVersione, utente);
    await scrivi(sito, tipo, { pubblicato, bozza: vuoto(bozza) ? null : bozza });
  }
  if (r.prezzi && r.prezzi.bozza && nellAmbito(ambito, 'prezzi')) {
    const prima = copia(r.prezzi.pubblicato || {});
    const dopo = Object.assign({}, prima, r.prezzi.bozza);
    await versione(sito, 'prezzi', prima, testoVersione, utente);
    await scrivi(sito, 'prezzi', { pubblicato: dopo, bozza: null });
    if (sito === 'coworking') await prezziNelListino(dopo);
  }
  for (const def of m.elenchi) {
    const chiave = 'elenco:' + def.id, x = r[chiave];
    if (!x || !x.bozza || !nellAmbito(ambito, 'elenchi', def.id)) continue;
    const prima = x.pubblicato || def.base || [];
    for (const p of prima) {
      if (x.bozza.some(v => v.id === p.id)) continue;
      const nome = p[(def.campi && def.campi[0] && def.campi[0].chiave) || 'nome'] || def.voce || 'voce';
      await q('INSERT INTO cestino (sito, tipo, etichetta, dati) VALUES ($1, $2, $3, $4)',
        [sito, 'voce', taglia(def.nome + ': ' + nome, 120), JSON.stringify({ elenco: def.id, voce: p })]);
    }
    await versione(sito, chiave, prima, testoVersione, utente);
    await scrivi(sito, chiave, { pubblicato: x.bozza, bozza: null });
  }
  await registra(utente, 'pubblica-' + sito, testoVersione);
  return { ok: true, totale: riep.totale, frase: riep.frase, siti: await avvisaSiti([sito]) };
}

/* i prezzi pieni del coworking stanno nel listino usato dal motore delle prenotazioni */
async function prezziNelListino(prezzi) {
  const r = await q("SELECT valore FROM impostazioni WHERE chiave = 'config'");
  const m = copia(r.length ? r[0].valore : {}) || {};
  const listino = Array.isArray(m.listino) ? m.listino : [];
  Object.keys(prezzi).forEach(id => {
    const p = prezzi[id];
    if (!p || p.prezzo == null) return;
    if (id === 'mezza') { m.prezzoMezzaGiornata = p.prezzo; return; }
    const voce = listino.find(x => x && x.id === id);
    if (voce) voce.prezzo = p.prezzo; else listino.push({ id, prezzo: p.prezzo });
  });
  m.listino = listino;
  await q(`INSERT INTO impostazioni (chiave, valore, aggiornato_il) VALUES ('config', $1, now())
           ON CONFLICT (chiave) DO UPDATE SET valore = EXCLUDED.valore, aggiornato_il = now()`, [JSON.stringify(m)]);
}

/* ---------- cronologia delle versioni ---------- */
const NOMI_CHIAVE = { testi: 'Testi', foto: 'Foto', prezzi: 'Prezzi', dati: 'Dati dell’attività' };
async function versioni(sito, limite) {
  const r = await q(`SELECT id, sito, chiave, riepilogo, autore, creato_il FROM contenuti_versioni
                     WHERE sito = ANY($1::text[]) AND chiave NOT LIKE '\\_%' ORDER BY creato_il DESC, id DESC LIMIT $2`,
    [sito === 'comune' ? ['comune'] : [sito], limite || 40]);
  return { versioni: r.map(v => ({ id: v.id, cosa: NOMI_CHIAVE[v.chiave] || 'Elenco', riepilogo: v.riepilogo, autore: v.autore, quando: v.creato_il })) };
}
async function ripristina(id, cfg, utente) {
  const r = await q('SELECT * FROM contenuti_versioni WHERE id = $1', [parseInt(id, 10) || 0]);
  if (!r.length) throw errore('NON_TROVATA', 'Questa versione non c’è più.');
  const v = r[0];
  const ora = await q('SELECT pubblicato FROM contenuti WHERE sito = $1 AND chiave = $2', [v.sito, v.chiave]);
  await versione(v.sito, v.chiave, ora.length ? ora[0].pubblicato : null, 'Prima del ripristino della versione del ' + dataBreve(new Date(v.creato_il).toISOString().slice(0, 10)), utente);
  await scrivi(v.sito, v.chiave, { pubblicato: v.valore, bozza: null });
  if (v.sito === 'coworking' && v.chiave === 'prezzi') await prezziNelListino(v.valore || {});
  await registra(utente, 'ripristina', (NOMI_CHIAVE[v.chiave] || v.chiave) + ' · ' + v.sito + ' · versione ' + v.id);
  return { ok: true, sito: v.sito, siti: await avvisaSiti(v.sito === 'comune' ? ['coworking', 'srl'] : [v.sito]) };
}

/* ---------- cestino ---------- */
async function cestino() {
  await q('DELETE FROM cestino WHERE scade_il < now()');
  const r = await q('SELECT id, sito, tipo, etichetta, eliminato_il, scade_il FROM cestino ORDER BY eliminato_il DESC LIMIT 100');
  return { voci: r.map(x => ({ id: x.id, sito: x.sito, nomeSito: (SITI[x.sito] || {}).nome || '', tipo: x.tipo, etichetta: x.etichetta, eliminato: x.eliminato_il,
    giorni: Math.max(0, Math.ceil((new Date(x.scade_il) - Date.now()) / 86400000)) })), giorniCestino: GIORNI_CESTINO };
}
async function nelCestino(sito, tipo, etichetta, dati) {
  await q('INSERT INTO cestino (sito, tipo, etichetta, dati) VALUES ($1, $2, $3, $4)', [sito, tipo, taglia(etichetta, 120), JSON.stringify(dati)]);
}
/* recuperare: la voce torna in fondo al suo elenco, la foto in fondo alla galleria */
async function recupera(id, cfg, utente, recuperaFoto) {
  const r = await q('SELECT * FROM cestino WHERE id = $1 AND scade_il >= now()', [parseInt(id, 10) || 0]);
  if (!r.length) throw errore('NON_TROVATA', 'Non è più nel cestino.');
  const x = r[0];
  if (x.tipo === 'voce') {
    const m = await modello(x.sito, cfg), def = m.elenchi.find(e => e.id === x.dati.elenco);
    if (!def) throw errore('DATI', 'Questo elenco non esiste più sul sito.');
    const chiave = 'elenco:' + def.id, ora = await q('SELECT pubblicato FROM contenuti WHERE sito = $1 AND chiave = $2', [x.sito, chiave]);
    const lista = copia((ora.length && ora[0].pubblicato) || def.base || []);
    if (!lista.some(v => v.id === x.dati.voce.id)) lista.push(x.dati.voce);
    await versione(x.sito, chiave, ora.length ? ora[0].pubblicato : null, 'Recupero dal cestino: ' + x.etichetta, utente);
    await scrivi(x.sito, chiave, { pubblicato: lista });
  } else if (x.tipo === 'foto' && recuperaFoto) {
    await recuperaFoto(x.dati);
  }
  await q('DELETE FROM cestino WHERE id = $1', [x.id]);
  await registra(utente, 'recupera', x.etichetta);
  return { ok: true, sito: x.sito, siti: await avvisaSiti([x.sito]) };
}

/* ---------- quello che legge il sito pubblico ---------- */
function assoluta(url, origine) { return origine && /^\//.test(url) ? origine + url : url; }
async function pubblici(sito, cfg, opzioni) {
  controllaSito(sito);
  const bozze = !!(opzioni && opzioni.bozze), m = await modello(sito, cfg), r = await righe(sito), oggi = oggiIso();
  const val = k => { const x = r[k]; return x ? (bozze && x.bozza ? unisci(x.pubblicato, x.bozza) : x.pubblicato || {}) : {}; };
  /* il sito s.r.l. sta su un altro indirizzo: le foto caricate dall'app hanno l'indirizzo completo */
  const origine = sito === 'srl' ? urlSito('coworking') : '';
  const foto = val('foto');
  Object.keys(foto).forEach(k => { foto[k] = { url: assoluta(foto[k].url, origine), alt: foto[k].alt || '' }; });
  const prezzi = {}, pv = val('prezzi');
  m.prezzi.forEach(p => { if (pv[p.id] || sito === 'coworking') prezzi[p.id] = prezzoEffettivo(pv[p.id], p, oggi); });
  const elenchi = {};
  m.elenchi.forEach(def => {
    const x = r['elenco:' + def.id];
    const lista = x ? (bozze && x.bozza ? x.bozza : x.pubblicato) : null;
    if (!lista) return;
    elenchi[def.id] = lista.map(v => {
      const voce = Object.assign({}, v);
      (def.campi || []).forEach(c => { if (c.tipo === 'foto' && voce[c.chiave] && voce[c.chiave].url) voce[c.chiave] = { url: assoluta(voce[c.chiave].url, origine), alt: voce[c.chiave].alt || '' }; });
      return voce;
    });
  });
  const prezzo = id => { const p = (cfg.listino || []).find(x => x.id === id); return p ? p.prezzo : null; };
  const risposta = {
    testi: val('testi'), foto, prezzi, elenchi,
    comune: comunePerSito(await comune(cfg), sito),
    negozio: { chiuso: !!(cfg.negozio && cfg.negozio.chiuso), messaggio: (cfg.negozio && cfg.negozio.messaggio) || '' },
    coworking: { mezza: cfg.prezzoMezzaGiornata, giornata: prezzo('giornata'), carnet: prezzo('carnet'), ingressiCarnet: cfg.carnet && cfg.carnet.ingressi, mese: prezzo('mese_flessibile'), fisso: prezzo('mese_fisso') },
    aggiornato: new Date().toISOString()
  };
  if (sito === 'srl' && r.piano && (r.piano.pubblicato === 'base' || r.piano.pubblicato === 'plus')) risposta.piano = r.piano.pubblicato;
  return risposta;
}

/* ---------- quello che legge l'app ---------- */
async function stato(sito, cfg) {
  controllaSito(sito);
  const m = await modello(sito, cfg), r = await righe(sito), oggi = oggiIso();
  const date = (r._date && r._date.pubblicato) || {};
  const bz = k => (r[k] && r[k].bozza) || {}, pb = k => (r[k] && r[k].pubblicato) || {};
  let bozze = 0;
  const pagine = m.pagine.map(p => ({
    id: p.id, nome: p.nome, percorso: p.percorso,
    sezioni: (p.sezioni || []).map(s => {
      let inBozza = 0;
      const campi = (s.campi || []).map(c => {
        const tipo = c.tipo === 'foto' ? 'foto' : 'testi', B = bz(tipo), Pb = pb(tipo);
        const online = Object.prototype.hasOwnProperty.call(Pb, c.chiave) ? Pb[c.chiave] : c.base;
        const cambiato = Object.prototype.hasOwnProperty.call(B, c.chiave);
        if (cambiato) { inBozza++; bozze++; }
        return Object.assign({}, c, { valore: cambiato ? (B[c.chiave] === null ? c.base : B[c.chiave]) : online, online, cambiato });
      });
      return { id: s.id, nome: s.nome, spiegazione: s.spiegazione || '', ancora: s.ancora || '', campi, inBozza, modificata: date[p.id + '/' + s.id] || null };
    })
  }));
  const elenchi = m.elenchi.map(def => {
    const x = r['elenco:' + def.id], inBozza = !!(x && x.bozza);
    if (inBozza) bozze++;
    return { id: def.id, nome: def.nome, spiegazione: def.spiegazione || '', voce: def.voce || 'voce', max: def.max || 30, campi: def.campi || [],
      voci: (x && (x.bozza || x.pubblicato)) || def.base || [], inBozza, modificata: date['elenco/' + def.id] || null };
  });
  const B = bz('prezzi'), Pb = pb('prezzi');
  const prezzi = m.prezzi.map(p => {
    const online = Object.assign({ prezzo: p.base, mostra: p.mostra !== false, offerta: null, offertaFino: null }, Pb[p.id]);
    if (online.offerta != null && online.offertaFino && online.offertaFino < oggi) { online.offerta = null; online.offertaFino = null; }
    const cambiato = !!B[p.id];
    if (cambiato) bozze++;
    return Object.assign({ id: p.id, gruppo: p.gruppo || 'Prezzi', nome: p.nome, unita: p.unita || '', sempreVisibile: !!p.sempreVisibile, cambiato, online }, cambiato ? B[p.id] : online);
  });
  return {
    sito, nome: SITI[sito].nome, colore: SITI[sito].colore, descrizione: SITI[sito].descrizione, url: urlSito(sito),
    anteprima: token.firma({ a: 'anteprima', s: sito }, 7200) || '',
    pagine, elenchi, prezzi, bozze, date, piano: sito === 'srl' ? ((r.piano && r.piano.pubblicato) || null) : null,
    ultimaModifica: Object.keys(r).filter(k => k.charAt(0) !== '_').map(k => r[k].aggiornato_il).sort().pop() || null
  };
}
function anteprimaValida(t, sito) { const d = token.leggi(t); return !!(d && d.a === 'anteprima' && d.s === sito); }
async function salvaPiano(piano, utente) {
  if (piano !== 'base' && piano !== 'plus') throw errore('DATI', 'Piano non valido.');
  await scrivi('srl', 'piano', { pubblicato: piano });
  await registra(utente, 'piano-srl', piano);
  return { ok: true, piano, siti: await avvisaSiti(['srl']) };
}
async function registro(limite) {
  const r = await q('SELECT chi, ruolo, azione, dettagli, creato_il FROM registro ORDER BY creato_il DESC, id DESC LIMIT $1', [limite || 100]);
  return { righe: r.map(x => ({ chi: x.chi, ruolo: x.ruolo, azione: x.azione, dettagli: x.dettagli, quando: x.creato_il })) };
}

module.exports = {
  SITI, CAMPI_COMUNE, urlSito, modello, stato, pubblici, salvaBozza, annullaBozza, riepilogo, pubblica, versioni, ripristina,
  cestino, nelCestino, recupera, comune, comunePerSito, salvaComune, registra, registro, avvisaSiti, anteprimaValida, salvaPiano,
  prezzoEffettivo, telefonoVisibile, impostaLettore, impostaAvviso, oggiIso
};
