/* POST /api/srl?azione=richiesta|promemoria — il sito Bagnarino s.r.l.
   consegna qui le richieste "Richiamami", "Chiedi informazioni" e i
   promemoria della verifica. Solo da server a server: serve il segreto
   REVALIDATE_SECRET nell'intestazione x-revalidate-secret. */
const crypto = require('crypto');
const { disponibile } = require('./_db');
const { impostazioni } = require('./_impostazioni');
const R = require('./_richieste');
const C = require('./_contenuti');
const { corpo, json, errore, sitoUrl } = require('./_http');

function segretoGiusto(req) {
  const atteso = Buffer.from(process.env.REVALIDATE_SECRET || ''), arrivato = Buffer.from(String(req.headers['x-revalidate-secret'] || ''));
  return atteso.length >= 16 && atteso.length === arrivato.length && crypto.timingSafeEqual(atteso, arrivato);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { json(res, 405, { errore: 'METODO', messaggio: 'Metodo non consentito' }); return; }
  if (!process.env.REVALIDATE_SECRET) { json(res, 501, { errore: 'SPENTO', messaggio: 'Collegamento non configurato.' }); return; }
  if (!segretoGiusto(req)) { json(res, 401, { errore: 'NON_AUTORIZZATO', messaggio: 'Segreto sbagliato.' }); return; }
  if (!disponibile()) { json(res, 501, { errore: 'DB_ASSENTE', messaggio: 'Database non collegato.' }); return; }
  try {
    await impostazioni();   /* carica anche l'email degli avvisi scelta nell'app */
    const sito = C.urlSito('coworking') || sitoUrl(req), b = corpo(req);
    if (req.query.azione === 'richiesta') { json(res, 200, await R.riceviRichiesta(b, sito)); return; }
    if (req.query.azione === 'promemoria') { json(res, 200, await R.ricevePromemoria(b, sito)); return; }
    json(res, 404, { errore: 'AZIONE', messaggio: 'Azione sconosciuta' });
  } catch (err) { errore(res, err); }
};
