/* GET /api/impostazioni — le modifiche fatte dall'area riservata e
   dall'app di gestione (prezzi, avviso, foto, telefono), come piccolo script che aggiorna
   BGN_CONFIG prima che main.js disegni la pagina.
   Senza database o senza modifiche: script vuoto.
   In cache 30 secondi sulla rete di Vercel e mai nel browser: ciò che
   la titolare cambia dall'app (avviso, foto, telefono) è sul sito in
   meno di un minuto, senza pubblicare di nuovo. */
const { modifiche, fondi, impostazioni } = require('./_impostazioni');

/* ?formato=srl — per il sito Bagnarino s.r.l. (assistenza registratori):
   negozio aperto o chiuso, calcolatrici, prezzi del coworking e frasi in
   alto, come JSON. Lo legge il server del sito s.r.l. ogni minuto. */
async function perSrl(res) {
  const cfg = await impostazioni();
  const prezzo = id => { const p = cfg.listino.find(x => x.id === id); return p ? p.prezzo : null; };
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify({
    negozio: { chiuso: !!(cfg.negozio && cfg.negozio.chiuso), messaggio: (cfg.negozio && cfg.negozio.messaggio) || '' },
    calcolatrici: ((cfg.srl && cfg.srl.calcolatrici) || []).map(c => ({ id: c.id, prezzo: c.prezzo, visibile: c.visibile !== false, esaurita: !!c.esaurita })),
    testi: Object.assign({}, cfg.srl && cfg.srl.testi),
    coworking: { mezza: cfg.prezzoMezzaGiornata, giornata: prezzo('giornata'), carnet: prezzo('carnet'), ingressiCarnet: cfg.carnet && cfg.carnet.ingressi, mese: prezzo('mese_flessibile'), fisso: prezzo('mese_fisso') }
  }));
}

/* ?formato=contenuti&sito=srl|coworking — testi, foto, prezzi ed elenchi
   pubblicati dall'app (Siti), più i dati comuni. Con &anteprima=TOKEN
   (firmato dall'app, vale due ore) escono le bozze e niente resta in memoria. */
async function perContenuti(req, res) {
  const C = require('./_contenuti');
  const sito = req.query.sito === 'srl' ? 'srl' : 'coworking';
  const bozze = !!req.query.anteprima && C.anteprimaValida(String(req.query.anteprima), sito);
  const dati = await C.pubblici(sito, await impostazioni(), { bozze });
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', bozze ? 'no-store' : 'public, max-age=0, s-maxage=5');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify(dati));
}

/* per il sito del coworking: gli stessi contenuti dentro lo script, in
   window.BGN_CONTENUTI (solo ciò che è stato cambiato) */
async function contenutiCoworking(cfg) {
  try {
    const C = require('./_contenuti');
    const d = await C.pubblici('coworking', cfg, {});
    return { testi: d.testi, foto: d.foto, elenchi: d.elenchi, comune: d.comune, prezzi: d.prezzi, offerte: cfg.offerte || {} };
  } catch (e) { return null; }
}

module.exports = async (req, res) => {
  if (req.query && req.query.formato === 'srl') {
    try { await perSrl(res); } catch (e) { res.statusCode = 500; res.end('{}'); }
    return;
  }
  if (req.query && req.query.formato === 'contenuti') {
    try { await perContenuti(req, res); } catch (e) { res.statusCode = 500; res.setHeader('Cache-Control', 'no-store'); res.end('{}'); }
    return;
  }
  let m = {}, cfg = null;
  try { m = await modifiche(); cfg = await impostazioni(); } catch (e) { m = m || {}; }
  /* prezzi in offerta: il listino del sito segue quello del motore delle prenotazioni */
  if (cfg && cfg.offerte && Object.keys(cfg.offerte).length) {
    m = Object.assign({}, m, { prezzoMezzaGiornata: cfg.prezzoMezzaGiornata, listino: cfg.listino.map(p => ({ id: p.id, prezzo: p.prezzo })) });
  }
  /* dati comuni (telefono, indirizzo…) cambiati da "Dati dell'attività" */
  if (cfg) m = Object.assign({}, m, { contatti: cfg.contatti, azienda: Object.assign({}, m.azienda, { email: cfg.azienda.email, indirizzo: cfg.azienda.indirizzo, cap: cfg.azienda.cap, citta: cfg.azienda.citta, provincia: cfg.azienda.provincia, telefonoFisso: cfg.azienda.telefonoFisso, telefonoFissoVisibile: cfg.azienda.telefonoFissoVisibile }), apertura: { testo: cfg.apertura && cfg.apertura.testo } });
  const contenuti = cfg ? await contenutiCoworking(cfg) : null;
  const sicuro = o => JSON.stringify(o).replace(/</g, '\\u003c');
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  /* pochi secondi: quello che la titolare pubblica dall'app è sul sito subito */
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=5');
  let testo = '';
  if (contenuti) testo += 'window.BGN_CONTENUTI=' + sicuro(contenuti) + ';\n';
  if (m && Object.keys(m).length) {
    /* lo stesso algoritmo di fusione del server, eseguito nel browser */
    testo += '(function(){if(!window.BGN_CONFIG)return;var fondi=' + fondi.toString() + ';fondi(window.BGN_CONFIG,' + sicuro(m) + ');})();\n';
  }
  res.end(testo || '/* nessuna modifica */\n');
};
