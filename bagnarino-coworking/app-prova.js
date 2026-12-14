/* =============================================================
   BAGNARINO — app di gestione, "Prova l'app"
   La spiegazione animata che parte alla prima apertura (e da
   Altro → Come si usa). Otto schermate a tutto schermo: la
   titolare prova ad accettare una prenotazione, a richiamare un
   cliente, a cambiare una scritta e un prezzo del sito.
   È TUTTO PER FINTA: qui dentro non parte nessuna chiamata al
   server, tranne il "l'ho vista" alla fine.
   Come gli altri file gira su telefoni Android non recenti:
   niente frecce, niente const/let, niente modelli di stringa.
   ============================================================= */
(function () {
  'use strict';
  (window.BGN_ESTENSIONI = window.BGN_ESTENSIONI || []).push(function (A) {
    var e = A.e, S = A.SCHERMATE, vista = A.vista;
    var velo = null, passo = 0, attese = [], fatto = false;

    function fra(ms, f) { attese.push(setTimeout(f, ms)); }
    function fermaAttese() { attese.forEach(function (t) { clearTimeout(t); }); attese = []; }
    function q(sel) { return velo ? velo.querySelector(sel) : null; }
    function vibra() { if (A.vibra) A.vibra(); }
    function nome() { return (A.NOME || '').split(' ')[0] || ''; }

    /* le lettere che cadono una alla volta (le parole restano intere a fine riga) */
    function lettere(testo, parteDa) {
      var n = 0, base = parteDa || 0;
      return '<span class="g-pv-cade" aria-hidden="true">' + String(testo).split(' ').map(function (parola) {
        return '<span class="g-pv-parola">' + parola.split('').map(function (c) {
          return '<span class="g-pv-l" style="animation-delay:' + (base + (n++) * 45) + 'ms">' + e(c) + '</span>';
        }).join('') + '</span>';
      }).join(' ') + '</span><span class="g-solo-lettori">' + e(testo) + '</span>';
    }
    function icoScheda(voce) {
      var s = document.querySelector('.g-barra a[data-voce="' + voce + '"] svg');
      return s ? s.outerHTML : '';
    }
    function finta() { return '<p class="g-pv-finta"><span>Prova</span> È tutto per finta: tocca senza paura.</p>'; }
    function esito(html) {
      var b = q('[data-pv-esito]');
      if (!b) return;
      b.innerHTML = html; b.hidden = false;
      fra(60, function () { try { b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) { b.scrollIntoView(false); } });
    }
    /* la prova di questa schermata è riuscita: il pulsante in basso diventa "Avanti" */
    function riuscita() {
      fatto = true; vibra();
      var av = q('[data-pv-avanti]');
      if (av) { av.textContent = passo === PASSI.length - 2 ? 'Ho finito le prove' : 'Avanti'; av.className = 'g-btn g-btn-primario g-pv-pronto'; }
    }

    /* ---------- le otto schermate ---------- */
    var SCHEDE = [
      ['oggi', 'Oggi', 'Quello che devi fare adesso: le prenotazioni da accettare e le persone da richiamare.'],
      ['prenotazioni', 'Prenotazioni', 'Tutte le prenotazioni del coworking, in elenco o sul calendario.'],
      ['richieste', 'Richieste', 'Chi ha lasciato il numero sul sito Bagnarino s.r.l. e aspetta una tua telefonata.'],
      ['siti', 'Siti', 'Qui cambi prezzi, scritte e foto dei tuoi due siti.'],
      ['altro', 'Altro', 'I tuoi dati, i clienti, gli incassi e l’aiuto.']
    ];

    var PASSI = [
      /* 0 — benvenuta */
      { scuro: true, avanti: 'Cominciamo', disegna: function (c) {
        c.innerHTML = '<div class="g-pv-centro"><img class="g-pv-marchio" src="/img/logo-mark-chiaro.svg" alt="" width="84" height="89">' +
          '<h2 class="g-pv-grande">' + lettere('Ciao' + (nome() ? ' ' + nome() : ''), 500) + '</h2>' +
          '<p class="g-pv-sale" style="animation-delay:1100ms">Questa è la tua app. In due minuti ti faccio vedere come funziona.</p>' +
          '<p class="g-pv-sale g-pv-patto" style="animation-delay:1500ms"><b>È tutto per finta.</b> Tocca dove vuoi: non parte nessuna email e il sito non cambia.</p></div>';
      } },

      /* 1 — le cinque schede */
      { avanti: 'Avanti', disegna: function (c) {
        c.innerHTML = '<h2 class="g-pv-titolo">' + lettere('Cinque tasti, sempre in basso') + '</h2>' +
          '<p class="g-pv-sale" style="animation-delay:900ms">Sono le cinque stanze dell’app. <b>Tocca un tasto</b> per sapere a cosa serve.</p>' +
          '<div class="g-pv-spiega" data-pv-spiega aria-live="polite"></div>' +
          '<div class="g-pv-schede" role="group" aria-label="Le cinque schede">' + SCHEDE.map(function (s, i) {
            return '<button type="button" class="g-pv-scheda" data-pv-scheda="' + i + '" style="animation-delay:' + (1000 + i * 130) + 'ms">' + icoScheda(s[0]) + '<span>' + s[1] + '</span></button>';
          }).join('') + '</div>' +
          '<p class="g-pv-sale g-pv-nota" style="animation-delay:1900ms">Il <b>pallino rosso</b> con il numero ti dice quante cose aspettano una tua risposta.</p>';
        var viste = {}, giro = 0;
        function mostra(i, daSola) {
          var tutte = velo.querySelectorAll('[data-pv-scheda]'), k;
          for (k = 0; k < tutte.length; k++) tutte[k].className = 'g-pv-scheda' + (k === i ? ' g-pv-scheda-su' : '');
          q('[data-pv-spiega]').innerHTML = '<p class="g-pv-entra"><b>' + SCHEDE[i][1] + '</b>' + e(SCHEDE[i][2]) + '</p>';
          if (!daSola) { viste[i] = 1; fermaAttese(); vibra(); }
        }
        /* finché non tocca, le scorro io una alla volta */
        function avanza() { mostra(giro % 5, true); giro++; fra(2600, avanza); }
        fra(1700, avanza);
        c.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-pv-scheda]');
          if (b) mostra(+b.getAttribute('data-pv-scheda'));
        });
      } },

      /* 2 — prova: una prenotazione */
      { prova: true, disegna: function (c) {
        c.innerHTML = finta() + '<h2 class="g-pv-titolo">' + lettere('È arrivata una prenotazione') + '</h2>' +
          '<p class="g-pv-sale" style="animation-delay:900ms">Maria vuole una scrivania per domani. Il posto è suo solo se tu dici di sì. <b>Prova: tocca “Accetta”.</b></p>' +
          '<div class="g-scheda g-scheda-attesa g-pv-arriva" data-pv-carta>' +
          '<p class="g-da"><span class="g-punto g-punto-cow" aria-hidden="true"></span>Coworking · prenotazione da accettare</p>' +
          '<p class="g-nome">Maria Prova</p><p class="g-quando">Domani, giornata intera</p><p class="g-cosa">Giornata intera · €20 da pagare in sede</p>' +
          '<div class="g-due" data-pv-scelta><button type="button" class="g-btn g-btn-verde g-pv-batte" data-pv-accetta>' + A.ico('si') + 'Accetta</button>' +
          '<button type="button" class="g-btn g-btn-grigio" data-pv-rifiuta>' + A.ico('no') + 'Rifiuta</button></div></div>' +
          '<div class="g-pv-esito" data-pv-esito aria-live="polite" hidden></div>';
        c.addEventListener('click', function (ev) {
          var carta = q('[data-pv-carta]'), scelta = q('[data-pv-scelta]'), b;
          if (ev.target.closest('[data-pv-accetta]')) {
            carta.className = 'g-scheda g-pv-ok';
            scelta.outerHTML = '<p class="g-pv-timbro"><span class="g-etichetta g-etichetta-ok">Confermata</span></p>';
            esito('<div class="g-pv-busta" aria-hidden="true">' + bustaSvg() + '</div><p><b>Brava!</b> Nell’app vera, a questo punto Maria riceve da sola l’email di conferma con l’indirizzo. Tu non devi scrivere niente.</p>' +
              '<p class="g-pv-nota">Hai toccato il tasto sbagliato? Per 6 secondi compare il tasto <b>Annulla</b>.</p>');
            riuscita();
          } else if (ev.target.closest('[data-pv-rifiuta]')) {
            scelta.outerHTML = '<div data-pv-scelta><p class="g-pv-domanda">Perché rifiuti Maria?</p><div class="g-pulsanti">' +
              '<button type="button" class="g-btn g-btn-chiaro" data-pv-motivo>Già occupato</button><button type="button" class="g-btn g-btn-chiaro" data-pv-motivo>Chiuso quel giorno</button>' +
              '<button type="button" class="g-btn g-btn-grigio" data-pv-torna>No, torna indietro</button></div></div>';
          } else if ((b = ev.target.closest('[data-pv-motivo]'))) {
            carta.className = 'g-scheda';
            scelta.outerHTML = '<p class="g-pv-timbro"><span class="g-etichetta g-etichetta-no">Rifiutata · ' + e(b.textContent.toLowerCase()) + '</span></p>';
            esito('<div class="g-pv-busta" aria-hidden="true">' + bustaSvg() + '</div><p><b>Fatto.</b> Nell’app vera Maria riceve un’email gentile, con il collegamento per scegliere un altro giorno. La scrive l’app al posto tuo.</p>' +
              '<p class="g-pv-nota">Se un altro giorno puoi, c’è anche <b>Proponi un altro momento</b>.</p>');
            riuscita();
          } else if (ev.target.closest('[data-pv-torna]')) {
            vaiA(2);
          }
        });
      } },

      /* 3 — prova: richiamare un cliente */
      { prova: true, disegna: function (c) {
        c.innerHTML = finta() + '<h2 class="g-pv-titolo">' + lettere('Qualcuno aspetta una telefonata') + '</h2>' +
          '<p class="g-pv-sale" style="animation-delay:900ms">Sul sito Bagnarino s.r.l. un cliente ha lasciato il numero. <b>Prova: tocca “Chiama”.</b> Non parte nessuna telefonata.</p>' +
          '<div class="g-scheda g-scheda-attesa g-pv-arriva" data-pv-carta>' +
          '<p class="g-da"><span class="g-punto g-punto-srl" aria-hidden="true"></span>Bagnarino s.r.l. · oggi alle 9:30</p>' +
          '<p class="g-nome">Bar Esempio</p><p class="g-quando">Assistenza · Mattina</p><p class="g-cosa">Il registratore non stampa lo scontrino.</p>' +
          '<div data-pv-scelta><div class="g-pulsanti"><button type="button" class="g-btn g-btn-verde g-pv-batte" data-pv-chiama>' + A.ico('telefono') + 'Chiama</button></div></div></div>' +
          '<div class="g-pv-esito" data-pv-esito aria-live="polite" hidden></div>';
        c.addEventListener('click', function (ev) {
          var scelta = q('[data-pv-scelta]'), b;
          if (ev.target.closest('[data-pv-chiama]')) {
            scelta.innerHTML = '<p class="g-pv-squilla"><span aria-hidden="true">' + A.ico('telefono') + '</span>Sto chiamando Bar Esempio… (per finta)</p>';
            fra(1900, function () {
              var s = q('[data-pv-scelta]'); if (!s) return;
              s.innerHTML = '<p class="g-pv-domanda g-pv-entra">Sei riuscita a parlare con Bar Esempio?</p><div class="g-pulsanti g-pv-entra">' +
                '<button type="button" class="g-btn g-btn-verde" data-pv-parlato="si">' + A.ico('si') + 'Sì, ci ho parlato</button>' +
                '<button type="button" class="g-btn g-btn-grigio" data-pv-parlato="no">No, riprovo più tardi</button></div>';
            });
          } else if ((b = ev.target.closest('[data-pv-parlato]'))) {
            var si = b.getAttribute('data-pv-parlato') === 'si';
            q('[data-pv-carta]').className = 'g-scheda' + (si ? ' g-pv-ok' : '');
            scelta.innerHTML = '<p class="g-pv-timbro"><span class="g-etichetta ' + (si ? 'g-etichetta-ok">Richiamato' : 'g-etichetta-attesa">Da richiamare') + '</span></p>';
            esito(si ? '<p><b>Perfetto.</b> L’app toglie Bar Esempio dalle persone da richiamare. Così sai sempre chi ti manca.</p><p class="g-pv-nota">Nella sua scheda puoi anche scrivere una nota, per esempio “ripassa giovedì”.</p>'
              : '<p><b>Va bene.</b> Bar Esempio resta fra le persone da richiamare: non te lo dimentichi.</p>');
            riuscita();
          }
        });
      } },

      /* 4 — prova: una scritta del sito */
      { prova: true, disegna: function (c) {
        provaSito(c, {
          titolo: 'Adesso cambia il tuo sito',
          testo: 'Sopra vedi il sito, come lo vedono i clienti. <b>Prova: scrivi un titolo nuovo nel riquadro bianco.</b>',
          etichetta: 'Titolo grande in alto', aiuto: 'È la scritta grande che si vede appena si apre il sito.',
          vecchio: 'Coworking in centro ad Alessandria', esempio: 'Il tuo ufficio in centro ad Alessandria',
          tipo: 'text', dove: 'titolo', pubblica: 'Pubblica',
          riepilogo: function (da, a) { return 'Hai cambiato 1 testo: <b>Titolo grande in alto</b>, da “' + e(da) + '” a “' + e(a) + '”.'; },
          fine: '<p><b>Ecco fatto!</b> Hai visto? Il sito è cambiato solo quando hai toccato “Pubblica”. Prima potevi scrivere e riscrivere con calma.</p>'
        });
      } },

      /* 5 — prova: un prezzo */
      { prova: true, disegna: function (c) {
        provaSito(c, {
          titolo: 'I prezzi si cambiano uguale',
          testo: 'La giornata costa 20 euro. <b>Prova: scrivi un altro prezzo</b>, per esempio 22.',
          etichetta: 'Giornata', aiuto: 'Il prezzo di una giornata intera, in euro.',
          vecchio: '20', esempio: '22', tipo: 'number', dove: 'prezzo', pubblica: 'Pubblica i prezzi',
          riepilogo: function (da, a) { return 'Hai cambiato 1 prezzo: <b>Giornata</b>, da ' + e(da) + ' € a ' + e(a) + ' €.'; },
          fine: '<p><b>Brava!</b> Nell’app vera puoi anche fare un’<b>offerta</b>: scrivi il prezzo scontato e fino a quando vale. Poi finisce da sola.</p>'
        });
      } },

      /* 6 — si torna sempre indietro */
      { avanti: 'Avanti', disegna: function (c) {
        c.innerHTML = '<h2 class="g-pv-titolo">' + lettere('Hai sbagliato? Si torna indietro') + '</h2>' +
          '<p class="g-pv-sale" style="animation-delay:900ms">Non puoi rompere niente. Hai tre reti di sicurezza:</p>' +
          '<ol class="g-pv-reti">' +
          '<li style="animation-delay:1100ms"><span aria-hidden="true">1</span><p><b>Annulla</b>Dopo ogni risposta hai 6 secondi per ripensarci.</p></li>' +
          '<li style="animation-delay:1400ms"><span aria-hidden="true">2</span><p><b>Versioni precedenti</b>Ogni volta che pubblichi, tengo da parte il sito com’era. Lo rimetti con un tocco.</p></li>' +
          '<li style="animation-delay:1700ms"><span aria-hidden="true">3</span><p><b>Cestino</b>Quello che elimini resta lì 30 giorni. Lo riprendi quando vuoi.</p></li></ol>' +
          '<p class="g-pv-sale g-pv-nota" style="animation-delay:2100ms">E in alto a destra c’è sempre il <b>?</b> : ti spiega la schermata dove sei.</p>';
      } },

      /* 7 — fine */
      { scuro: true, avanti: 'Comincia a usare l’app', disegna: function (c) {
        c.innerHTML = '<div class="g-pv-centro"><svg class="g-pv-spunta" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><path d="M36 62l17 17 32-36"/></svg>' +
          '<h2 class="g-pv-grande">' + lettere('Sei pronta' + (nome() ? ', ' + nome() : ''), 700) + '</h2>' +
          '<p class="g-pv-sale" style="animation-delay:1400ms">Hai accettato una prenotazione, richiamato un cliente e cambiato il sito. L’app vera funziona proprio così.</p>' +
          '<p class="g-pv-sale g-pv-patto" style="animation-delay:1800ms">Vuoi rivedere questa spiegazione? Tocca <b>Altro</b> e poi <b>Come si usa</b>.</p></div>';
        vibra();
      } }
    ];

    function bustaSvg() {
      return '<svg viewBox="0 0 64 48" width="64" height="48"><rect x="3" y="3" width="58" height="42" rx="5" fill="#fff" stroke="currentColor" stroke-width="4"/><path d="M5 7l27 21L59 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
    }

    /* la prova "scrivi → Salvato → Pubblica → il sito cambia", per una scritta o per un prezzo */
    function provaSito(c, o) {
      var nuovo = '', scrive = null;
      function sito(titolo, prezzo) {
        return '<div class="g-pv-sito" aria-label="Il sito, come lo vedono i clienti"><p class="g-pv-sito-barra"><i aria-hidden="true"></i>bagnarinocoworking.it</p>' +
          '<div class="g-pv-sito-foto"><p class="g-pv-sito-titolo" data-pv-vedi-titolo>' + e(titolo) + '</p>' +
          '<p class="g-pv-sito-prezzo">Giornata: <b data-pv-vedi-prezzo>' + e(prezzo) + ' €</b></p></div>' +
          '<p class="g-pv-sito-stato" data-pv-stato>Il sito adesso</p></div>';
      }
      c.innerHTML = finta() + '<h2 class="g-pv-titolo">' + lettere(o.titolo) + '</h2>' +
        '<div class="g-pv-sale" style="animation-delay:700ms">' + sito(o.dove === 'titolo' ? o.vecchio : 'Coworking in centro ad Alessandria', o.dove === 'prezzo' ? o.vecchio : '20') + '</div>' +
        '<p class="g-pv-sale" style="animation-delay:1000ms">' + o.testo + '</p>' +
        '<div class="g-pv-sale g-pv-campo" style="animation-delay:1200ms"><label class="g-campo"><span>' + e(o.etichetta) + '</span>' +
        '<input data-pv-campo type="' + (o.tipo === 'number' ? 'text" inputmode="numeric" maxlength="3' : 'text" maxlength="60') + '" value="' + e(o.vecchio) + '" autocomplete="off">' +
        '<small>' + e(o.aiuto) + '</small></label><p class="g-pv-salvato" data-pv-salvato hidden>Salvato</p>' +
        '<button type="button" class="g-btn g-btn-chiaro g-pv-perme" data-pv-perme>Scrivilo tu per me</button></div>' +
        '<div class="g-pv-esito" data-pv-esito aria-live="polite" hidden></div>';
      var campo = q('[data-pv-campo]'), ritardo = null;
      function cambiato() {
        var v = campo.value.replace(/^\s+|\s+$/g, '');
        if (o.tipo === 'number') v = v.replace(/[^0-9]/g, '');
        if (!v || v === o.vecchio) return;
        nuovo = v;
        var s = q('[data-pv-salvato]'); s.hidden = false; s.className = 'g-pv-salvato g-pv-entra';
        q('[data-pv-perme]').hidden = true;
        esito('<p><b>Si è salvato da solo.</b> Ma guarda il sito qui sopra: <b>è ancora quello di prima.</b> Lo vedi solo tu, finché non tocchi il tasto verde.</p>' +
          '<div class="g-pulsanti"><button type="button" class="g-btn g-btn-verde g-pv-batte" data-pv-pubblica>' + e(o.pubblica) + '</button></div>');
      }
      campo.addEventListener('input', function () { if (scrive) return; clearTimeout(ritardo); ritardo = setTimeout(cambiato, 900); });
      c.addEventListener('click', function (ev) {
        if (ev.target.closest('[data-pv-perme]')) {
          /* scrivo io, una lettera alla volta */
          var t = o.esempio, i = 0;
          campo.value = ''; q('[data-pv-perme]').hidden = true;
          scrive = setInterval(function () {
            if (!velo || !velo.contains(campo)) { clearInterval(scrive); return; }
            campo.value = t.slice(0, ++i);
            if (i >= t.length) { clearInterval(scrive); scrive = null; fra(500, cambiato); }
          }, o.tipo === 'number' ? 320 : 55);
        } else if (ev.target.closest('[data-pv-pubblica]')) {
          campo.blur();
          esito('<p class="g-pv-domanda">Pubblico sul sito?</p><p>' + o.riepilogo(o.vecchio, nuovo) + '</p>' +
            '<div class="g-pulsanti"><button type="button" class="g-btn g-btn-verde g-pv-batte" data-pv-si>' + A.ico('si') + 'Sì, pubblica sul sito</button>' +
            '<button type="button" class="g-btn g-btn-grigio" data-pv-no>No, torna indietro</button></div>');
        } else if (ev.target.closest('[data-pv-no]')) {
          esito('<p>Nessun problema: non è cambiato niente. Quando vuoi, tocca il tasto verde.</p>' +
            '<div class="g-pulsanti"><button type="button" class="g-btn g-btn-verde" data-pv-pubblica>' + e(o.pubblica) + '</button></div>');
        } else if (ev.target.closest('[data-pv-si]')) {
          var dove = q(o.dove === 'titolo' ? '[data-pv-vedi-titolo]' : '[data-pv-vedi-prezzo]'), st = q('[data-pv-stato]');
          dove.innerHTML = lettere(o.dove === 'titolo' ? nuovo : nuovo + ' €');
          q('.g-pv-sito').className = 'g-pv-sito g-pv-sito-nuovo';
          st.textContent = 'Pubblicato: adesso lo vedono tutti'; st.className = 'g-pv-sito-stato g-pv-sito-stato-ok';
          campo.disabled = true;
          try { q('.g-pv-sito').scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) { /* niente */ }
          var b = q('[data-pv-esito]'); b.innerHTML = o.fine; b.hidden = false;
          riuscita();
        }
      });
    }

    /* ---------- il telaio: testata con l'avanzamento, corpo, pulsante in basso ---------- */
    function vaiA(n) {
      fermaAttese();
      passo = Math.max(0, Math.min(PASSI.length - 1, n)); fatto = false;
      var p = PASSI[passo], corpo = q('[data-pv-corpo]'), nuovoCorpo = corpo.cloneNode(false), av = q('[data-pv-avanti]');
      corpo.parentNode.replaceChild(nuovoCorpo, corpo);           /* così spariscono anche gli ascolti della schermata prima */
      velo.className = 'g-pv' + (p.scuro ? ' g-pv-scuro' : '');
      q('[data-pv-quanto]').style.width = Math.round((passo + 1) / PASSI.length * 100) + '%';
      q('[data-pv-conta]').textContent = (passo + 1) + ' di ' + PASSI.length;
      q('[data-pv-indietro]').style.visibility = passo > 0 ? 'visible' : 'hidden';
      q('[data-pv-salta]').style.visibility = passo < PASSI.length - 1 ? 'visible' : 'hidden';
      av.textContent = p.prova ? 'Salta questa prova' : p.avanti;
      av.className = 'g-btn ' + (p.prova ? 'g-btn-grigio' : p.scuro ? 'g-btn-ocra' : 'g-btn-primario');
      p.disegna(nuovoCorpo);
      nuovoCorpo.scrollTop = 0;
      try { nuovoCorpo.focus(); } catch (x) { /* niente */ }
    }
    function chiudi() {
      fermaAttese();
      if (velo && velo.parentNode) velo.parentNode.removeChild(velo);
      velo = null;
      document.body.classList.remove('g-fermo');
      try { localStorage.setItem('bgn-guida', '1'); } catch (x) { /* niente */ }
      A.chiama('preferenze', { guidaVista: true }).then(null, function () { /* niente */ });
      if (A.rotta().nome === 'guida') A.vai('oggi');
    }
    function apri() {
      if (velo) return;
      velo = document.createElement('div');
      velo.className = 'g-pv';
      velo.setAttribute('role', 'dialog'); velo.setAttribute('aria-modal', 'true'); velo.setAttribute('aria-label', 'Come si usa l’app');
      velo.innerHTML = '<div class="g-pv-testa"><button type="button" class="g-pv-tasto" data-pv-indietro>' + A.ico('prima') + 'Indietro</button>' +
        '<p class="g-pv-conta" data-pv-conta></p><button type="button" class="g-pv-tasto" data-pv-salta>Salta</button></div>' +
        '<div class="g-pv-quanto" aria-hidden="true"><i data-pv-quanto></i></div>' +
        '<div class="g-pv-corpo" data-pv-corpo tabindex="-1"></div>' +
        '<div class="g-pv-piede"><button type="button" class="g-btn g-btn-primario" data-pv-avanti>Avanti</button></div>';
      document.body.appendChild(velo);
      document.body.classList.add('g-fermo');
      velo.addEventListener('click', function (ev) {
        if (ev.target.closest('[data-pv-avanti]')) { if (passo >= PASSI.length - 1) chiudi(); else vaiA(passo + 1); }
        else if (ev.target.closest('[data-pv-indietro]')) vaiA(passo - 1);
        else if (ev.target.closest('[data-pv-salta]')) chiudi();
      });
      vaiA(0);
    }
    A.provaApp = apri;

    /* la schermata "Come si usa" apre la prova; sotto resta una pagina semplice per chi la chiude */
    S.guida = { titolo: 'Come si usa', voce: 'altro', interna: 'profilo', disegna: function () {
      vista.innerHTML = '<h2 class="g-titolo">Come si usa l’app</h2><p class="g-testo">Una spiegazione di due minuti, con le prove: accetti una prenotazione, richiami un cliente e cambi il sito. È tutto per finta.</p>' +
        '<div class="g-pulsanti"><button type="button" class="g-btn g-btn-primario" data-pv-apri>Fammi vedere</button><a class="g-btn g-btn-grigio" href="#oggi">Torna a Oggi</a></div>';
      apri();
      return Promise.resolve();
    } };
    vista.addEventListener('click', function (ev) { if (ev.target.closest('[data-pv-apri]')) apri(); });
  });
})();
