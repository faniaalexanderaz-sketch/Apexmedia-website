/* =============================================================
   BAGNARINO COWORKING — app di gestione della titolare (/gestione)
   Una sola funzione serve le pagine e le azioni dell'app.

   PAGINE (vercel.json: /gestione → ?pagina=app, /gestione/x → ?pagina=x)
     app        l'app: esce solo con una sessione valida, altrimenti
                il server rimanda all'accesso (non è "nascosta" dal
                browser: senza sessione la pagina non viene servita)
     accedi     accesso con email e password
     password   password dimenticata / nuova password (link via email)
     installa   istruzioni per mettere l'app sulla schermata Home
     risposta   arrivo dai pulsanti dell'email: Conferma / Non disponibile

   AZIONI (?azione=…, in JSON)
     senza sessione: accedi, recupero, nuova-password, risposta (link firmato)
     con sessione:   tutte le altre
   Qui dentro c'è anche tutto quello che prima stava nell'area
   riservata /admin: statistiche ("Come va"), clienti, incassi,
   prenotazioni aggiunte a mano, prezzi e posti. Due ruoli:
   "titolare" e "apex" (Apex Media); solo "apex" salva i numeri di
   social, Google e pubblicità del mese.
   Le azioni che cambiano qualcosa accettano solo POST con
   l'intestazione X-Bgn-App: un altro sito non può farle partire.
   ============================================================= */
const crypto = require('crypto');
const { q, disponibile } = require('./_db');
const { impostazioni } = require('./_impostazioni');
const A = require('./_accesso');
const G = require('./_gestione');
const C = require('./_conti');
const Cre = require('./_crescita');
const cal = require('./_calendario');
const P = require('./_prenotazioni');
const T = require('./_email-template');
const avvisi = require('./_avvisi');
const push = require('./_push');
const token = require('./_token');
const pagine = require('./_gestione-pagine');
const Con = require('./_contenuti');
const R = require('./_richieste');
const Bk = require('./_backup');
const M = require('./_messaggi');
const { corpo, ip, json, errore, sitoUrl } = require('./_http');

function html(res, stato, testo) {
  res.statusCode = stato;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(testo);
}
function vai(res, dove) {
  res.statusCode = 302;
  res.setHeader('Location', dove);
  res.setHeader('Cache-Control', 'no-store');
  res.end();
}

/* massimo 10 tentativi l'ora per indirizzo su accesso e recupero password */
async function limite(req, cosa, massimo) {
  const imp = cosa + ':' + crypto.createHash('sha256').update(ip(req) + '::' + (process.env.CRON_SECRET || 'bgn')).digest('hex').slice(0, 24);
  const r = await q("SELECT COUNT(*)::int AS n FROM tentativi WHERE impronta = $1 AND creato_il > now() - interval '1 hour'", [imp]);
  if (r[0].n >= massimo) throw P.errore('TROPPI', 'Troppi tentativi. Riprova tra un’ora.');
  await q('INSERT INTO tentativi (impronta) VALUES ($1)', [imp]);
}

function ambito(testo) { try { return testo ? JSON.parse(String(testo)) : null; } catch (e) { return null; } }

/* ---------- risposta dal link dell'email (senza accesso) ---------- */
const PAROLE = {
  confermata: 'è già confermata', in_attesa: 'è ancora in attesa', presente: 'è già confermata', assente: 'è già confermata',
  non_disponibile: 'ha già avuto la risposta “Non disponibile”', cliente: 'è stata ritirata dal cliente', titolare: 'è stata annullata'
};
async function rispostaDaLink(req, t) {
  const dati = token.leggi(t);
  if (!dati || !Number.isInteger(dati.id) || (dati.a !== 'conferma' && dati.a !== 'non_disponibile')) {
    return { ok: false, titolo: 'Questo pulsante non vale più', testo: 'È passato troppo tempo. Apri l’app per rispondere alla richiesta.' };
  }
  const cfg = await impostazioni();
  try {
    const p = await P.rispondi(dati.id, dati.a);
    await avvisi.esito(p, cfg, sitoUrl(req));
    return dati.a === 'conferma'
      ? { ok: true, titolo: 'Fatto', testo: 'Hai confermato ' + p.nome + ' ' + p.cognome + ', ' + T.quando(p) + '. Gli abbiamo mandato l’email di conferma.' }
      : { ok: true, titolo: 'Fatto', testo: 'Hai risposto “Non disponibile” a ' + p.nome + ' ' + p.cognome + ', ' + T.quando(p) + '. Gli abbiamo mandato il link per scegliere un altro momento.' };
  } catch (e) {
    if (e.codice === 'GIA_FATTO') {
      const x = e.extra || {};
      return { ok: false, titolo: 'Avevi già risposto', testo: 'Questa richiesta ' + (PAROLE[x.stato === 'annullata' ? (x.motivo || 'titolare') : x.stato] || 'ha già una risposta') + '. Non devi fare altro.' };
    }
    if (e.codice === 'NON_TROVATA') return { ok: false, titolo: 'Richiesta non trovata', testo: 'Questa richiesta non esiste più.' };
    throw e;
  }
}

/* ---------- pagine ---------- */
async function servePagina(req, res, nome) {
  if (nome === 'installa') { html(res, 200, pagine.installa()); return; }
  if (!disponibile()) { html(res, 503, pagine.messaggio('L’app non è ancora collegata', 'Il database non è ancora collegato. Scrivi ad Apex Media.')); return; }
  if (nome === 'entra') { html(res, 200, pagine.entra(String(req.query.t || ''))); return; }
  if (nome === 'risposta') { html(res, 200, pagine.risposta(String(req.query.t || ''))); return; }
  if (nome === 'password') {
    const t = String(req.query.t || '');
    html(res, 200, pagine.password(t, t ? !!(await A.recuperoValido(t)) : false));
    return;
  }
  const utente = await A.sessione(req, res);
  if (nome === 'accedi') {
    if (utente) { vai(res, '/gestione'); return; }
    html(res, 200, pagine.accedi());
    return;
  }
  /* l'app, e qualunque altro indirizzo sotto /gestione */
  if (!utente) {
    const richiesta = /^\d+$/.test(String(req.query.richiesta || '')) ? '?richiesta=' + req.query.richiesta : /^\d+$/.test(String(req.query.srl || '')) ? '?srl=' + req.query.srl : req.query.verifiche ? '?verifiche=1' : '';
    vai(res, '/gestione/accedi' + richiesta);
    return;
  }
  html(res, 200, pagine.app({ nome: utente.nome, ruolo: utente.ruolo, chiavePush: push.configurato() ? push.chiavePubblica() : '' }));
}

module.exports = async (req, res) => {
  const azione = req.query.azione;
  try {
    if (req.query.pagina && !azione) { await servePagina(req, res, String(req.query.pagina)); return; }
    if (!disponibile()) { json(res, 501, { errore: 'DB_ASSENTE', messaggio: 'Il database non è ancora collegato.' }); return; }

    const scrive = req.method === 'POST';
    if (req.method !== 'GET' && !scrive) { json(res, 405, { errore: 'METODO', messaggio: 'Metodo non consentito' }); return; }
    if (scrive && req.headers['x-bgn-app'] !== '1') { json(res, 403, { errore: 'ORIGINE', messaggio: 'Richiesta non valida.' }); return; }
    const b = scrive ? corpo(req) : {};

    /* ---- senza sessione ---- */
    if (scrive && azione === 'accedi') {
      await limite(req, 'gest', 10);
      await A.accedi(req, res, b.email, b.password);
      json(res, 200, { ok: true }); return;
    }
    if (scrive && azione === 'recupero') {
      await limite(req, 'recu', 5);
      await A.chiediRecupero(b.email, sitoUrl(req));
      json(res, 200, { ok: true }); return;
    }
    if (scrive && azione === 'nuova-password') {
      await limite(req, 'recu', 10);
      await A.nuovaPassword(req, res, b.token, b.password);
      json(res, 200, { ok: true }); return;
    }
    if (scrive && azione === 'risposta') { json(res, 200, await rispostaDaLink(req, b.t)); return; }
    /* accesso senza password: passkey (Face ID, impronta) oppure link via email */
    if (scrive && azione === 'passkey-sfida') { await limite(req, 'gest', 30); json(res, 200, await A.passkeySfida(req)); return; }
    if (scrive && azione === 'passkey-entra') { await limite(req, 'gest', 30); json(res, 200, await A.passkeyEntra(req, res, b)); return; }
    if (scrive && azione === 'link-chiedi') { await limite(req, 'recu', 5); await A.chiediLink(b.email, sitoUrl(req)); json(res, 200, { ok: true }); return; }
    if (scrive && azione === 'link-entra') { await limite(req, 'recu', 10); await A.entraConLink(req, res, b.token); json(res, 200, { ok: true }); return; }

    /* ---- da qui in poi serve la sessione ---- */
    const utente = await A.sessione(req, res);
    if (!utente) { json(res, 401, { errore: 'NON_AUTORIZZATO', messaggio: 'Devi entrare di nuovo con email e password.' }); return; }
    if (scrive && azione === 'esci') { await A.chiudiSessione(req, res); json(res, 200, { ok: true }); return; }

    const cfg = await impostazioni(), sito = sitoUrl(req);
    if (!scrive) {
      if (azione === 'oggi') { json(res, 200, Object.assign(await G.oggi(cfg), { richiesteSrl: await R.nuove(6), verifiche: (await R.verifiche()).verifiche.filter(x => !x.richiamato && x.giorni <= 30).slice(0, 6), srlUrl: Con.urlSito('srl'), nome: utente.nome, ruolo: utente.ruolo, numeri: await C.numeriAdesso(), negozio: { chiuso: !!(cfg.negozio && cfg.negozio.chiuso), messaggio: (cfg.negozio && cfg.negozio.messaggio) || '' } })); return; }
      if (azione === 'chiusure') { json(res, 200, await G.chiusureInProgramma()); return; }
      if (azione === 'calendario') { json(res, 200, await G.calendario(req.query.mese, cfg)); return; }
      if (azione === 'giorno') { json(res, 200, await G.giorno(req.query.data, cfg)); return; }
      if (azione === 'prenotazioni') { json(res, 200, await G.prenotazioni(cfg)); return; }
      if (azione === 'prenotazione') { json(res, 200, await G.prenotazione(parseInt(req.query.id, 10), cfg)); return; }
      if (azione === 'sito') { json(res, 200, G.sito(cfg)); return; }
      /* Come va: il mese scelto (prenotazioni, incassi, clienti, canali, social, Google,
         pubblicità, ultimi 12 mesi) più i numeri di questo momento */
      if (azione === 'come-va') {
        json(res, 200, Object.assign(await Cre.crescita(req.query.mese), { adesso: await G.comeVa(), numeri: await C.numeriAdesso(), ruolo: utente.ruolo }));
        return;
      }
      if (azione === 'clienti') { json(res, 200, await C.clienti(req.query.cerca)); return; }
      if (azione === 'cliente') { json(res, 200, await C.cliente(parseInt(req.query.id, 10), cfg)); return; }
      if (azione === 'incassi') { json(res, 200, await C.incassi(req.query.periodo, req.query.da, cfg)); return; }
      if (azione === 'coworking') { json(res, 200, await C.coworking(cfg)); return; }
      /* l'elenco degli incassi da scaricare (si apre con Excel) */
      if (azione === 'elenco') {
        const da = cal.isoValida(req.query.da) ? req.query.da : C.primoDelMese(cal.oraRoma().data);
        const a = cal.isoValida(req.query.a) && req.query.a >= da ? req.query.a : cal.aggiungiGiorni(cal.aggiungiMesi(da, 1), -1);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="incassi-bagnarino-' + da + '_' + a + '.csv"');
        res.setHeader('Cache-Control', 'no-store');
        res.end(C.csv(await C.righeIncassi(da, a, cfg)));
        return;
      }
      /* ---- Siti, Richieste, Altro ---- */
      if (azione === 'siti') {
        const due = [];
        for (const s of ['coworking', 'srl']) { const st = await Con.stato(s, cfg); due.push({ sito: s, nome: st.nome, colore: st.colore, descrizione: st.descrizione, url: st.url, bozze: st.bozze, ultimaModifica: st.ultimaModifica }); }
        json(res, 200, { siti: due }); return;
      }
      if (azione === 'sito-stato') { json(res, 200, await Con.stato(String(req.query.sito), cfg)); return; }
      if (azione === 'sito-riepilogo') { json(res, 200, await Con.riepilogo(String(req.query.sito), ambito(req.query.ambito), cfg)); return; }
      if (azione === 'versioni') { json(res, 200, await Con.versioni(String(req.query.sito || 'coworking'))); return; }
      if (azione === 'cestino') { json(res, 200, await Con.cestino()); return; }
      if (azione === 'comune') { json(res, 200, { dati: await Con.comune(cfg), campi: Con.CAMPI_COMUNE }); return; }
      if (azione === 'richieste') { json(res, 200, await R.elenco(req.query.filtro)); return; }
      if (azione === 'richiesta-srl') { json(res, 200, await R.leggi(req.query.id)); return; }
      if (azione === 'verifiche') { json(res, 200, await R.verifiche()); return; }
      if (azione === 'conta') {
        const inAttesa = (await q("SELECT COUNT(*)::int AS n FROM prenotazioni WHERE stato = 'in_attesa' AND data_fine >= $1", [cal.oraRoma().data]))[0].n;
        const nuove = await R.contaNuove();
        json(res, 200, { prenotazioni: inAttesa, richieste: nuove, oggi: inAttesa + nuove }); return;
      }
      if (azione === 'altro') {
        const scelte = (await q("SELECT pubblicato FROM contenuti WHERE sito = 'comune' AND chiave = 'notifiche'"))[0];
        json(res, 200, {
          nome: utente.nome, email: utente.email, ruolo: utente.ruolo, preferenze: utente.preferenze || {},
          notifiche: Object.assign({ prenotazioni: true, richieste: true, verifiche: true }, scelte && scelte.pubblicato),
          passkey: await A.elencoPasskey(utente.id), emailAvvisi: require('./_email').emailTitolare(),
          cestino: (await q('SELECT COUNT(*)::int AS n FROM cestino WHERE scade_il >= now()'))[0].n,
          assistenza: String(process.env.ASSISTENZA_WHATSAPP || '393515940685').replace(/\D/g, ''),
          backup: utente.ruolo === 'apex' ? await Bk.elenco() : null
        }); return;
      }
      if (azione === 'messaggi') { json(res, 200, M.elenco(cfg)); return; }
      if (azione === 'registro') {
        if (utente.ruolo !== 'apex') { json(res, 403, { errore: 'SOLO_APEX', messaggio: 'Il registro lo vede solo Apex Media.' }); return; }
        json(res, 200, await Con.registro(150)); return;
      }
      json(res, 404, { errore: 'AZIONE', messaggio: 'Azione sconosciuta' }); return;
    }

    /* ---- Siti: bozze, pubblicazione, versioni, cestino ---- */
    if (azione === 'sito-bozza') { json(res, 200, await Con.salvaBozza(String(b.sito), b, cfg, utente)); return; }
    if (azione === 'sito-annulla') { json(res, 200, await Con.annullaBozza(String(b.sito), b.ambito || null)); return; }
    if (azione === 'sito-pubblica') { json(res, 200, await Con.pubblica(String(b.sito), b.ambito || null, cfg, utente)); return; }
    if (azione === 'sito-ripristina') { json(res, 200, await Con.ripristina(b.id, cfg, utente)); return; }
    if (azione === 'cestino-recupera') { json(res, 200, await Con.recupera(b.id, cfg, utente, G.recuperaFoto)); return; }
    if (azione === 'comune-salva') { json(res, 200, await Con.salvaComune(b, cfg, utente)); return; }
    if (azione === 'foto-carica') { json(res, 200, await G.caricaFoto(b)); return; }
    if (azione === 'piano-srl') {
      if (utente.ruolo !== 'apex') { json(res, 403, { errore: 'SOLO_APEX', messaggio: 'Il piano del sito lo cambia Apex Media.' }); return; }
      json(res, 200, await Con.salvaPiano(b.piano, utente)); return;
    }
    /* ---- Richieste dal sito s.r.l. ---- */
    if (azione === 'richiesta-stato') { const x = await R.cambiaStato(b.id, b.stato); await Con.registra(utente, 'richiesta-' + b.stato, x.chi); json(res, 200, x); return; }
    if (azione === 'richiesta-nota') { json(res, 200, await R.salvaNota(b.id, b.nota)); return; }
    if (azione === 'verifica-richiamata') { json(res, 200, await R.verificaRichiamata(b.id, b.fatto)); return; }
    /* ---- Altro ---- */
    if (azione === 'preferenze') { json(res, 200, await A.salvaPreferenze(utente.id, b)); return; }
    if (azione === 'notifiche-scelte') {
      const scelte = { prenotazioni: b.prenotazioni !== false, richieste: b.richieste !== false, verifiche: b.verifiche !== false };
      await q(`INSERT INTO contenuti (sito, chiave, pubblicato) VALUES ('comune', 'notifiche', $1)
               ON CONFLICT (sito, chiave) DO UPDATE SET pubblicato = EXCLUDED.pubblicato, aggiornato_il = now()`, [JSON.stringify(scelte)]);
      json(res, 200, scelte); return;
    }
    if (azione === 'messaggi-salva') { const x = await M.salva(b, cfg, q); await Con.registra(utente, 'messaggi-automatici', Object.keys(b.messaggi || {}).join(', ')); json(res, 200, x); return; }
    if (azione === 'messaggio-prova') { json(res, 200, await M.prova(String(b.quale), cfg, sito, utente.email, b.messaggi ? b : null)); return; }
    if (azione === 'messaggio-anteprima') { json(res, 200, M.anteprima(String(b.quale), cfg, sito, b.messaggi ? b : null)); return; }
    if (azione === 'esci-ovunque') { await A.esciOvunque(req, res, utente.id); await Con.registra(utente, 'esci-ovunque', ''); json(res, 200, { ok: true }); return; }
    if (azione === 'backup-ora') {
      if (utente.ruolo !== 'apex') { json(res, 403, { errore: 'SOLO_APEX', messaggio: 'Le copie le gestisce Apex Media.' }); return; }
      json(res, 200, await Bk.creaBackup('a mano')); return;
    }
    if (azione === 'passkey-opzioni') { json(res, 200, await A.passkeyOpzioni(req, utente)); return; }
    if (azione === 'passkey-registra') { const x = await A.passkeyRegistra(req, utente, b); await Con.registra(utente, 'passkey-aggiunta', x.nome); json(res, 200, x); return; }
    if (azione === 'passkey-togli') { json(res, 200, await A.passkeyTogli(utente.id, b.id)); return; }

    /* i numeri di social, Google e pubblicità li aggiorna solo Apex Media */
    if (azione === 'numeri-mese') {
      if (utente.ruolo !== 'apex') { json(res, 403, { errore: 'SOLO_APEX', messaggio: 'Questi numeri li aggiorna Apex Media.' }); return; }
      json(res, 200, await Cre.salvaMarketing(b)); return;
    }
    /* pagamento in sede: contanti, carta o bonifico */
    if (azione === 'pagato') { json(res, 200, await C.segnaPagato(parseInt(b.id, 10), b.pagato, b.metodo)); return; }
    /* prenotazione aggiunta a mano (chi telefona o passa di persona): è già confermata */
    if (azione === 'prenotazione-nuova') {
      const p = await P.prenota(b, { manuale: true });
      const conEmail = !!G.emailVera(p.email);
      if (conEmail) await avvisi.esito(p, cfg, sito);
      json(res, 200, { id: p.id, codice: p.codice, conEmail }); return;
    }
    if (azione === 'cliente-elimina') { json(res, 200, await P.eliminaCliente(parseInt(b.id, 10))); return; }
    /* prezzi, numero di posti, messaggi WhatsApp del sito */
    if (azione === 'coworking') { json(res, 200, await C.salvaCoworking(b, cfg)); return; }

    /* richieste: Conferma / Non disponibile */
    if (azione === 'rispondi') {
      const p = await P.rispondi(parseInt(b.id, 10), b.esito);
      /* rifiuto con un motivo pronto: "Già occupato", "Chiuso quel giorno", "Altro" */
      if (b.esito === 'non_disponibile' && (b.motivo === 'occupato' || b.motivo === 'chiuso')) p.motivoRifiuto = b.motivo;
      const e = await avvisi.esito(p, cfg, sito);
      await P.storia(p.id, b.esito === 'conferma' ? 'Accettata' : 'Rifiutata' + (p.motivoRifiuto === 'occupato' ? ' · già occupato' : p.motivoRifiuto === 'chiuso' ? ' · chiuso quel giorno' : ''), utente.nome);
      if (e && e.inviata) await P.storia(p.id, 'Email inviata a ' + p.nome, '');
      await Con.registra(utente, b.esito === 'conferma' ? 'prenotazione-accettata' : 'prenotazione-rifiutata', p.nome + ' ' + p.cognome + ', ' + T.quando(p));
      json(res, 200, { id: p.id, stato: p.stato, email: !!(e && e.inviata) }); return;
    }
    /* "Proponi un altro orario": il cliente riceve un'email con un pulsante per accettare in un clic */
    if (azione === 'proponi') {
      const p = await P.leggi(parseInt(b.id, 10));
      if (p.stato !== 'in_attesa') throw P.errore('GIA_FATTO', 'Questa richiesta ha già una risposta.');
      if (!G.emailVera(p.email)) throw P.errore('DATI', 'Questa persona non ha lasciato l’email: chiamala o scrivile su WhatsApp.');
      const fascia = p.pacchetto === 'giornata' && ['mattina', 'pomeriggio', 'giornata'].indexOf(b.fascia) !== -1 ? b.fascia : 'giornata';
      if (!cal.isoValida(b.data) || b.data < cal.oraRoma().data || !cal.fasciaAperta(b.data, fascia, cfg)) throw P.errore('DATA', 'In quel momento il coworking è chiuso: scegli un altro giorno.');
      const link = sito + '/api/cliente?azione=accetta&t=' + encodeURIComponent(token.firma({ a: 'proposta', id: p.id, d: b.data, f: fascia }, 7 * 86400));
      const m = T.propostaOrario(P.completa(p, cfg), cfg, sito, { data: b.data, fascia }, link);
      const e = await require('./_email').inviaEmail({ to: p.email, subject: m.oggetto, html: m.html, testo: m.testo });
      const nuovo = T.quando({ pacchetto: p.pacchetto, fascia, data_inizio: b.data, data_fine: b.data });
      await P.storia(p.id, 'Proposto un altro momento: ' + nuovo + (e.inviata ? ' · email inviata' : ''), utente.nome);
      json(res, 200, { id: p.id, proposta: nuovo, email: !!e.inviata }); return;
    }
    /* annullare una prenotazione confermata: al cliente le scuse con il link */
    if (azione === 'annulla') {
      const p = await P.annullaDaAdmin(parseInt(b.id, 10));
      await avvisi.esito(p, cfg, sito);
      json(res, 200, { id: p.id, stato: 'annullata' }); return;
    }
    /* "È arrivata/o": vale il timbro della Bagnarino Card */
    if (azione === 'arrivo') {
      /* arrivato: true → è venuta/o; assente: true → non è venuta/o; arrivato: false → si rimette com'era */
      const r = await P.segnaPresenza(parseInt(b.id, 10), b.assente === true ? 'assente' : b.arrivato === false ? 'confermata' : 'presente');
      json(res, 200, { id: r.id, stato: r.stato, timbro: r.timbro, timbri: r.timbri, premio: r.premio, premioSbloccato: r.premioSbloccato }); return;
    }
    if (azione === 'chiudi') { json(res, 200, await G.chiudi(b.da, b.a, b.valore, cfg)); return; }
    if (azione === 'scuse') { json(res, 200, await G.mandaScuse(b.ids, cfg, sito)); return; }

    if (azione === 'avviso') { json(res, 200, await G.salvaAvviso(b)); return; }
    if (azione === 'contatti') { json(res, 200, await G.salvaContatti(b)); return; }
    if (azione === 'negozio') { json(res, 200, await G.salvaNegozio(b)); return; }
    if (azione === 'testi') { json(res, 200, await G.salvaTesti(b)); return; }
    if (azione === 'calcolatrici') { json(res, 200, await G.salvaCalcolatrici(b)); return; }
    if (azione === 'foto-aggiungi') { json(res, 200, await G.aggiungiFoto(b)); return; }
    if (azione === 'foto-togli') { json(res, 200, await G.togliFoto(b.id)); return; }
    if (azione === 'foto-ordine') { json(res, 200, await G.ordinaFoto(b.ids)); return; }

    if (azione === 'push-iscrivi') {
      if (!push.configurato()) { json(res, 501, { errore: 'PUSH_SPENTE', messaggio: 'Le notifiche non sono ancora configurate.' }); return; }
      const ok = await push.iscrivi(utente.id, b.iscrizione);
      if (!ok) throw P.errore('DATI', 'Non sono riuscita ad attivare le notifiche su questo telefono.');
      /* subito una notifica di prova, solo a questo telefono */
      const prova = b.prova === false ? null : await push.inviaPush(
        { titolo: 'Le notifiche funzionano', corpo: 'Da ora ti avviso qui a ogni nuova richiesta.', url: '/gestione', tag: 'prova' }, b.iscrizione.endpoint);
      json(res, 200, { ok: true, prova: prova ? prova.inviate === 1 : null }); return;
    }
    if (azione === 'push-togli') { await push.disiscrivi(b.endpoint); json(res, 200, { ok: true }); return; }

    json(res, 404, { errore: 'AZIONE', messaggio: 'Azione sconosciuta' });
  } catch (err) {
    if (err && (err.codice === 'PASSWORD' || err.codice === 'LINK_SCADUTO')) {
      json(res, err.codice === 'PASSWORD' ? 401 : 410, { errore: err.codice, messaggio: err.message }); return;
    }
    errore(res, err);
  }
};
