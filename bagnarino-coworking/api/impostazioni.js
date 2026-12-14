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

module.exports = async (req, res) => {
  if (req.query && req.query.formato === 'srl') {
    try { await perSrl(res); } catch (e) { res.statusCode = 500; res.end('{}'); }
    return;
  }
  let m = {};
  try { m = await modifiche(); } catch (e) { m = {}; }
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30');
  if (!m || !Object.keys(m).length) { res.end('/* nessuna modifica */\n'); return; }
  /* lo stesso algoritmo di fusione del server, eseguito nel browser */
  res.end('(function(){if(!window.BGN_CONFIG)return;var fondi=' + fondi.toString() + ';fondi(window.BGN_CONFIG,' +
    JSON.stringify(m).replace(/</g, '\\u003c') + ');})();\n');
};
