/* =============================================================
   BAGNARINO — copie di sicurezza
   Una copia completa in JSON di prenotazioni, clienti, contenuti
   dei due siti, richieste e impostazioni.
   - Con Vercel Blob collegato (BLOB_READ_WRITE_TOKEN) la copia va
     lì, cifrata (AES-256-GCM, chiave da LINK_SECRET): contiene dati
     personali e l'indirizzo di un file Blob è pubblico per chi lo
     conosce. Si tengono le ultime 30.
   - Senza Blob la copia resta nella tabella `backup` (ultime 7).
   Le foto caricate dall'app non sono nella copia (pesano troppo):
   stanno nella tabella `foto` o su Blob.
   Per rileggere una copia: node strumenti/leggi-backup.js <file>
   ============================================================= */
const crypto = require('crypto');
const zlib = require('zlib');
const { q } = require('./_db');

const TABELLE = ['postazioni', 'clienti', 'carnet', 'prenotazioni', 'occupazioni', 'fidelity', 'chiusure', 'impostazioni', 'marketing_mesi',
  'utenti', 'contenuti', 'contenuti_versioni', 'cestino', 'registro', 'srl_richieste', 'srl_promemoria'];
const TENERE_BLOB = 30, TENERE_DB = 7;

function chiave() { return crypto.createHash('sha256').update('backup:' + (process.env.LINK_SECRET || process.env.CRON_SECRET || '')).digest(); }
function cifra(buf) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', chiave(), iv);
  const dati = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([Buffer.from('BGN1'), iv, c.getAuthTag(), dati]);
}
function decifra(buf) {
  if (buf.slice(0, 4).toString() !== 'BGN1') throw new Error('Non è una copia del Bagnarino.');
  const d = crypto.createDecipheriv('aes-256-gcm', chiave(), buf.slice(4, 16));
  d.setAuthTag(buf.slice(16, 32));
  return Buffer.concat([d.update(buf.slice(32)), d.final()]);
}

async function esporta() {
  const dati = { creato: new Date().toISOString(), versione: 1, tabelle: {} };
  for (const t of TABELLE) {
    try { dati.tabelle[t] = await q('SELECT * FROM ' + t); } catch (e) { dati.tabelle[t] = { errore: e.message }; }
  }
  /* delle foto solo l'elenco, senza i file */
  try { dati.tabelle.foto = await q('SELECT id, tipo, larghezza, altezza, creato_il FROM foto'); } catch (e) { /* niente foto */ }
  return dati;
}
function blobAttivo() { return !!(process.env.BLOB_READ_WRITE_TOKEN || '').trim(); }

async function creaBackup(motivo) {
  const dati = await esporta();
  const compresso = zlib.gzipSync(Buffer.from(JSON.stringify(dati)));
  const righe = Object.keys(dati.tabelle).reduce((t, k) => t + (Array.isArray(dati.tabelle[k]) ? dati.tabelle[k].length : 0), 0);
  let url = null;
  if (blobAttivo()) {
    const { put, del } = require('@vercel/blob');
    const nome = 'backup/bagnarino-' + dati.creato.replace(/[:.]/g, '-') + '.json.gz.bgn';
    const esito = await put(nome, cifra(compresso), { access: 'public', addRandomSuffix: true, contentType: 'application/octet-stream' });
    url = esito.url;
    await q('INSERT INTO backup (motivo, url, byte) VALUES ($1, $2, $3)', [motivo || 'giornaliero', url, compresso.length]);
    const vecchi = await q('SELECT id, url FROM backup WHERE url IS NOT NULL ORDER BY creato_il DESC, id DESC OFFSET $1', [TENERE_BLOB]);
    for (const v of vecchi) { try { await del(v.url); } catch (e) { /* già tolto */ } await q('DELETE FROM backup WHERE id = $1', [v.id]); }
  } else {
    await q('INSERT INTO backup (motivo, dati, byte) VALUES ($1, $2, $3)', [motivo || 'giornaliero', compresso.toString('base64'), compresso.length]);
    await q('DELETE FROM backup WHERE id IN (SELECT id FROM backup WHERE url IS NULL AND motivo NOT LIKE \'prima dell%\' ORDER BY creato_il DESC, id DESC OFFSET $1)', [TENERE_DB]);
  }
  return { ok: true, dove: url ? 'blob' : 'database', url, byte: compresso.length, righe };
}
async function elenco() {
  const r = await q('SELECT id, creato_il, motivo, url, byte FROM backup ORDER BY creato_il DESC, id DESC LIMIT 40');
  return { blob: blobAttivo(), copie: r.map(x => ({ id: x.id, quando: x.creato_il, motivo: x.motivo, dove: x.url ? 'Vercel Blob' : 'database', url: x.url || '', kb: Math.round(x.byte / 1024) })) };
}

module.exports = { creaBackup, esporta, elenco, cifra, decifra, blobAttivo, TABELLE };
