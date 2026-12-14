/* =============================================================
   GET /api/cron?compito=promemoria|riepilogo|report|attese
   Avviato da Vercel Cron (vercel.json). Protetto da CRON_SECRET:
   Vercel lo manda da solo nell'intestazione Authorization.
   - attese:     promemoria alla titolare (notifica ed email) per le
                 richieste in attesa da più di due ore. È l'unico
                 compito che si può chiamare senza segreto: chiamarlo
                 più volte non fa danni, ogni richiesta viene
                 sollecitata una volta sola. Lo chiama anche un timer
                 esterno, più frequente dei cron giornalieri di Vercel.
   - promemoria: email ai clienti che arrivano domani (sera prima),
                 più le email per farli tornare (_fidelizzazione.js)
   - riepilogo:  alla titolare, chi arriva domani
   - report:     report mensile (giorno 1) — vedi _report.js
   ============================================================= */
const { q, disponibile } = require('./_db');
const { impostazioni, pacchetto } = require('./_impostazioni');
const { inviaEmail } = require('./_email');
const { avvisaTitolare } = require('./_notifiche');
const cal = require('./_calendario');
const T = require('./_email-template');
const { json, errore, sitoUrl } = require('./_http');
const { euro } = require('./_prenotazioni');
const avvisi = require('./_avvisi');

async function arriviDel(data, cfg) {
  const r = await q(
    `SELECT DISTINCT p.id, p.codice, p.pacchetto, p.fascia, to_char(p.data_inizio, 'YYYY-MM-DD') AS data_inizio,
            to_char(p.data_fine, 'YYYY-MM-DD') AS data_fine, p.prezzo_centesimi, p.promemoria_inviato,
            c.nome, c.cognome, c.email, c.telefono
     FROM occupazioni o JOIN prenotazioni p ON p.id = o.prenotazione_id JOIN clienti c ON c.id = p.cliente_id
     WHERE o.data = $1 AND p.stato IN ('confermata','presente') ORDER BY c.cognome`, [data]);
  return r.map(p => {
    const pk = pacchetto(cfg, p.pacchetto);
    return Object.assign(p, { nomePacchetto: pk ? pk.nome : p.pacchetto, nomeFascia: cal.nomeFascia(p.fascia, cfg), prezzo: p.prezzo_centesimi,
      prezzoTesto: euro(p.prezzo_centesimi), scadenzaDisdetta: cal.scadenzaDisdetta(p.data_inizio, cfg) });
  });
}

module.exports = async (req, res) => {
  const compito = req.query.compito;
  if (compito !== 'attese') {
    if (!process.env.CRON_SECRET) { json(res, 501, { errore: 'CRON_SPENTO' }); return; }
    if (req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) { json(res, 401, { errore: 'NON_AUTORIZZATO' }); return; }
  }
  if (!disponibile()) { json(res, 501, { errore: 'DB_ASSENTE' }); return; }
  try {
    const cfg = await impostazioni(), sito = sitoUrl(req);
    const domani = cal.aggiungiGiorni(cal.oraRoma().data, 1);

    if (compito === 'attese') {
      json(res, 200, Object.assign({ compito }, await avvisi.solleciti(cfg, sito)));
      return;
    }

    if (compito === 'promemoria') {
      /* solo a chi inizia domani (non ogni giorno agli abbonati del mese) */
      const lista = (await arriviDel(domani, cfg)).filter(p => p.data_inizio === domani && !p.promemoria_inviato);
      let inviate = 0;
      for (const p of lista) {
        const m = T.promemoria(p, cfg, sito);
        const e = await inviaEmail({ to: p.email, subject: m.oggetto, html: m.html });
        if (e.inviata) { inviate++; await q('UPDATE prenotazioni SET promemoria_inviato = true WHERE id = $1', [p.id]); }
      }
      /* nello stesso giro serale: grazie, ci manchi, carnet e mese in scadenza */
      const { inviaFidelizzazione } = require('./_fidelizzazione');
      const fid = await inviaFidelizzazione(cfg, sito, m => inviaEmail(m));
      json(res, 200, { compito, domani, trovate: lista.length, inviate, fidelizzazione: fid });
      return;
    }
    if (compito === 'riepilogo') {
      if (!cal.aperto(domani, cfg, cfg.chiusureTutte)) { json(res, 200, { compito, domani, chiuso: true }); return; }
      const lista = await arriviDel(domani, cfg);
      const m = T.riepilogoSerale(lista, domani, cfg, sito);
      await avvisaTitolare({ oggetto: m.oggetto, html: m.html,
        testo: 'Domani: ' + (lista.map(p => p.nome + ' ' + p.cognome + ' (' + (/^mese/.test(p.pacchetto) ? p.nomePacchetto : p.nomeFascia) + ')').join(', ') || 'nessuna prenotazione') });
      json(res, 200, { compito, domani, arrivi: lista.length });
      return;
    }
    if (compito === 'report') {
      const { inviaReportMensile } = require('./_report');
      json(res, 200, Object.assign({ compito }, await inviaReportMensile(cfg, sito)));
      return;
    }
    /* ogni notte: copia di sicurezza, verifiche dei registratori in scadenza,
       pulizia del cestino (dopo 30 giorni) e avviso ai siti se è finita un'offerta */
    if (compito === 'notte') {
      const esito = { compito };
      try { esito.backup = await require('./_backup').creaBackup('giornaliero'); }
      catch (e) {
        esito.backup = { ok: false };
        await avvisaTitolare({ oggetto: '[Bagnarino] La copia di sicurezza di stanotte non è riuscita', html: T.layoutSemplice({ titolo: 'Copia di sicurezza', anteprima: 'Non è riuscita', corpo: T.sTitolo('La copia di sicurezza non è riuscita') + T.sTesto('Non devi fare niente: Apex Media è già stata avvisata e controlla.') }), testo: 'Copia di sicurezza non riuscita' });
        const apex = require('./_accesso').emailApex();
        if (apex) await inviaEmail({ to: apex, subject: '[Bagnarino] Backup fallito', html: '<p>Backup notturno fallito: ' + T.h(e.message) + '</p>' });
      }
      const C = require('./_contenuti');
      esito.verifiche = await require('./_richieste').avvisaScadenze(C.urlSito('coworking') || sito);
      /* foto nel cestino da più di 30 giorni: via davvero */
      const scadute = await q("DELETE FROM cestino WHERE scade_il < now() RETURNING tipo, dati");
      for (const x of scadute) {
        const id = x.tipo === 'foto' && x.dati && x.dati.galleria && x.dati.galleria.id;
        if (id) await q('DELETE FROM foto WHERE id = $1', [id]);
      }
      esito.cestino = scadute.length;
      esito.siti = await C.avvisaSiti(['srl']);
      json(res, 200, esito);
      return;
    }
    json(res, 400, { errore: 'COMPITO', messaggio: 'compito sconosciuto' });
  } catch (err) { errore(res, err); }
};
