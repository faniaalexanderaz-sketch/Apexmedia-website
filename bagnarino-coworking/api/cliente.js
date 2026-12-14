/* =============================================================
   BAGNARINO COWORKING — API per il cliente (una sola funzione)
   Gli indirizzi pubblici restano separati grazie a vercel.json:
     GET  /api/prenotazione?codice=&email=  → stato
     POST /api/annulla   { codice, email }  → annullamento
     POST /api/vantaggi  { email, telefono, data } → omaggi e carnet
     POST /api/card      { email, codice }  → Bagnarino Card
     GET  /api/cliente?azione=disiscrivi&id=&t= → stop email promozionali
   Una funzione invece di quattro: il piano gratuito di Vercel
   ne ammette un numero limitato per progetto.
   ============================================================= */
const P = require('./_prenotazioni');
const { impostazioni } = require('./_impostazioni');
const avvisi = require('./_avvisi');
const { corpo, json, errore, soloMetodo, sitoUrl } = require('./_http');

module.exports = async (req, res) => {
  const azione = req.query.azione;
  try {
    if (azione === 'stato') {
      if (!soloMetodo(req, res, 'GET')) return;
      json(res, 200, await P.stato(req.query.codice, req.query.email));
      return;
    }
    if (azione === 'disiscrivi') {
      /* link nelle email "ci manchi": niente più email promozionali */
      const ok = await require('./_fidelizzazione').disiscrivi(req.query.id, req.query.t);
      res.statusCode = ok ? 200 : 400;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end('<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bagnarino Coworking</title>' +
        '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#111922;color:#FAF6EE;font:18px/1.6 system-ui,sans-serif;text-align:center;padding:24px">' +
        '<div><p style="font-size:26px;margin:0 0 10px">' + (ok ? 'Fatto.' : 'Link non valido.') + '</p><p style="margin:0 0 20px;color:#c9c3b8">' +
        (ok ? 'Non riceverai più email promozionali dal Bagnarino Coworking. Le email delle tue prenotazioni continueranno ad arrivare.' : 'Scrivici su WhatsApp e ti togliamo noi dalla lista.') +
        '</p><a href="/" style="color:#DDB05C">Torna al sito</a></div></body></html>');
      return;
    }
    /* "Sì, va bene": il cliente accetta l'orario proposto dalla titolare.
       Il link dell'email apre una pagina con un pulsante: la prenotazione
       nasce solo al tocco (i programmi di posta che "visitano" i link non la confermano). */
    if (azione === 'accetta') {
      const token = require('./_token'), T = require('./_email-template');
      const d = token.leggi(String(req.query.t || ''));
      const pagina = (titolo, testo, extra) => {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end('<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Bagnarino Coworking</title>' +
          '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#FAF6EE;color:#111922;font:19px/1.55 system-ui,sans-serif;text-align:center;padding:24px">' +
          '<div style="max-width:460px"><p style="font:700 28px/1.2 system-ui,sans-serif;margin:0 0 12px">' + T.h(titolo) + '</p><p style="margin:0 0 24px">' + T.h(testo) + '</p>' + (extra || '') + '</div></body></html>');
      };
      const bottone = (href, testo) => '<a href="' + T.h(href) + '" style="display:block;padding:18px;border-radius:10px;background:#1B2A3A;color:#fff;font-weight:700;text-decoration:none">' + T.h(testo) + '</a>';
      if (!d || d.a !== 'proposta') { pagina('Questo pulsante non vale più', 'È passato troppo tempo. Scegli tu un momento dal calendario.', bottone('/prenota', 'Vai al calendario')); return; }
      const nuovo = T.quando({ pacchetto: 'giornata', fascia: d.f, data_inizio: d.d, data_fine: d.d });
      if (req.method !== 'POST') {
        pagina('Confermi ' + nuovo + '?', 'Tocca il pulsante e il posto è tuo. Si paga in sede.',
          '<form method="post" action="/api/cliente?azione=accetta&t=' + encodeURIComponent(String(req.query.t)) + '"><button style="width:100%;padding:20px;border:0;border-radius:10px;background:#2E6B45;color:#fff;font:700 21px/1.2 system-ui,sans-serif;cursor:pointer">Sì, confermo</button></form>');
        return;
      }
      try {
        const p = await P.accettaProposta(d.id, d.d, d.f);
        const cfg = await impostazioni();
        await avvisi.esito(Object.assign(P.completa(await P.leggi(p.id), cfg), { stato: 'confermata' }), cfg, sitoUrl(req));
        pagina('Prenotazione confermata', 'Ti aspettiamo ' + nuovo + '. Ti abbiamo mandato un’email con tutti i dettagli.', bottone('/', 'Torna al sito'));
      } catch (e) {
        if (e && e.codice === 'GIA_FATTO') pagina('Avevi già risposto', 'Questa richiesta ha già avuto una risposta. Controlla la tua email.', bottone('/', 'Torna al sito'));
        else if (e && e.codice) pagina('Quel momento non è più libero', 'Nel frattempo il posto è stato preso. Scegli tu un altro momento dal calendario.', bottone('/prenota', 'Vai al calendario'));
        else throw e;
      }
      return;
    }
    if (!soloMetodo(req, res, 'POST')) return;
    const b = corpo(req);
    if (azione === 'vantaggi') { json(res, 200, await P.vantaggi(b.email, b.telefono, b.data)); return; }
    if (azione === 'card') { json(res, 200, await P.card(b.email, b.codice)); return; }
    if (azione === 'annulla') {
      const p = await P.annulla(b.codice, b.email);
      await avvisi.esito(p, await impostazioni(), sitoUrl(req));
      json(res, 200, { codice: p.codice, stato: 'annullata' });
      return;
    }
    json(res, 404, { errore: 'AZIONE', messaggio: 'Azione sconosciuta' });
  } catch (err) { errore(res, err); }
};
