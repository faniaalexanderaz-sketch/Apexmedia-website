/* =============================================================
   BAGNARINO — app di gestione, le schermate nuove
   Cinque schede in basso: Oggi · Prenotazioni · Richieste · Siti · Altro.
   Questo file si aggancia ad app-gestione.js (che resta com'è) e
   aggiunge: il foglio che sale dal basso, i pallini con i numeri,
   il "?" di aiuto, "Testo più grande", le richieste del sito
   Bagnarino s.r.l., le verifiche, il rifiuto con motivo, la
   proposta di un altro orario e tutta la scheda Altro.
   La scheda Siti sta in app-siti.js.
   Come app-gestione.js deve girare su telefoni Android non recenti:
   niente frecce, niente const/let, niente modelli di stringa.
   ============================================================= */
(function () {
  'use strict';
  /* "Testo più grande": si applica subito, prima che compaia qualcosa */
  try { if (localStorage.getItem('bgn-testo-grande') === '1') document.documentElement.className += ' g-grande'; } catch (x) { /* niente */ }

  (window.BGN_ESTENSIONI = window.BGN_ESTENSIONI || []).push(function (A) {
    var $ = A.$, $$ = A.$$, e = A.e, chiama = A.chiama, leggi = A.leggi, S = A.SCHERMATE, vista = A.vista;

    function vibra() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { /* niente */ } }
    A.vibra = vibra;
    function quandoFa(isoData) {
      var d = new Date(isoData), ora = new Date(), giorni = Math.round((new Date(ora.getFullYear(), ora.getMonth(), ora.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
      var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      if (giorni <= 0) return 'oggi alle ' + hm;
      if (giorni === 1) return 'ieri alle ' + hm;
      return 'il ' + d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
    }
    A.quandoFa = quandoFa;

    /* ---------- il foglio che sale dal basso ---------- */
    var foglio = $('[data-foglio]'), foglioCorpo = $('.g-foglio-corpo', foglio), foglioPrima = null, foglioChiuso = null;
    function apriFoglio(titoloF, html, allaChiusura) {
      $('[data-foglio-titolo]', foglio).textContent = titoloF;
      $('[data-foglio-dentro]', foglio).innerHTML = html;
      foglioPrima = document.activeElement; foglioChiuso = allaChiusura || null;
      foglio.hidden = false;
      document.body.classList.add('g-fermo');
      foglioCorpo.scrollTop = 0;
      foglioCorpo.focus();
      return $('[data-foglio-dentro]', foglio);
    }
    function chiudiFoglio() {
      if (foglio.hidden) return;
      foglio.hidden = true;
      document.body.classList.remove('g-fermo');
      $('[data-foglio-dentro]', foglio).innerHTML = '';
      var f = foglioChiuso; foglioChiuso = null;
      try { if (foglioPrima && foglioPrima.focus) foglioPrima.focus(); } catch (x) { /* niente */ }
      if (f) f();
    }
    foglio.addEventListener('click', function (ev) { if (ev.target.closest('[data-foglio-chiudi]')) chiudiFoglio(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !foglio.hidden) chiudiFoglio(); });
    window.addEventListener('hashchange', chiudiFoglio);
    A.apriFoglio = apriFoglio; A.chiudiFoglio = chiudiFoglio;
    var TORNA = '<button class="g-btn g-btn-grigio" type="button" data-foglio-chiudi>No, torna indietro</button>';
    A.TORNA = TORNA;

    /* ---------- "Salvato" piccolo ---------- */
    var salvatoEl = $('[data-salvato]'), salvatoTimer = null;
    function salvato(testo) {
      salvatoEl.textContent = testo || 'Salvato';
      salvatoEl.hidden = false;
      clearTimeout(salvatoTimer);
      salvatoTimer = setTimeout(function () { salvatoEl.hidden = true; }, 1800);
    }
    A.salvato = salvato;

    /* ---------- interruttore grande ---------- */
    function leva(nome, titoloL, acceso, si, no, extra) {
      return '<button class="g-interruttore" type="button" role="switch" aria-checked="' + !!acceso + '" data-nuova-leva="' + e(nome) + '" data-si="' + e(si || '') + '" data-no="' + e(no || '') + '"' + (extra || '') + '><span><strong>' + e(titoloL) +
        '</strong><small>' + e(acceso ? (si || '') : (no || '')) + '</small></span><span class="g-leva" aria-hidden="true"></span></button>';
    }
    A.leva = leva;
    function giraLeva(b) {
      var ora = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(ora));
      var s = $('small', b); if (s) s.textContent = b.getAttribute(ora ? 'data-si' : 'data-no');
      vibra();
      return ora;
    }
    A.giraLeva = giraLeva;

    /* ---------- a quale scheda appartiene ogni schermata ---------- */
    var SCHEDA = {
      calendario: 'prenotazioni', giorno: 'prenotazioni', 'chiudi-giorni': 'prenotazioni', prenotazione: 'prenotazioni', pagamento: 'prenotazioni', nuova: 'prenotazioni',
      'come-va': 'altro', 'come-va-anno': 'altro', 'numeri-mese': 'altro', profilo: 'altro', impostazioni: 'altro', clienti: 'altro', cliente: 'altro', incassi: 'altro',
      'imp-prezzi': 'siti', 'imp-posti': 'siti', 'imp-chiusure': 'siti', 'imp-messaggi': 'siti',
      sito: 'siti', 'sito-negozio': 'siti', 'sito-calcolatrici': 'siti', 'sito-testi': 'siti', 'sito-avviso': 'siti', 'sito-foto': 'siti', 'sito-contatti': 'siti'
    };
    function sistemaSchede() { Object.keys(S).forEach(function (k) { if (SCHEDA[k]) S[k].voce = SCHEDA[k]; }); }

    /* ---------- pallini con i numeri, e il numero sull'icona dell'app ---------- */
    function pallini() {
      leggi('conta').then(function (n) {
        ['oggi', 'prenotazioni', 'richieste'].forEach(function (k) {
          var p = $('[data-pallino="' + k + '"]');
          if (!p) return;
          p.hidden = !n[k];
          p.textContent = n[k] > 9 ? '9+' : String(n[k] || '');
          p.setAttribute('aria-label', n[k] ? n[k] + ' da guardare' : '');
        });
        try { if (navigator.setAppBadge) { if (n.oggi) navigator.setAppBadge(n.oggi); else navigator.clearAppBadge(); } } catch (x) { /* niente */ }
      }, function () { /* i pallini non devono mai fermare l'app */ });
    }
    A.pallini = pallini;

    /* ---------- il "?" in alto: cosa posso fare qui ---------- */
    var AIUTO = {
      oggi: ['Cosa trovi in “Oggi”', 'In alto c’è quello che aspetta una tua risposta: le prenotazioni da accettare e le persone da richiamare. Sotto, chi arriva oggi in coworking. In fondo, i pulsanti per le cose che fai più spesso.'],
      prenotazioni: ['Le prenotazioni', 'Qui vedi tutte le prenotazioni del coworking. In alto quelle da accettare o rifiutare. Tocca un nome per vedere i dettagli, chiamare o scrivere su WhatsApp. Con “Calendario” vedi i giorni uno per uno.'],
      calendario: ['Il calendario', 'Ogni giorno mostra quante persone ci sono. Tocca un giorno per vedere chi viene o per chiuderlo. I giorni chiusi non si possono prenotare dal sito.'],
      prenotazione: ['Una prenotazione', 'Puoi accettare, rifiutare scegliendo un motivo, oppure proporre un altro momento: il cliente riceve un’email e conferma con un tocco. In fondo vedi tutto quello che è successo.'],
      richieste: ['Le richieste', 'Sono le persone che hanno lasciato il numero sul sito Bagnarino s.r.l. per essere richiamate. Tocca “Chiama”: quando torni nell’app ti chiedo se sei riuscita a parlarci.'],
      richiesta: ['Una richiesta', 'Chiama o scrivi su WhatsApp. Poi segna a che punto sei: da richiamare, richiamato, chiusa. Le note le vedi solo tu.'],
      verifiche: ['Le verifiche', 'Sono i clienti che hanno chiesto di essere avvisati prima che scada la verifica del registratore. In alto quelle che scadono prima.'],
      siti: ['I tuoi siti', 'Da qui cambi quello che si legge sui due siti: prezzi, testi, foto, domande. Scegli il sito e poi la parte da cambiare. Niente va online finché non tocchi “Pubblica”.'],
      modifica: ['Modificare un sito', 'Ogni riga è una parte del sito. Quello che scrivi si salva da solo come prova: il sito cambia solo quando tocchi “Pubblica”. Se sbagli, in “Versioni precedenti” torni indietro.'],
      sezione: ['Cambiare testi e foto', 'Scrivi nei campi: si salva da solo. Sotto ogni campo c’è scritto dove si vede sul sito. Con “Guarda come viene” vedi la pagina con le tue modifiche, prima di pubblicarle.'],
      prezzi: ['Cambiare i prezzi', 'Tocca il numero e scrivi il prezzo nuovo. Puoi anche mettere un prezzo in offerta fino a un certo giorno: alla scadenza torna da solo il prezzo normale. Alla fine tocca “Pubblica i prezzi”.'],
      elenco: ['Un elenco', 'Con le frecce sposti una voce più su o più giù. Con “Visibile sul sito” la nascondi senza cancellarla. Quello che elimini resta 30 giorni nel cestino.'],
      profilo: ['Altro', 'Qui trovi i numeri del coworking, i clienti, gli incassi, i tuoi dati, i messaggi che partono da soli e l’aiuto di Apex Media.'],
      dati: ['I dati dell’attività', 'Telefono, email, indirizzo e orari. Li scrivi una volta sola e cambiano su tutti e due i siti.'],
      'messaggi-auto': ['I messaggi automatici', 'Sono le email che partono da sole quando accetti o rifiuti una prenotazione. Puoi cambiare la frase iniziale e mandarti una prova.'],
      cestino: ['Il cestino', 'Quello che elimini resta qui 30 giorni. Tocca “Recupera” per rimetterlo al suo posto.']
    };
    var GENERICO = ['Serve una mano?', 'Tocca “Indietro” in alto per tornare alla schermata di prima. Se qualcosa non ti torna, in “Altro” c’è “Assistenza Apex Media”: ci scrivi su WhatsApp e ti rispondiamo noi.'];
    $('[data-aiuto]').addEventListener('click', function () {
      var a = AIUTO[A.rotta().nome] || GENERICO;
      apriFoglio(a[0], '<p class="g-testo">' + e(a[1]) + '</p><div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-foglio-chiudi>Ho capito</button>' +
        '<a class="g-btn g-btn-chiaro" href="#guida" data-foglio-chiudi>Come si usa l’app</a></div>');
    });

    /* dopo ogni disegno */
    A.prima = function () { /* serve ad app-siti.js */ if (A.primaSiti) A.primaSiti.apply(null, arguments); };
    A.dopo = function (r, s) { pallini(); if (A.dopoSiti) A.dopoSiti(r, s); };

    /* =============================================================
       OGGI
       ============================================================= */
    function schedaSrl(r) {
      return '<li class="g-scheda' + (r.stato === 'nuova' ? ' g-scheda-attesa' : '') + '">' +
        '<p class="g-da"><span class="g-punto g-punto-srl" aria-hidden="true"></span>Bagnarino s.r.l. · ' + e(quandoFa(r.ricevuta)) + '</p>' +
        '<a class="g-nome g-link" href="#richiesta/' + r.id + '">' + e(r.chi) + '</a>' +
        '<p class="g-quando">' + e(r.informazioni ? 'Chiede informazioni su ' + r.modello : r.tipo) + (r.orario ? ' · ' + e(r.orario) : '') + '</p>' +
        (r.messaggio ? '<p class="g-cosa">' + e(r.messaggio) + '</p>' : '') +
        (r.stato === 'richiamato' ? '<p class="g-inviata"><span class="g-etichetta g-etichetta-ok">Richiamato</span></p>' : r.stato === 'chiusa' ? '<p class="g-inviata"><span class="g-etichetta g-etichetta-no">Chiusa</span></p>' : '') +
        '<div class="g-due">' +
        (r.telefonoLink ? '<a class="g-btn g-btn-verde" href="tel:' + e(r.telefonoLink) + '" data-chiamata="' + r.id + '" data-chi="' + e(r.nome) + '">' + A.ico('telefono') + 'Chiama</a>' : '') +
        (r.whatsapp ? '<a class="g-btn g-btn-chiaro" href="https://wa.me/' + e(r.whatsapp) + '" target="_blank" rel="noopener">' + A.ico('messaggio') + 'WhatsApp</a>' : '') + '</div></li>';
    }
    function schedaVerifica(v) {
      var quando = v.giorni < 0 ? 'Scaduta da ' + (-v.giorni) + (v.giorni === -1 ? ' giorno' : ' giorni') : v.giorni === 0 ? 'Scade oggi' : 'Scade tra ' + v.giorni + (v.giorni === 1 ? ' giorno' : ' giorni');
      return '<li class="g-scheda' + (!v.richiamato && v.giorni <= 30 ? ' g-scheda-attesa' : '') + '">' +
        '<p class="g-nome">' + e(v.chi) + '</p>' +
        '<p class="g-quando">' + e(quando) + ' · ' + e(A.giornoBreve(v.scadenza)) + '</p>' +
        (v.modello ? '<p class="g-cosa">' + e(v.modello) + '</p>' : '') +
        (v.richiamato ? '<p class="g-inviata"><span class="g-etichetta g-etichetta-ok">Richiamato</span></p><div class="g-pulsanti"><button class="g-btn g-btn-chiaro" type="button" data-verifica="' + v.id + '" data-fatto="no">Ho sbagliato: è da richiamare</button></div>'
          : '<div class="g-due">' + (v.telefonoLink ? '<a class="g-btn g-btn-verde" href="tel:' + e(v.telefonoLink) + '">' + A.ico('telefono') + 'Chiama</a>' : '') +
            '<button class="g-btn g-btn-chiaro" type="button" data-verifica="' + v.id + '" data-fatto="si">' + A.ico('si') + 'Richiamato</button></div>') + '</li>';
    }

    S.oggi = { titolo: 'Oggi', voce: 'oggi', disegna: function () {
      return Promise.all([leggi('oggi'), A.statoNotifiche()]).then(function (v) {
        var d = v[0], st = v[1], ora = new Date().getHours();
        var html = '<p class="g-saluto">' + (ora >= 18 ? 'Buonasera ' : 'Buongiorno ') + e(d.nome || A.NOME) + '</p><p class="g-data">' + e(A.giornoLungo(d.oggi)) + '</p>';
        if (st === 'da-attivare' || st === 'serve-app' || st === 'bloccate' || st === 'aggiorna-chrome') html += A.riquadroNotifiche(st, true);
        if (d.negozio && d.negozio.chiuso) html += A.riquadroNegozio(d.negozio);

        var srl = d.richiesteSrl || [], daFare = d.inAttesa.length + srl.length;
        html += '<h2 class="g-sezione">Da fare adesso</h2>';
        if (!daFare) html += '<p class="g-vuoto g-vuoto-ok">Tutto a posto. Nessuno aspetta una tua risposta.</p>';
        else html += '<ul class="g-lista">' + d.inAttesa.map(function (p) { return A.schedaRichiesta(p).replace('<a class="g-nome', '<p class="g-da"><span class="g-punto g-punto-cow" aria-hidden="true"></span>Coworking · prenotazione da accettare</p><a class="g-nome'); }).join('') + srl.map(schedaSrl).join('') + '</ul>';

        html += '<h2 class="g-sezione">Oggi in coworking</h2>';
        html += d.arrivi.length ? '<ul class="g-lista">' + d.arrivi.map(function (p) {
          var arrivata = p.stato === 'presente';
          return '<li class="g-scheda"><a class="g-nome g-link" href="#prenotazione/' + p.id + '">' + e(p.nome) + '</a><p class="g-quando">' + e(p.cosa) + '</p>' +
            (p.mensile ? '' : arrivata
              ? '<p class="g-inviata"><span class="g-etichetta g-etichetta-ok">È arrivata/o</span>' + (p.importo > 0 && p.pagato ? ' <span class="g-etichetta g-etichetta-ok">Pagato</span>' : '') + '</p>' +
                (p.importo > 0 && !p.pagato ? '<div class="g-pulsanti"><a class="g-btn g-btn-chiaro" href="#pagamento/' + p.id + '">Ha pagato ' + A.euro(p.importo) + '</a></div>' : '')
              : '<div class="g-pulsanti"><button class="g-btn g-btn-chiaro" type="button" data-arrivo="' + p.id + '" data-chi="' + e(p.nome) + '">' + A.ico('si') + 'È arrivata/o</button></div>') + '</li>';
        }).join('') + '</ul>' : '<p class="g-vuoto">' + (d.chiusura === 'giorno' ? 'Oggi il coworking è chiuso.' : 'Oggi non arriva nessuno.') + '</p>';
        if (d.arriviDomani && d.arriviDomani.length) html += '<p class="g-nota">Domani ' + (d.arriviDomani.length === 1 ? 'arriva una persona' : 'arrivano ' + d.arriviDomani.length + ' persone') + '. <a class="g-link" href="#giorno/' + d.domani + '">Guarda chi</a></p>';

        if (d.verifiche && d.verifiche.length) {
          html += '<h2 class="g-sezione">Verifiche in scadenza</h2><ul class="g-lista">' + d.verifiche.slice(0, 3).map(schedaVerifica).join('') + '</ul>' +
            (d.verifiche.length > 3 ? '<p class="g-nota"><a class="g-link" href="#verifiche">Guardale tutte</a></p>' : '');
        }

        html += '<h2 class="g-sezione">Fai subito</h2><div class="g-rapide">' +
          '<a class="g-btn g-btn-chiaro" href="#nuova">' + A.ico('piu') + 'Aggiungi una prenotazione</a>' +
          (d.chiusura === 'giorno'
            ? '<button class="g-btn g-btn-chiaro" type="button" data-riapri-oggi="' + d.oggi + '">' + A.ico('si') + 'Riapri il coworking oggi</button>'
            : '<button class="g-btn g-btn-chiaro" type="button" data-chiudi-oggi="' + d.oggi + '">' + A.ico('no') + 'Oggi il coworking è chiuso</button>') +
          '<a class="g-btn g-btn-chiaro" href="#prezzi/' + ultimoSito() + '">' + A.ico('euro') + 'Cambia un prezzo</a>' +
          '<a class="g-btn g-btn-chiaro" href="#siti">' + A.ico('matita') + 'Modifica il sito</a></div>';
        vista.innerHTML = html;
        A.ascoltaNotifiche();
      });
    } };
    A.ICO.euro = '<path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>';
    A.ICO.matita = '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>';
    A.ICO.occhio = '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>';
    A.ICO.cestino = '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>';
    A.ICO.orologio = '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>';
    function ultimoSito() { try { return localStorage.getItem('bgn-ultimo-sito') === 'srl' ? 'srl' : 'coworking'; } catch (x) { return 'coworking'; } }
    A.ultimoSito = ultimoSito;

    /* ---------- dopo "Chiama": sei riuscita a parlarci? ---------- */
    var chiamata = null;
    function chiediEsitoChiamata() {
      if (!chiamata) return;
      var c = chiamata; chiamata = null;
      clearTimeout(c.timer);
      var dentro = apriFoglio('Sei riuscita a parlare con ' + c.chi + '?', '<p class="g-testo">Se sì, la tolgo dalle persone da richiamare.</p><div class="g-pulsanti">' +
        '<button class="g-btn g-btn-verde" type="button" data-parlato="si">' + A.ico('si') + 'Sì, ci ho parlato</button>' +
        '<button class="g-btn g-btn-grigio" type="button" data-parlato="no">No, riprovo più tardi</button></div>');
      dentro.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-parlato]');
        if (!b) return;
        chiudiFoglio();
        if (b.getAttribute('data-parlato') !== 'si') return;
        chiama('richiesta-stato', { id: c.id, stato: 'richiamato' }).then(function () { A.mostraFatto(c.chi + ' è tra i richiamati.'); A.ridisegna(); }, function (x) { A.mostraErrore(x.message); });
      });
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && chiamata && chiamata.uscita) setTimeout(chiediEsitoChiamata, 400); else if (document.hidden && chiamata) chiamata.uscita = true; });

    /* ---------- rifiuto con un motivo già pronto ---------- */
    function rifiuta(b) {
      var id = b.getAttribute('data-rifiuta'), chi = b.getAttribute('data-chi');
      var dentro = apriFoglio('Perché rifiuti ' + chi + '?', '<p class="g-testo">Scegli il motivo: ' + e(chi) + ' riceve un’email gentile con il link per scegliere un altro momento.</p><div class="g-pulsanti">' +
        '<button class="g-btn g-btn-chiaro" type="button" data-motivo="occupato">Già occupato</button>' +
        '<button class="g-btn g-btn-chiaro" type="button" data-motivo="chiuso">Chiuso quel giorno</button>' +
        '<button class="g-btn g-btn-chiaro" type="button" data-motivo="altro">Altro motivo</button>' + TORNA + '</div>');
      dentro.addEventListener('click', function (ev) {
        var m = ev.target.closest('[data-motivo]');
        if (!m) return;
        chiudiFoglio();
        /* si riusa la risposta dell'app: parte dopo 6 secondi, con "Annulla" */
        b.setAttribute('data-rispondi', 'non_disponibile'); b.setAttribute('data-id', id); b.setAttribute('data-motivo', m.getAttribute('data-motivo'));
        A.rispondi(b);
      });
    }

    /* ---------- proponi un altro orario ---------- */
    function proponi(p) {
      var domani = new Date(); domani.setDate(domani.getDate() + 1);
      var conFascia = p.pacchetto === 'giornata' || /mattina|pomeriggio/i.test(p.quando || '');
      var dentro = apriFoglio('Proponi un altro momento', '<p class="g-testo">' + e(p.soloNome || p.nome) + ' riceve un’email con il giorno che scegli e un pulsante per accettare con un tocco.</p>' +
        '<form class="g-modulo" data-proponi novalidate>' +
        '<label class="g-campo"><span>Che giorno proponi?</span><input type="date" name="data" min="' + A.iso(new Date()) + '" value="' + A.iso(domani) + '" required><small>Tocca per scegliere il giorno dal calendario.</small></label>' +
        (conFascia ? '<label class="g-campo"><span>In che momento?</span><select name="fascia"><option value="giornata">Tutto il giorno</option><option value="mattina">La mattina</option><option value="pomeriggio">Il pomeriggio</option></select></label>' : '') +
        '<p class="g-errore" data-errore role="alert" hidden></p>' +
        '<div class="g-pulsanti"><button class="g-btn g-btn-primario" type="submit">Manda la proposta</button>' + TORNA + '</div></form>');
      $('form', dentro).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target, err = $('[data-errore]', f), b = $('button[type=submit]', f);
        err.hidden = true; b.disabled = true; b.textContent = 'Un attimo…';
        chiama('proponi', { id: p.id, data: f.data.value, fascia: f.fascia ? f.fascia.value : 'giornata' }).then(function (r) {
          chiudiFoglio();
          A.mostraFatto(r.email ? 'Proposta inviata: ' + r.proposta + '.' : 'Proposta salvata, ma l’email non è partita: chiamala.', 'Fatto');
          A.ridisegna();
        }, function (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; b.textContent = 'Manda la proposta'; });
      });
    }

    /* i pezzi nuovi nella scheda di una prenotazione: proposta e cronologia */
    A.dopoPrenotazione = function (p) {
      var html = '';
      if (p.stato === 'in_attesa') {
        var zona = $('[data-risposte]', vista);
        if (zona) zona.insertAdjacentHTML('afterend', '<div class="g-pulsanti"><button class="g-btn g-btn-chiaro" type="button" data-proponi>' + A.ico('orologio') + 'Proponi un altro momento</button></div>');
      }
      if (p.storia && p.storia.length) {
        html += '<h2 class="g-sezione">Cosa è successo</h2><ol class="g-storia">' + p.storia.map(function (s) {
          return '<li><strong>' + e(s.cosa) + '</strong><small>' + e(quandoFa(s.quando)) + (s.chi ? ' · ' + e(s.chi) : '') + '</small></li>';
        }).join('') + '</ol>';
      }
      if (html) vista.insertAdjacentHTML('beforeend', html);
      var b = $('[data-proponi]', vista);
      if (b) b.addEventListener('click', function () { proponi(p); });
    };

    /* =============================================================
       PRENOTAZIONI: Elenco | Calendario
       ============================================================= */
    function dueViste(attiva) {
      return '<div class="g-cambio" role="group" aria-label="Come vuoi vederle">' +
        '<a class="g-btn" href="#prenotazioni"' + (attiva === 'elenco' ? ' aria-current="true"' : '') + '>Elenco</a>' +
        '<a class="g-btn" href="#calendario"' + (attiva === 'calendario' ? ' aria-current="true"' : '') + '>Calendario</a></div>';
    }
    function conViste(nome, attiva) {
      var prima = S[nome].disegna;
      S[nome].disegna = function (p) { return prima(p).then(function () { vista.insertAdjacentHTML('afterbegin', dueViste(attiva)); }); };
    }

    /* =============================================================
       RICHIESTE (sito Bagnarino s.r.l.) e VERIFICHE
       ============================================================= */
    var FILTRI = [['da-richiamare', 'Da richiamare'], ['tutte', 'Tutte'], ['chiuse', 'Chiuse']];
    S.richieste = { titolo: 'Richieste', voce: 'richieste', disegna: function (filtro) {
      filtro = filtro === 'tutte' || filtro === 'chiuse' ? filtro : 'da-richiamare';
      return Promise.all([leggi('richieste', { filtro: filtro }), leggi('verifiche')]).then(function (v) {
        var d = v[0], ver = v[1].verifiche.filter(function (x) { return !x.richiamato; });
        var html = '<div class="g-cambio g-cambio-3" role="group" aria-label="Quali richieste vedere">' + FILTRI.map(function (f) {
          return '<a class="g-btn" href="#richieste/' + f[0] + '"' + (f[0] === filtro ? ' aria-current="true"' : '') + '>' + f[1] + '</a>';
        }).join('') + '</div>';
        if (d.richieste.length) html += '<ul class="g-lista">' + d.richieste.map(schedaSrl).join('') + '</ul>';
        else html += '<p class="g-vuoto g-vuoto-ok">' + (filtro === 'da-richiamare' ? 'Nessuno da richiamare. Le richieste arrivano qui quando qualcuno lascia il numero sul sito Bagnarino s.r.l.' : filtro === 'chiuse' ? 'Ancora nessuna richiesta chiusa.' : 'Ancora nessuna richiesta.') + '</p>';
        html += '<h2 class="g-sezione">Verifiche dei registratori</h2>';
        html += ver.length ? '<ul class="g-lista">' + A.voce('verifiche', ver.length === 1 ? 'Un cliente da avvisare' : ver.length + ' clienti da avvisare', 'Chi ha chiesto il promemoria prima della scadenza') + '</ul>'
          : '<p class="g-vuoto">Nessun promemoria. Arrivano qui quando un cliente lo chiede dal sito.</p>';
        vista.innerHTML = html;
      });
    } };

    var PASSI_RICHIESTA = [['nuova', 'Da richiamare'], ['richiamato', 'Richiamato'], ['chiusa', 'Chiusa']];
    S.richiesta = { titolo: 'Richiesta', voce: 'richieste', interna: 'richieste', disegna: function (id) {
      return leggi('richiesta-srl', { id: id }).then(function (r) {
        var html = '<h2 class="g-titolo">' + e(r.chi) + '</h2>' +
          '<dl class="g-dati">' +
          '<div><dt>Cosa chiede</dt><dd>' + e(r.informazioni ? 'Informazioni su ' + r.modello : r.tipo) + '</dd></div>' +
          '<div><dt>Telefono</dt><dd>' + e(r.telefono) + '</dd></div>' +
          (r.orario ? '<div><dt>Quando richiamare</dt><dd>' + e(r.orario) + '</dd></div>' : '') +
          (r.messaggio ? '<div><dt>Cosa ha scritto</dt><dd>' + e(r.messaggio) + '</dd></div>' : '') +
          '<div><dt>Arrivata</dt><dd>' + e(quandoFa(r.ricevuta)) + '</dd></div></dl>' +
          '<div class="g-due" style="margin-top:16px">' +
          (r.telefonoLink ? '<a class="g-btn g-btn-verde" href="tel:' + e(r.telefonoLink) + '" data-chiamata="' + r.id + '" data-chi="' + e(r.nome) + '">' + A.ico('telefono') + 'Chiama</a>' : '') +
          (r.whatsapp ? '<a class="g-btn g-btn-chiaro" href="https://wa.me/' + e(r.whatsapp) + '" target="_blank" rel="noopener">' + A.ico('messaggio') + 'WhatsApp</a>' : '') + '</div>' +
          '<h2 class="g-sezione">A che punto sei</h2><div class="g-cambio g-cambio-3" role="group" aria-label="A che punto sei">' + PASSI_RICHIESTA.map(function (p) {
            return '<button class="g-btn" type="button" data-stato-richiesta="' + p[0] + '"' + (r.stato === p[0] ? ' aria-current="true"' : '') + '>' + p[1] + '</button>';
          }).join('') + '</div>' +
          '<h2 class="g-sezione">Le tue note</h2><label class="g-campo"><span class="g-solo-lettori">Note</span><textarea data-nota maxlength="2000" placeholder="Per esempio: richiamare giovedì dopo le 15">' + e(r.note) + '</textarea>' +
          '<small>Le vedi solo tu. Si salvano da sole.</small></label>';
        vista.innerHTML = html;
        var t = null, area = $('[data-nota]', vista);
        function salvaNota() { clearTimeout(t); t = null; chiama('richiesta-nota', { id: r.id, nota: area.value }).then(function () { salvato(); }, function (x) { A.mostraErrore(x.message); }); }
        area.addEventListener('input', function () { clearTimeout(t); t = setTimeout(salvaNota, 900); });
        area.addEventListener('blur', function () { if (t) salvaNota(); });
      });
    } };

    S.verifiche = { titolo: 'Verifiche', voce: 'richieste', interna: 'richieste', disegna: function () {
      return leggi('verifiche').then(function (d) {
        vista.innerHTML = '<p class="g-testo">I clienti che vogliono essere avvisati prima che scada la verifica del registratore. In alto chi scade prima.</p>' +
          (d.verifiche.length ? '<ul class="g-lista" style="margin-top:16px">' + d.verifiche.map(schedaVerifica).join('') + '</ul>'
            : '<p class="g-vuoto">Nessun promemoria per ora. Quando un cliente lo chiede dal sito, lo trovi qui e ti avviso 30 giorni prima della scadenza.</p>');
      });
    } };

    /* =============================================================
       ALTRO
       ============================================================= */
    S.profilo = { titolo: 'Altro', voce: 'altro', disegna: function () {
      return leggi('altro').then(function (d) {
        var grande = document.documentElement.classList.contains('g-grande');
        var html = '<h2 class="g-sezione">Il coworking</h2><ul class="g-lista">' +
          A.voce('come-va', 'Come va', 'Prenotazioni e incassi del mese') +
          A.voce('clienti', 'Clienti', 'Chi viene e quante volte') +
          A.voce('incassi', 'Incassi', 'Chi ha pagato e chi deve ancora pagare') + '</ul>' +
          '<h2 class="g-sezione">Le tue scelte</h2><ul class="g-lista">' +
          A.voce('dati', 'Dati dell’attività', 'Telefono, email, indirizzo, orari: valgono per i due siti') +
          A.voce('messaggi-auto', 'Messaggi automatici', 'Le email che partono da sole ai clienti') +
          A.voce('notifiche', 'Notifiche', 'Quando e come ti avviso') +
          A.voce('account', 'Il mio account', 'Come entri nell’app e da quali telefoni') + '</ul>' +
          '<h2 class="g-sezione">Aiuto</h2>' +
          leva('testo-grande', 'Testo più grande', grande, 'Acceso: scritte più grandi in tutta l’app', 'Spento') +
          '<ul class="g-lista" style="margin-top:12px">' +
          A.voce('cestino', 'Cestino', d.cestino ? (d.cestino === 1 ? 'Una cosa eliminata' : d.cestino + ' cose eliminate') + ', si recuperano per 30 giorni' : 'Vuoto') +
          A.voce('guida', 'Come si usa', 'Prova l’app per finta, in due minuti') + '</ul>' +
          '<div class="g-pulsanti"><a class="g-btn g-btn-verde" target="_blank" rel="noopener" href="https://wa.me/' + e(d.assistenza || '') + '?text=' + encodeURIComponent('Ciao, sono ' + (d.nome || 'Marcella') + ' di Bagnarino. Mi serve una mano con l’app: ') + '">' + A.ico('messaggio') + 'Scrivi ad Apex Media</a></div>' +
          '<p class="g-nota">Si apre WhatsApp con il messaggio già iniziato.</p>';
        if (d.ruolo === 'apex') html += '<h2 class="g-sezione">Solo Apex Media</h2><ul class="g-lista">' + A.voce('registro', 'Registro delle attività', 'Chi ha cambiato cosa') + A.voce('copie', 'Copie di sicurezza', 'Una ogni notte, le ultime 30') + '</ul>';
        vista.innerHTML = html;
      });
    } };

    /* ---------- Dati dell'attività: una volta sola, per i due siti ---------- */
    var TASTIERA = { telefono: 'tel', whatsapp: 'tel', telefonoFisso: 'tel', email: 'email', emailNotifiche: 'email', cap: 'numeric' };
    S.dati = { titolo: 'Dati dell’attività', voce: 'altro', interna: 'profilo', disegna: function () {
      return leggi('comune').then(function (d) {
        var html = '<p class="g-testo">Li scrivi una volta sola: cambiano su tutti e due i siti appena tocchi “Salva”.</p><form class="g-modulo" data-comune novalidate>';
        Object.keys(d.campi).forEach(function (k) {
          var c = d.campi[k], v = d.dati[k] == null ? '' : d.dati[k];
          html += '<label class="g-campo"><span>' + e(c.etichetta) + '</span>' +
            (c.lungo ? '<textarea name="' + k + '" maxlength="' + (c.max || 300) + '">' + e(v) + '</textarea>'
              : '<input name="' + k + '" value="' + e(v) + '" maxlength="' + (c.max || 120) + '"' + (TASTIERA[k] ? ' inputmode="' + TASTIERA[k] + '"' : '') + (TASTIERA[k] === 'email' ? ' autocapitalize="none" spellcheck="false"' : '') + '>') +
            (c.aiuto ? '<small>' + e(c.aiuto) + '</small>' : '') + '</label>';
        });
        html += '<p class="g-errore" data-errore role="alert" hidden></p><button class="g-btn g-btn-primario" type="submit">Salva</button></form>';
        vista.innerHTML = html;
        $('form', vista).addEventListener('submit', function (ev) {
          ev.preventDefault();
          var f = ev.target, dati = {}, err = $('[data-errore]', f), b = $('button[type=submit]', f);
          Object.keys(d.campi).forEach(function (k) { if (f[k]) dati[k] = f[k].value; });
          err.hidden = true; b.disabled = true; b.textContent = 'Un attimo…';
          chiama('comune-salva', dati).then(function () { A.mostraFatto('I due siti sono aggiornati.', 'Salvato'); A.vai('profilo'); },
            function (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; b.textContent = 'Salva'; err.scrollIntoView({ block: 'center' }); });
        });
      });
    } };

    /* ---------- Messaggi automatici ---------- */
    S['messaggi-auto'] = { titolo: 'Messaggi automatici', voce: 'altro', interna: 'profilo', disegna: function () {
      return leggi('messaggi').then(function (d) {
        var html = '<p class="g-testo">Sono le email che partono da sole. Puoi cambiare la prima frase; il resto (data, indirizzo, pulsanti) lo aggiungo io.</p>' +
          '<p class="g-nota">Dove scrivi <b>{nome}</b> metto il nome del cliente, dove scrivi <b>{quando}</b> il giorno prenotato.</p>';
        d.messaggi.forEach(function (m) {
          html += '<section class="g-blocco-campo" data-messaggio="' + m.id + '"><label class="g-campo"><span>' + e(m.nome) + '</span>' +
            '<textarea maxlength="' + m.max + '" data-testo>' + e(m.testo) + '</textarea><small>' + e(m.quando) + '. <span data-conta></span></small></label>' +
            '<div class="g-due"><button class="g-btn g-btn-chiaro" type="button" data-vedi>' + A.ico('occhio') + 'Guarda l’email</button>' +
            '<button class="g-btn g-btn-chiaro" type="button" data-prova>Manda una prova a me</button></div>' +
            (m.cambiato ? '<p class="g-nota"><button class="g-link g-come-link" type="button" data-originale>Rimetti la frase di prima</button></p>' : '') + '</section>';
        });
        vista.innerHTML = html;
        $$('[data-messaggio]', vista).forEach(function (sez) {
          var id = sez.getAttribute('data-messaggio'), area = $('[data-testo]', sez), conta = $('[data-conta]', sez), t = null, m = d.messaggi.filter(function (x) { return x.id === id; })[0];
          function scrivi() { conta.textContent = area.value.length + ' lettere su ' + m.max; }
          function corpo() { var o = { quale: id, messaggi: {} }; o.messaggi[id] = area.value; return o; }
          function salva() { clearTimeout(t); t = null; return chiama('messaggi-salva', corpo()).then(function () { salvato(); }, function (x) { A.mostraErrore(x.message); }); }
          scrivi();
          area.addEventListener('input', function () { scrivi(); clearTimeout(t); t = setTimeout(salva, 900); });
          area.addEventListener('blur', function () { if (t) salva(); });
          $('[data-vedi]', sez).addEventListener('click', function () {
            chiama('messaggio-anteprima', corpo()).then(function (r) {
              var dentro = apriFoglio('Così arriva al cliente', '<p class="g-nota" style="margin-top:0">Oggetto: <b>' + e(r.oggetto) + '</b></p><iframe class="g-email" title="Anteprima dell’email" sandbox=""></iframe><div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-foglio-chiudi>Chiudi</button></div>');
              $('iframe', dentro).srcdoc = r.html;
            }, function (x) { A.mostraErrore(x.message); });
          });
          $('[data-prova]', sez).addEventListener('click', function () {
            var b = this; b.disabled = true;
            chiama('messaggio-prova', corpo()).then(function (r) { b.disabled = false; A.mostraFatto(r.inviata ? 'Guarda la posta: ' + r.a : 'L’email non è partita. Scrivi ad Apex Media.', r.inviata ? 'Prova inviata' : 'Non riuscita'); },
              function (x) { b.disabled = false; A.mostraErrore(x.message); });
          });
          var o = $('[data-originale]', sez);
          if (o) o.addEventListener('click', function () { area.value = m.base; salva().then(function () { A.ridisegna(); }); });
        });
      });
    } };

    /* ---------- Notifiche ---------- */
    S.notifiche = { titolo: 'Notifiche', voce: 'altro', interna: 'profilo', disegna: function () {
      return Promise.all([leggi('altro'), A.statoNotifiche()]).then(function (v) {
        var d = v[0], n = d.notifiche;
        vista.innerHTML = '<h2 class="g-sezione">Sul telefono</h2>' + A.riquadroNotifiche(v[1]) +
          '<h2 class="g-sezione">Di cosa ti avviso sul telefono</h2>' +
          leva('prenotazioni', 'Prenotazioni del coworking', n.prenotazioni, 'Ti avviso a ogni nuova prenotazione', 'Spento: guarda tu l’app') +
          leva('richieste', 'Richieste dal sito Bagnarino s.r.l.', n.richieste, 'Ti avviso quando qualcuno chiede di essere richiamato', 'Spento: guarda tu l’app') +
          leva('verifiche', 'Verifiche in scadenza', n.verifiche, 'Ti avviso 30 giorni prima', 'Spento: guarda tu l’app') +
          '<h2 class="g-sezione">Per email</h2><p class="g-stato">L’email arriva sempre a <b>' + e(d.emailAvvisi || 'nessun indirizzo') + '</b>, anche se spegni gli avvisi sul telefono: così non perdi nessun cliente.</p>' +
          '<p class="g-nota">Per cambiare indirizzo vai in <a class="g-link" href="#dati">Dati dell’attività</a>.</p>';
        A.ascoltaNotifiche();
        vista.setAttribute('data-leve', 'notifiche');
      });
    } };

    /* ---------- Il mio account: passkey, password, dispositivi ---------- */
    function b64u(buf) { var s = '', b = new Uint8Array(buf), i; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function daB64u(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), b = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; }
    function aggiungiPasskey() {
      return chiama('passkey-opzioni').then(function (r) {
        var o = r.opzioni;
        o.challenge = daB64u(o.challenge); o.user.id = daB64u(o.user.id);
        (o.excludeCredentials || []).forEach(function (c) { c.id = daB64u(c.id); });
        return navigator.credentials.create({ publicKey: o }).then(function (c) {
          var nome = /iphone/i.test(navigator.userAgent) ? 'iPhone' : /ipad/i.test(navigator.userAgent) ? 'iPad' : /android/i.test(navigator.userAgent) ? 'Telefono Android' : 'Computer';
          return chiama('passkey-registra', { sfida: r.sfida, nome: nome, risposta: {
            id: c.id, rawId: b64u(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults ? c.getClientExtensionResults() : {},
            response: { clientDataJSON: b64u(c.response.clientDataJSON), attestationObject: b64u(c.response.attestationObject), transports: c.response.getTransports ? c.response.getTransports() : [] }
          } });
        });
      });
    }
    S.account = { titolo: 'Il mio account', voce: 'altro', interna: 'profilo', disegna: function () {
      return leggi('altro').then(function (d) {
        var puo = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create);
        var html = '<dl class="g-dati" style="margin-top:0"><div><dt>Entri come</dt><dd>' + e(d.nome) + ' · ' + e(d.email) + '</dd></div></dl>' +
          '<h2 class="g-sezione">Entrare con il viso o l’impronta</h2>';
        html += d.passkey.length ? '<ul class="g-lista">' + d.passkey.map(function (p) {
          return '<li class="g-scheda"><p class="g-nome">' + e(p.nome) + '</p><p class="g-quando">Collegato ' + e(quandoFa(p.creata)) + (p.ultimoUso ? ' · usato ' + e(quandoFa(p.ultimoUso)) : '') + '</p>' +
            '<div class="g-pulsanti"><button class="g-btn g-btn-rosso" type="button" data-togli-passkey="' + e(p.id) + '" data-chi="' + e(p.nome) + '">Scollega questo dispositivo</button></div></li>';
        }).join('') + '</ul>' : '<p class="g-testo">Nessun dispositivo collegato. Se colleghi questo, la prossima volta entri con il viso, l’impronta o il codice di sblocco: niente password.</p>';
        html += puo ? '<div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-aggiungi-passkey>Collega questo dispositivo</button></div>'
          : '<p class="g-nota">Questo dispositivo non lo permette: entra con il link via email.</p>';
        html += '<h2 class="g-sezione">Password</h2><a class="g-btn g-btn-chiaro" href="/gestione/password">Cambia la password</a>' +
          '<h2 class="g-sezione">Uscire</h2><div class="g-pulsanti" style="margin-top:0"><button class="g-btn g-btn-chiaro" type="button" data-esci-qui>Esci da questo dispositivo</button>' +
          '<button class="g-btn g-btn-rosso" type="button" data-esci-ovunque>Esci da tutti i dispositivi</button></div>' +
          '<p class="g-nota">Usa “Esci da tutti i dispositivi” se hai perso il telefono.</p>';
        vista.innerHTML = html;
      });
    } };

    /* ---------- Cestino ---------- */
    var NOMI_TIPO = { voce: 'Voce di un elenco', foto: 'Foto' };
    S.cestino = { titolo: 'Cestino', voce: 'altro', interna: 'profilo', disegna: function () {
      return leggi('cestino').then(function (d) {
        vista.innerHTML = '<p class="g-testo">Quello che elimini resta qui ' + d.giorniCestino + ' giorni. Poi sparisce da solo.</p>' +
          (d.voci.length ? '<ul class="g-lista" style="margin-top:16px">' + d.voci.map(function (v) {
            return '<li class="g-scheda"><p class="g-da">' + e(v.nomeSito) + ' · ' + e(NOMI_TIPO[v.tipo] || 'Elemento') + '</p><p class="g-nome">' + e(v.etichetta) + '</p>' +
              '<p class="g-quando">Eliminato ' + e(quandoFa(v.eliminato)) + ' · resta ancora ' + (v.giorni === 1 ? 'un giorno' : v.giorni + ' giorni') + '</p>' +
              '<div class="g-pulsanti"><button class="g-btn g-btn-chiaro" type="button" data-recupera="' + v.id + '">Recupera</button></div></li>';
          }).join('') + '</ul>' : '<p class="g-vuoto g-vuoto-ok">Il cestino è vuoto.</p>');
      });
    } };

    /* ---------- Come si usa: sei schermate ---------- */
    var GUIDA = [
      ['Benvenuta', 'Questa è la tua app. Da qui gestisci il coworking e i due siti, dal telefono. Non puoi rompere niente: ogni cosa si può annullare.', 'oggi'],
      ['Oggi', 'Appena apri l’app vedi cosa ti aspetta: le prenotazioni da accettare e le persone da richiamare. Rispondi con un tocco.', 'oggi'],
      ['Prenotazioni', 'Tutte le prenotazioni del coworking, in elenco o sul calendario. Puoi accettare, rifiutare o proporre un altro momento.', 'calendario'],
      ['Richieste', 'Chi lascia il numero sul sito Bagnarino s.r.l. arriva qui. Tocca “Chiama” e poi dimmi com’è andata.', 'richieste'],
      ['Siti', 'Cambi prezzi, testi e foto dei due siti. Scrivi con calma: il sito cambia solo quando tocchi “Pubblica”.', 'sito'],
      ['Se hai un dubbio', 'In alto a destra c’è sempre il “?”: ti spiega la schermata dove sei. E in “Altro” puoi scrivere ad Apex Media.', 'aiuto']
    ];
    S.guida = { titolo: 'Come si usa', voce: 'altro', interna: 'profilo', disegna: function (n) {
      var i = Math.max(0, Math.min(GUIDA.length - 1, parseInt(n, 10) || 0)), g = GUIDA[i], ultima = i === GUIDA.length - 1;
      var icona = $('.g-barra a[data-voce="' + (g[2] === 'calendario' ? 'prenotazioni' : g[2] === 'sito' ? 'siti' : g[2]) + '"] svg') || $('[data-aiuto] svg');
      vista.innerHTML = '<div class="g-guida"><div class="g-guida-ico" aria-hidden="true">' + (icona ? icona.outerHTML : '') + '</div>' +
        '<p class="g-guida-passo">' + (i + 1) + ' di ' + GUIDA.length + '</p><h2 class="g-titolo">' + e(g[0]) + '</h2><p class="g-testo">' + e(g[1]) + '</p></div>' +
        '<div class="g-pulsanti">' + (ultima ? '<a class="g-btn g-btn-primario" href="#oggi" data-guida-fine>Ho capito, comincio</a>' : '<a class="g-btn g-btn-primario" href="#guida/' + (i + 1) + '">Avanti</a>') +
        (i > 0 ? '<a class="g-btn g-btn-grigio" href="#guida/' + (i - 1) + '">Indietro</a>' : '<a class="g-btn g-btn-grigio" href="#oggi" data-guida-fine>Salta la spiegazione</a>') + '</div>';
      return Promise.resolve();
    } };

    /* ---------- solo Apex: registro e copie ---------- */
    S.registro = { titolo: 'Registro', voce: 'altro', interna: 'profilo', disegna: function () {
      return leggi('registro').then(function (d) {
        var righe = d.registro || d.righe || [];
        vista.innerHTML = righe.length ? '<ol class="g-storia">' + righe.map(function (r) {
          return '<li><strong>' + e(r.azione) + (r.dettagli ? ' · ' + e(r.dettagli) : '') + '</strong><small>' + e(quandoFa(r.quando || r.creato_il)) + ' · ' + e(r.autore || r.chi || '') + '</small></li>';
        }).join('') + '</ol>' : '<p class="g-vuoto">Ancora niente.</p>';
      });
    } };
    S.copie = { titolo: 'Copie di sicurezza', voce: 'altro', interna: 'profilo', disegna: function () {
      return leggi('altro').then(function (d) {
        var b = d.backup || {}, lista = b.copie || b.backup || (Array.isArray(b) ? b : []);
        vista.innerHTML = '<p class="g-testo">Una copia completa ogni notte, cifrata. Restano le ultime 30.</p>' +
          '<div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-copia-ora>Fai una copia adesso</button></div>' +
          (lista.length ? '<ol class="g-storia">' + lista.map(function (c) {
            return '<li><strong>' + e(quandoFa(c.quando || c.creato_il)) + ' · ' + e(c.motivo || '') + '</strong><small>' + e(c.dove || '') + (c.kb ? ' · ' + c.kb + ' KB' : '') + '</small></li>';
          }).join('') + '</ol>' : '<p class="g-vuoto">Ancora nessuna copia.</p>');
      });
    } };

    /* ---------- i tocchi delle schermate nuove ---------- */
    vista.addEventListener('click', function (ev) {
      var b;
      if ((b = ev.target.closest('[data-rifiuta]')) && !b.hasAttribute('data-rispondi')) { rifiuta(b); return; }
      if ((b = ev.target.closest('[data-chiamata]'))) {
        chiamata = { id: +b.getAttribute('data-chiamata'), chi: b.getAttribute('data-chi'), uscita: false };
        chiamata.timer = setTimeout(function () { if (chiamata && !document.hidden) chiediEsitoChiamata(); }, 7000);
        return;
      }
      if ((b = ev.target.closest('[data-stato-richiesta]'))) {
        var stato = b.getAttribute('data-stato-richiesta');
        $$('[data-stato-richiesta]', vista).forEach(function (x) { if (x === b) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
        vibra();
        chiama('richiesta-stato', { id: +A.rotta().parametro, stato: stato }).then(function () { salvato(); pallini(); }, function (x) { A.mostraErrore(x.message); A.ridisegna(); });
        return;
      }
      if ((b = ev.target.closest('[data-verifica]'))) {
        b.disabled = true;
        chiama('verifica-richiamata', { id: +b.getAttribute('data-verifica'), fatto: b.getAttribute('data-fatto') === 'si' }).then(function () { A.mostraFatto(); A.ridisegna(); }, function (x) { A.mostraErrore(x.message); });
        return;
      }
      if ((b = ev.target.closest('[data-nuova-leva]'))) {
        var nome = b.getAttribute('data-nuova-leva'), acceso;
        if (nome === 'testo-grande') {
          acceso = giraLeva(b);
          document.documentElement.classList[acceso ? 'add' : 'remove']('g-grande');
          try { localStorage.setItem('bgn-testo-grande', acceso ? '1' : '0'); } catch (x) { /* niente */ }
          chiama('preferenze', { testoGrande: acceso });
          return;
        }
        if (vista.getAttribute('data-leve') === 'notifiche' && (nome === 'prenotazioni' || nome === 'richieste' || nome === 'verifiche')) {
          giraLeva(b);
          var scelte = {};
          $$('[data-nuova-leva]', vista).forEach(function (x) { scelte[x.getAttribute('data-nuova-leva')] = x.getAttribute('aria-checked') === 'true'; });
          chiama('notifiche-scelte', scelte).then(function () { salvato(); }, function (x) { A.mostraErrore(x.message); });
          return;
        }
        return;
      }
      if ((b = ev.target.closest('[data-recupera]'))) {
        b.disabled = true;
        chiama('cestino-recupera', { id: +b.getAttribute('data-recupera') }).then(function () { A.mostraFatto('È tornato al suo posto.', 'Recuperato'); A.ridisegna(); }, function (x) { b.disabled = false; A.mostraErrore(x.message); });
        return;
      }
      if ((b = ev.target.closest('[data-aggiungi-passkey]'))) {
        b.disabled = true;
        aggiungiPasskey().then(function () { A.mostraFatto('La prossima volta entri con il viso o l’impronta.', 'Collegato'); A.ridisegna(); },
          function (x) { b.disabled = false; A.mostraErrore(x && x.dati ? x.message : 'Non l’ho collegato. Riprova e conferma con il viso, l’impronta o il codice.'); });
        return;
      }
      if ((b = ev.target.closest('[data-togli-passkey]'))) {
        var idP = b.getAttribute('data-togli-passkey');
        A.chiedi('Scollego ' + b.getAttribute('data-chi') + '?', 'Da quel dispositivo non si potrà più entrare con il viso o l’impronta.', 'Sì, scollega il dispositivo', 'g-btn-rosso').then(function (si) {
          if (si) chiama('passkey-togli', { id: idP }).then(function () { A.mostraFatto(); A.ridisegna(); }, function (x) { A.mostraErrore(x.message); });
        });
        return;
      }
      if ((b = ev.target.closest('[data-esci-qui]'))) {
        A.chiedi('Vuoi uscire?', 'Per rientrare userai il viso, l’impronta o il link via email.', 'Sì, esci da questo dispositivo', 'g-btn-rosso').then(function (si) {
          if (si) chiama('esci').then(function () { location.href = '/gestione/accedi'; });
        });
        return;
      }
      if ((b = ev.target.closest('[data-esci-ovunque]'))) {
        A.chiedi('Esco da tutti i dispositivi?', 'Telefoni e computer dovranno entrare di nuovo, questo compreso.', 'Sì, esci da tutti i dispositivi', 'g-btn-rosso').then(function (si) {
          if (si) chiama('esci-ovunque').then(function () { location.href = '/gestione/accedi'; });
        });
        return;
      }
      if ((b = ev.target.closest('[data-copia-ora]'))) {
        b.disabled = true;
        chiama('backup-ora').then(function () { A.mostraFatto('Copia fatta.'); A.ridisegna(); }, function (x) { b.disabled = false; A.mostraErrore(x.message); });
        return;
      }
      if (ev.target.closest('[data-guida-fine]')) { chiama('preferenze', { guidaVista: true }); try { localStorage.setItem('bgn-guida', '1'); } catch (x) { /* niente */ } }
    });

    /* ---------- avvio ---------- */
    sistemaSchede();
    conViste('prenotazioni', 'elenco');
    conViste('calendario', 'calendario');
    S.prenotazioni.voce = 'prenotazioni';
    /* la prima volta: la spiegazione in sei schermate (parte quando "Oggi" ha finito di disegnarsi) */
    var primoDisegno = true;
    function primaVolta() {
      try {
        if (localStorage.getItem('bgn-guida') || /[?&](richiesta|srl|verifiche)=/.test(location.search)) return;
        leggi('altro').then(function (d) {
          var pr = d.preferenze || {};
          if (pr.testoGrande && !document.documentElement.classList.contains('g-grande')) { document.documentElement.classList.add('g-grande'); localStorage.setItem('bgn-testo-grande', '1'); }
          if (pr.guidaVista) { localStorage.setItem('bgn-guida', '1'); return; }
          if (A.rotta().nome === 'oggi') A.vai('guida');
        }, function () { /* niente */ });
      } catch (x) { /* niente */ }
    }
    var dopoBase = A.dopo;
    A.dopo = function (r, s) { dopoBase(r, s); if (primoDisegno) { primoDisegno = false; primaVolta(); } };
  });
})();
