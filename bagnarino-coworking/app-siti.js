/* =============================================================
   BAGNARINO — app di gestione, la scheda "Siti"
   Da qui la titolare cambia quello che si legge sui due siti
   (Coworking e Bagnarino s.r.l.): prezzi, testi, foto, elenchi.
   Regola: quello che scrive si salva da solo come BOZZA; il sito
   cambia solo con "Pubblica", dopo un riepilogo a parole.
   Colori, caratteri e impaginazione non si toccano da qui.
   Si aggancia ad app-gestione.js come app-nuova.js (stesse regole:
   niente frecce, niente const/let).
   ============================================================= */
(function () {
  'use strict';
  (window.BGN_ESTENSIONI = window.BGN_ESTENSIONI || []).push(function (A) {
    var $ = A.$, $$ = A.$$, e = A.e, chiama = A.chiama, leggi = A.leggi, S = A.SCHERMATE, vista = A.vista;
    var NOMI = { coworking: 'Coworking', srl: 'Bagnarino s.r.l.' };

    function sitoValido(s) { return s === 'srl' ? 'srl' : 'coworking'; }
    function ricorda(sito) { try { localStorage.setItem('bgn-ultimo-sito', sito); } catch (x) { /* niente */ } }
    function quandoModifica(iso) { return iso ? 'Ultima modifica ' + A.quandoFa(iso) : 'Mai modificato'; }
    function staiModificando(st) {
      return '<p class="g-stai g-stai-' + st.sito + '"><span class="g-punto g-punto-' + (st.sito === 'srl' ? 'srl' : 'cow') + '" aria-hidden="true"></span>Stai modificando: <b>' + e(st.nome) + '</b></p>';
    }
    function barra(html) {
      var b = $('[data-barra-azioni]');
      if (!b) { b = document.createElement('div'); b.className = 'g-azioni'; b.setAttribute('data-barra-azioni', ''); document.body.appendChild(b); }
      b.innerHTML = html; b.hidden = !html;
      document.body.classList[html ? 'add' : 'remove']('g-con-azioni');
      return b;
    }
    /* cambiando schermata la barra "Annulla modifiche · Pubblica" sparisce e i salvataggi in attesa partono subito */
    var inAttesa = [];
    function subito() { var f = inAttesa; inAttesa = []; f.forEach(function (x) { x(); }); }
    A.primaSiti = function () { subito(); barra(''); };
    window.addEventListener('pagehide', subito);
    /* un salvataggio che parte poco dopo l'ultima lettera */
    function conRitardo(fai, ms) {
      var t = null;
      function parti() { if (t === null) return; clearTimeout(t); t = null; inAttesa = inAttesa.filter(function (x) { return x !== parti; }); fai(); }
      return { tra: function () { if (t !== null) clearTimeout(t); else inAttesa.push(parti); t = setTimeout(parti, ms || 800); }, ora: parti };
    }

    /* ---------- riepilogo a parole e pubblicazione ---------- */
    function pubblica(sito, ambito, dopo) {
      subito();
      return leggi('sito-riepilogo', { sito: sito, ambito: ambito ? JSON.stringify(ambito) : '' }).then(function (r) {
        if (!r.totale) { A.mostraFatto('Sul sito c’è già tutto.', 'Niente da pubblicare'); return; }
        var html = '<p class="g-testo"><b>' + e(r.frase) + '</b></p><ul class="g-righe">' + r.righe.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
        if (r.mancanti.length) {
          html += '<p class="g-errore" role="alert">Manca ancora qualcosa: ' + e(r.mancanti.join(', ')) + '. Scrivilo e poi pubblica.</p><div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-foglio-chiudi>Ho capito</button></div>';
        } else {
          html += '<p class="g-nota">Va online sul sito ' + e(NOMI[sito]) + ' adesso. Se cambi idea, lo rimetti com’era da “Versioni precedenti”.</p>' +
            '<div class="g-pulsanti"><button class="g-btn g-btn-verde" type="button" data-pubblica-si>' + A.ico('si') + 'Sì, pubblica sul sito</button>' + A.TORNA + '</div>';
        }
        var dentro = A.apriFoglio('Pubblico sul sito ' + NOMI[sito] + '?', html);
        var b = $('[data-pubblica-si]', dentro);
        if (b) b.addEventListener('click', function () {
          b.disabled = true; b.textContent = 'Un attimo…';
          chiama('sito-pubblica', { sito: sito, ambito: ambito }).then(function () {
            A.chiudiFoglio(); A.vibra();
            A.mostraFatto('Il sito ' + NOMI[sito] + ' è aggiornato.', 'Pubblicato');
            if (dopo) dopo(); else A.ridisegna();
          }, function (x) { A.chiudiFoglio(); A.mostraErrore(x.message); });
        });
      }, function (x) { A.mostraErrore(x.message); });
    }
    function annulla(sito, ambito, cosa) {
      subito();
      A.chiedi('Annullo le modifiche?', cosa || 'Tornano i testi, le foto e i prezzi che ci sono adesso sul sito.', 'Sì, annulla le modifiche', 'g-btn-rosso').then(function (si) {
        if (si) chiama('sito-annulla', { sito: sito, ambito: ambito }).then(function () { A.mostraFatto('È tornato tutto com’è sul sito.', 'Annullate'); A.ridisegna(); }, function (x) { A.mostraErrore(x.message); });
      });
    }
    function barraPubblica(sito, ambito, attiva, testoPubblica) {
      var b = barra('<button class="g-btn g-btn-grigio" type="button" data-b-annulla' + (attiva ? '' : ' disabled') + '>Annulla modifiche</button>' +
        '<button class="g-btn g-btn-verde" type="button" data-b-pubblica' + (attiva ? '' : ' disabled') + '>' + (testoPubblica || 'Pubblica') + '</button>');
      $('[data-b-annulla]', b).addEventListener('click', function () { annulla(sito, ambito); });
      $('[data-b-pubblica]', b).addEventListener('click', function () { pubblica(sito, ambito); });
      return function (si) { $$('button', b).forEach(function (x) { x.disabled = !si; }); };
    }

    /* ---------- anteprima vera della pagina, con le modifiche non ancora pubblicate ---------- */
    function anteprima(st, percorso, ancora) {
      subito();
      if (!st.url) { A.mostraErrore('Non conosco ancora l’indirizzo del sito ' + st.nome + '. Scrivi ad Apex Media.'); return; }
      var indirizzo = st.url + (percorso || '/') + '?anteprima=' + encodeURIComponent(st.anteprima) + (ancora ? '#' + ancora : '');
      setTimeout(function () {
        A.apriFoglio('Così viene sul sito', '<p class="g-nota" style="margin-top:0">È una prova: la vedi solo tu. Sul sito vero cambia quando tocchi “Pubblica”.</p>' +
          '<iframe class="g-anteprima" title="Anteprima del sito ' + e(st.nome) + '" src="' + e(indirizzo) + '"></iframe>' +
          '<div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-foglio-chiudi>Chiudi</button></div>');
      }, 350);
    }

    /* =============================================================
       FOTO: scelta, ritaglio trascinando, salvataggio
       ============================================================= */
    function rapporto(formato, img) {
      var m = /^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/.exec(String(formato || ''));
      return m ? (+m[1]) / (+m[2]) : img.naturalWidth / img.naturalHeight;
    }
    function scegliFoto(campo, fatto) {
      var scelta = document.createElement('input');
      scelta.type = 'file'; scelta.accept = 'image/*';
      scelta.addEventListener('change', function () {
        var file = scelta.files && scelta.files[0];
        if (!file) return;
        A.caricaImmagine(file).then(function (img) { ritaglia(img, campo, fatto); }, function () { A.mostraErrore('Non riesco ad aprire questa foto. Prova con un’altra.'); });
      });
      scelta.click();
    }
    function ritaglia(img, campo, fatto) {
      var r = rapporto(campo.formato, img), zoom = 1, x = 0, y = 0, W = 0, H = 0, base = 1;
      var dentro = A.apriFoglio('Sistema la foto', '<p class="g-testo">Sposta la foto con il dito finché si vede la parte giusta.</p>' +
        '<div class="g-ritaglio" data-cornice><img alt="" draggable="false"></div>' +
        '<div class="g-due" style="margin-top:12px"><button class="g-btn g-btn-chiaro" type="button" data-zoom="-1">' + A.ico('meno') + 'Allontana</button><button class="g-btn g-btn-chiaro" type="button" data-zoom="1">' + A.ico('piu') + 'Avvicina</button></div>' +
        '<p class="g-errore" data-errore role="alert" hidden></p>' +
        '<div class="g-pulsanti"><button class="g-btn g-btn-verde" type="button" data-usa>' + A.ico('si') + 'Usa questa foto</button>' + A.TORNA + '</div>');
      var cornice = $('[data-cornice]', dentro), im = $('img', cornice);
      cornice.style.paddingBottom = (100 / r) + '%';
      im.src = img.src;
      function metti() {
        var s = base * zoom, w = img.naturalWidth * s, h = img.naturalHeight * s;
        x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(H - h, y));
        im.style.width = w + 'px'; im.style.height = h + 'px';
        im.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      }
      function misura() {
        W = cornice.clientWidth; H = W / r;
        base = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        x = (W - img.naturalWidth * base * zoom) / 2; y = (H - img.naturalHeight * base * zoom) / 2;
        metti();
      }
      misura();
      var presa = null;
      cornice.addEventListener('pointerdown', function (ev) { presa = { px: ev.clientX, py: ev.clientY, x: x, y: y }; try { cornice.setPointerCapture(ev.pointerId); } catch (z) { /* niente */ } });
      cornice.addEventListener('pointermove', function (ev) { if (!presa) return; x = presa.x + ev.clientX - presa.px; y = presa.y + ev.clientY - presa.py; metti(); });
      function lascia() { presa = null; }
      cornice.addEventListener('pointerup', lascia); cornice.addEventListener('pointercancel', lascia);
      dentro.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-zoom]');
        if (b) {
          var prima = zoom, cx = W / 2, cy = H / 2;
          zoom = Math.max(1, Math.min(4, zoom * (b.getAttribute('data-zoom') === '1' ? 1.25 : 0.8)));
          x = cx - (cx - x) * zoom / prima; y = cy - (cy - y) * zoom / prima;
          metti(); return;
        }
        b = ev.target.closest('[data-usa]');
        if (!b) return;
        b.disabled = true; b.textContent = 'Carico la foto…';
        var s = base * zoom, sw = W / s, sh = H / s, larga = Math.round(Math.min(1600, sw)), alta = Math.round(larga / r);
        var tela = document.createElement('canvas'); tela.width = larga; tela.height = alta;
        tela.getContext('2d').drawImage(img, -x / s, -y / s, sw, sh, 0, 0, larga, alta);
        var url = tela.toDataURL('image/webp', 0.82);
        if (url.indexOf('data:image/webp') !== 0) url = tela.toDataURL('image/jpeg', 0.84);
        chiama('foto-carica', { grande: url.slice(url.indexOf(',') + 1), larghezza: larga, altezza: alta }).then(function (f) {
          try { URL.revokeObjectURL(img.src); } catch (z) { /* niente */ }
          A.chiudiFoglio(); fatto(f.url);
        }, function (z) { var err = $('[data-errore]', dentro); err.textContent = z.message; err.hidden = false; b.disabled = false; b.textContent = 'Usa questa foto'; });
      });
    }
    A.ICO.meno = '<path d="M5 12h14"/>';

    /* ---------- un campo: testo, testo lungo, foto, interruttore, numero ---------- */
    function campoHtml(c, valore, nome) {
      var id = 'c-' + nome.replace(/[^\w-]/g, '-'), aiuto = c.aiuto || c.spiegazione || '';
      if (c.tipo === 'foto') {
        var f = valore || {};
        return '<div class="g-blocco-campo" data-campo="' + e(nome) + '" data-tipo="foto"><p class="g-campo-nome">' + e(c.etichetta) + '</p>' +
          '<div class="g-foto-ora">' + (f.url ? '<img src="' + e(f.url) + '" alt="">' : '<span>Nessuna foto</span>') + '</div>' +
          (aiuto ? '<p class="g-campo-aiuto">' + e(aiuto) + '</p>' : '') +
          '<div class="g-pulsanti" style="margin-top:10px"><button class="g-btn g-btn-chiaro" type="button" data-cambia-foto>' + (f.url ? 'Cambia la foto' : 'Scegli la foto') + '</button></div>' +
          '<label class="g-campo" style="margin-top:12px"><span>Cosa si vede nella foto</span><input data-alt maxlength="160" value="' + e(f.alt || '') + '"><small>Una frase breve: la legge chi non vede bene e aiuta Google a capire la foto.</small></label></div>';
      }
      if (c.tipo === 'interruttore') {
        return '<div class="g-blocco-campo" data-campo="' + e(nome) + '" data-tipo="interruttore">' + A.leva('campo', c.etichetta, !!valore, c.si || 'Sì, si vede sul sito', c.no || 'No, non si vede') + (aiuto ? '<p class="g-campo-aiuto">' + e(aiuto) + '</p>' : '') + '</div>';
      }
      var numero = c.tipo === 'numero' || c.tipo === 'prezzo', lungo = c.tipo === 'testo-lungo' || (!numero && (c.max || 0) > 90), v = valore == null ? '' : String(valore).replace('.', numero ? ',' : '.');
      return '<div class="g-blocco-campo" data-campo="' + e(nome) + '" data-tipo="' + (numero ? 'numero' : 'testo') + '"><label class="g-campo" for="' + id + '"><span>' + e(c.etichetta) + '</span>' +
        (lungo ? '<textarea id="' + id + '" data-valore' + (c.max ? ' maxlength="' + c.max + '"' : '') + (c.tipo === 'testo-lungo' ? '' : ' class="g-breve"') + '>' + e(v) + '</textarea>'
          : '<input id="' + id + '" data-valore value="' + e(v) + '"' + (c.max ? ' maxlength="' + c.max + '"' : '') + (numero ? ' inputmode="decimal" class="g-numero"' : '') + '>') +
        '<small>' + e(aiuto) + (aiuto && c.max && !numero ? ' · ' : '') + (c.max && !numero ? '<span data-conta></span>' : '') + '</small></label>' +
        '<p class="g-errore" data-campo-errore role="alert" hidden></p></div>';
    }
    /* collega i campi disegnati con campoHtml: a ogni cambiamento chiama cambia(nome, valore) */
    function ascoltaCampi(dove, campi, valori, cambia) {
      $$('[data-campo]', dove).forEach(function (blocco) {
        var nome = blocco.getAttribute('data-campo'), tipo = blocco.getAttribute('data-tipo'), c = campi[nome];
        if (!c) return;
        if (tipo === 'foto') {
          var alt = $('[data-alt]', blocco);
          $('[data-cambia-foto]', blocco).addEventListener('click', function () {
            scegliFoto(c, function (url) {
              valori[nome] = { url: url, alt: alt.value };
              $('.g-foto-ora', blocco).innerHTML = '<img src="' + e(url) + '" alt="">';
              cambia(nome, valori[nome], true);
            });
          });
          alt.addEventListener('input', function () { if (valori[nome] && valori[nome].url) { valori[nome] = { url: valori[nome].url, alt: alt.value }; cambia(nome, valori[nome]); } });
          return;
        }
        if (tipo === 'interruttore') {
          $('[data-nuova-leva]', blocco).addEventListener('click', function (ev) { ev.stopPropagation(); valori[nome] = A.giraLeva(this); cambia(nome, valori[nome], true); });
          return;
        }
        var campo = $('[data-valore]', blocco), conta = $('[data-conta]', blocco), err = $('[data-campo-errore]', blocco);
        function scrivi() {
          if (conta) { conta.textContent = campo.value.length + ' lettere su ' + c.max + '.'; conta.className = campo.value.length >= c.max ? 'g-conta-pieno' : ''; }
        }
        scrivi();
        campo.addEventListener('input', function () {
          scrivi();
          var vuoto = c.obbligatorio && !campo.value.trim();
          err.hidden = !vuoto; if (vuoto) err.textContent = 'Qui serve scrivere qualcosa: non può restare vuoto.';
          valori[nome] = campo.value; cambia(nome, campo.value);
        });
      });
    }

    /* =============================================================
       SITI: le due card grandi
       ============================================================= */
    S.siti = { titolo: 'Siti', voce: 'siti', disegna: function () {
      return leggi('siti').then(function (d) {
        vista.innerHTML = '<p class="g-testo">Scegli il sito che vuoi cambiare.</p><ul class="g-lista g-siti">' + d.siti.map(function (s) {
          return '<li class="g-sito g-sito-' + s.sito + '"><h2>' + e(s.nome) + '</h2><p class="g-sito-cosa">' + e(s.descrizione || '') + '</p>' +
            (s.bozze ? '<p class="g-inviata"><span class="g-etichetta g-etichetta-attesa">' + (s.bozze === 1 ? 'Una modifica da pubblicare' : s.bozze + ' modifiche da pubblicare') + '</span></p>'
              : '<p class="g-inviata"><span class="g-etichetta g-etichetta-ok">Tutto pubblicato</span></p>') +
            '<p class="g-sito-quando">' + e(quandoModifica(s.ultimaModifica)) + '</p>' +
            '<div class="g-pulsanti"><a class="g-btn g-btn-primario" href="#modifica/' + s.sito + '">' + A.ico('matita') + 'Modifica ' + e(s.nome) + '</a>' +
            (s.url ? '<a class="g-btn g-btn-chiaro" href="' + e(s.url) + '" target="_blank" rel="noopener">' + A.ico('occhio') + 'Vedi il sito</a>' : '') + '</div></li>';
        }).join('') + '</ul>';
      });
    } };

    /* ---------- un sito: tutte le parti che si possono cambiare ---------- */
    function rigaParte(dove, nome, sotto, daPubblicare) {
      return '<li><a class="g-voce" href="#' + dove + '"><span><strong>' + e(nome) + '</strong>' + (sotto ? '<small>' + e(sotto) + '</small>' : '') +
        (daPubblicare ? '<span class="g-etichetta g-etichetta-attesa">Da pubblicare</span>' : '') + '</span></a></li>';
    }
    S.modifica = { titolo: 'Modifica il sito', voce: 'siti', interna: 'siti', disegna: function (quale) {
      var sito = sitoValido(quale);
      ricorda(sito);
      return leggi('sito-stato', { sito: sito }).then(function (st) {
        var html = '<div class="g-cambio" role="group" aria-label="Quale sito vuoi cambiare">' +
          '<a class="g-btn" href="#modifica/coworking"' + (sito === 'coworking' ? ' aria-current="true"' : '') + '>Coworking</a>' +
          '<a class="g-btn" href="#modifica/srl"' + (sito === 'srl' ? ' aria-current="true"' : '') + '>Bagnarino s.r.l.</a></div>' + staiModificando(st) +
          (st.url ? '<p class="g-nota" style="margin-top:8px"><a class="g-link" href="' + e(st.url) + '" target="_blank" rel="noopener">Vedi il sito com’è adesso</a></p>' : '');
        if (st.bozze) {
          html += '<div class="g-riquadro g-riquadro-attesa"><p><b>' + (st.bozze === 1 ? 'Hai una modifica non ancora pubblicata.' : 'Hai ' + st.bozze + ' modifiche non ancora pubblicate.') + '</b> Sul sito non si vedono finché non le pubblichi.</p>' +
            '<div class="g-pulsanti"><button class="g-btn g-btn-verde" type="button" data-pubblica-tutto>Pubblica tutto</button><button class="g-btn g-btn-grigio" type="button" data-annulla-tutto>Annulla le modifiche</button></div></div>';
        }
        var prezziDaPubblicare = st.prezzi.some(function (p) { return p.cambiato; });
        if (st.prezzi.length) html += '<h2 class="g-sezione">Prezzi</h2><ul class="g-lista">' + rigaParte('prezzi/' + sito, 'Prezzi', st.prezzi.length === 1 ? 'Un prezzo' : st.prezzi.length + ' prezzi, anche in offerta', prezziDaPubblicare) + '</ul>';
        var pagine = st.pagine.filter(function (p) { return p.sezioni.length; });
        if (pagine.length) {
          html += '<h2 class="g-sezione">Testi e foto</h2><ul class="g-lista">' + pagine.map(function (p) {
            var bozze = p.sezioni.filter(function (s) { return s.inBozza; }).length;
            return rigaParte('pagina/' + sito + '/' + p.id, p.nome, p.sezioni.length === 1 ? 'Una parte da cambiare' : p.sezioni.length + ' parti da cambiare', bozze);
          }).join('') + '</ul>';
        }
        if (st.elenchi.length) html += '<h2 class="g-sezione">Elenchi</h2><ul class="g-lista">' + st.elenchi.map(function (el) {
          var visibili = el.voci.filter(function (v) { return v.visibile !== false; }).length;
          return rigaParte('elenco/' + sito + '/' + el.id, el.nome, visibili + ' sul sito' + (el.voci.length > visibili ? ', ' + (el.voci.length - visibili) + ' nascoste' : ''), el.inBozza);
        }).join('') + '</ul>';
        html += '<h2 class="g-sezione">Altro</h2><ul class="g-lista">';
        if (sito === 'coworking') {
          html += rigaParte('sito-foto', 'Galleria foto', 'Le foto degli spazi') + rigaParte('imp-posti', 'Postazioni', 'Quante scrivanie si possono prenotare') +
            rigaParte('imp-chiusure', 'Regole di prenotazione', 'I giorni chiusi in programma') + rigaParte('sito-avviso', 'Avviso in cima al sito', 'Una frase in evidenza, quando serve');
        } else {
          html += rigaParte('sito-negozio', 'Negozio aperto o chiuso', 'Per ferie o chiusure improvvise');
        }
        html += rigaParte('dati', 'Contatti e apertura', 'Telefono, email, indirizzo, orari') + rigaParte('versioni/' + sito, 'Versioni precedenti', 'Per rimettere il sito com’era') + '</ul>';
        if (A.RUOLO === 'apex' && sito === 'srl') {
          html += '<h2 class="g-sezione">Solo Apex Media</h2>' + A.leva('piano-plus', 'Sito Plus (prodotti e promemoria)', st.piano === 'plus', 'Acceso: catalogo prodotti e promemoria verifiche', 'Spento: sito base');
        }
        vista.innerHTML = html;
        var b = $('[data-pubblica-tutto]', vista);
        if (b) b.addEventListener('click', function () { pubblica(sito, null); });
        b = $('[data-annulla-tutto]', vista);
        if (b) b.addEventListener('click', function () { annulla(sito, null); });
        b = $('[data-nuova-leva="piano-plus"]', vista);
        if (b) b.addEventListener('click', function (ev) { ev.stopPropagation(); chiama('piano-srl', { piano: A.giraLeva(b) ? 'plus' : 'base' }).then(function () { A.salvato(); }, function (x) { A.mostraErrore(x.message); }); });
      });
    } };

    /* ---------- una pagina: le sue parti, nell'ordine in cui si vedono sul sito ---------- */
    S.pagina = { titolo: 'Testi e foto', voce: 'siti', interna: 'siti', disegna: function (param) {
      var p = String(param).split('/'), sito = sitoValido(p[0]);
      S.pagina.interna = 'modifica/' + sito;
      return leggi('sito-stato', { sito: sito }).then(function (st) {
        var pagina = st.pagine.filter(function (x) { return x.id === p[1]; })[0];
        if (!pagina) { vista.innerHTML = '<p class="g-vuoto">Questa pagina non c’è più.</p>'; return; }
        A.imposta(pagina.nome, true);
        vista.innerHTML = staiModificando(st) + '<p class="g-testo">Le parti sono nello stesso ordine in cui si vedono sul sito, dall’alto in basso.</p>' +
          '<ul class="g-lista" style="margin-top:16px">' + pagina.sezioni.map(function (s) {
            return rigaParte('sezione/' + sito + '/' + pagina.id + '/' + s.id, s.nome, s.spiegazione || quandoModifica(s.modificata), s.inBozza);
          }).join('') + '</ul>' +
          '<div class="g-pulsanti g-largo-su"><button class="g-btn g-btn-chiaro" type="button" data-anteprima>' + A.ico('occhio') + 'Guarda la pagina con le modifiche</button></div>';
        $('[data-anteprima]', vista).addEventListener('click', function () { anteprima(st, pagina.percorso, ''); });
      });
    } };

    /* ---------- una sezione: testi e foto, con anteprima ---------- */
    S.sezione = { titolo: 'Testi e foto', voce: 'siti', interna: 'siti', disegna: function (param) {
      var p = String(param).split('/'), sito = sitoValido(p[0]);
      S.sezione.interna = 'pagina/' + sito + '/' + p[1];
      return leggi('sito-stato', { sito: sito }).then(function (st) {
        var pagina = st.pagine.filter(function (x) { return x.id === p[1]; })[0], sez = pagina && pagina.sezioni.filter(function (x) { return x.id === p[2]; })[0];
        if (!sez) { vista.innerHTML = '<p class="g-vuoto">Questa parte del sito non c’è più.</p><div class="g-pulsanti"><a class="g-btn g-btn-primario" href="#modifica/' + sito + '">Torna al sito</a></div>'; return; }
        A.imposta(sez.nome, true);
        var campi = {}, valori = {}, chiavi = [];
        sez.campi.forEach(function (c) { campi[c.chiave] = c; valori[c.chiave] = c.valore; chiavi.push(c.chiave); });
        var html = staiModificando(st) + (sez.spiegazione ? '<p class="g-testo">' + e(sez.spiegazione) + '</p>' : '') +
          sez.campi.map(function (c) { return campoHtml(c, c.valore, c.chiave); }).join('') +
          '<div class="g-pulsanti g-largo-su"><button class="g-btn g-btn-chiaro" type="button" data-anteprima>' + A.ico('occhio') + 'Guarda come viene</button></div>' +
          '<p class="g-nota">Quello che scrivi si salva da solo. Sul sito cambia solo quando tocchi “Pubblica”.</p>';
        vista.innerHTML = html;
        var ambito = { campi: chiavi }, accendi = barraPubblica(sito, ambito, sez.inBozza > 0);
        var daMandare = { testi: {}, foto: {} };
        var salva = conRitardo(function () {
          var corpo = { sito: sito, sezione: pagina.id + '/' + sez.id, testi: daMandare.testi, foto: daMandare.foto };
          daMandare = { testi: {}, foto: {} };
          chiama('sito-bozza', corpo, { resta: true }).then(function () { A.salvato(); accendi(true); }, function (x) { A.mostraErrore(x.message); });
        });
        ascoltaCampi(vista, campi, valori, function (nome, valore, subitoSalva) {
          var c = campi[nome];
          if (c.obbligatorio && c.tipo !== 'foto' && !String(valore).trim()) return;       /* vuoto dove non si può: non si salva */
          daMandare[c.tipo === 'foto' ? 'foto' : 'testi'][nome] = valore;
          salva.tra(); if (subitoSalva) salva.ora();
        });
        $('[data-anteprima]', vista).addEventListener('click', function () { anteprima(st, pagina.percorso, sez.ancora); });
      });
    } };

    /* ---------- prezzi ---------- */
    S.prezzi = { titolo: 'Prezzi', voce: 'siti', interna: 'siti', disegna: function (quale) {
      var sito = sitoValido(quale);
      S.prezzi.interna = 'modifica/' + sito; ricorda(sito);
      return leggi('sito-stato', { sito: sito }).then(function (st) {
        var html = staiModificando(st), gruppo = null, domani = new Date(); domani.setDate(domani.getDate() + 7);
        if (!st.prezzi.length) html += '<p class="g-vuoto">Su questo sito non ci sono prezzi da cambiare.</p>';
        st.prezzi.forEach(function (p) {
          if (p.gruppo !== gruppo) { gruppo = p.gruppo; html += '<h2 class="g-sezione">' + e(gruppo) + '</h2>'; }
          var offerta = p.offerta != null;
          html += '<section class="g-prezzo" data-prezzo="' + e(p.id) + '"><label class="g-prezzo-riga" for="pz-' + e(p.id) + '"><span><strong>' + e(p.nome) + '</strong>' + (p.unita ? '<small>' + e(p.unita) + '</small>' : '') + '</span>' +
            '<span class="g-euro"><input id="pz-' + e(p.id) + '" data-pz="prezzo" inputmode="decimal" autocomplete="off" value="' + e(String(p.prezzo).replace('.', ',')) + '" aria-label="Prezzo di ' + e(p.nome) + ', in euro"><b aria-hidden="true">€</b></span></label>' +
            (p.cambiato ? '<p class="g-inviata"><span class="g-etichetta g-etichetta-attesa">Da pubblicare</span> <span class="g-prima">Sul sito ora: ' + e(A.euro(p.online.prezzo * 100)) + '</span></p>' : '') +
            (p.sempreVisibile ? '' : A.leva('mostra', 'Mostra il prezzo sul sito', p.mostra, 'Sì, il prezzo si vede', 'No: sul sito compare “Prezzo su richiesta”')) +
            A.leva('offerta', 'Prezzo in offerta', offerta, 'Acceso: sul sito il prezzo normale è barrato', 'Spento') +
            '<div class="g-offerta" data-offerta' + (offerta ? '' : ' hidden') + '>' +
            '<label class="g-campo"><span>Prezzo in offerta</span><span class="g-euro"><input data-pz="offerta" inputmode="decimal" autocomplete="off" value="' + e(offerta ? String(p.offerta).replace('.', ',') : '') + '"><b aria-hidden="true">€</b></span><small>Deve essere più basso del prezzo normale.</small></label>' +
            '<label class="g-campo"><span>Fino a che giorno</span><input type="date" data-pz="offertaFino" min="' + A.iso(new Date()) + '" value="' + e(p.offertaFino || A.iso(domani)) + '"><small>Il giorno dopo torna da solo il prezzo normale.</small></label></div>' +
            '<p class="g-errore" data-pz-errore role="alert" hidden></p></section>';
        });
        html += '<p class="g-nota">Scrivi solo il numero, per esempio 18 oppure 12,50.</p>';
        vista.innerHTML = html;
        var accendi = barraPubblica(sito, { prezzi: true }, st.prezzi.some(function (p) { return p.cambiato; }), 'Pubblica i prezzi');
        $$('[data-prezzo]', vista).forEach(function (sez) {
          var id = sez.getAttribute('data-prezzo'), err = $('[data-pz-errore]', sez), zona = $('[data-offerta]', sez);
          function valore() {
            var m = $('[data-nuova-leva="mostra"]', sez), inOfferta = $('[data-nuova-leva="offerta"]', sez).getAttribute('aria-checked') === 'true';
            var v = { prezzo: $('[data-pz="prezzo"]', sez).value };
            if (m) v.mostra = m.getAttribute('aria-checked') === 'true';
            v.offerta = inOfferta ? $('[data-pz="offerta"]', sez).value : null;
            v.offertaFino = inOfferta ? $('[data-pz="offertaFino"]', sez).value : null;
            return v;
          }
          var salva = conRitardo(function () {
            var v = valore(), corpo = { sito: sito, sezione: 'prezzi', prezzi: {} };
            if (v.offerta === '') return;                    /* sta ancora scrivendo il prezzo in offerta */
            corpo.prezzi[id] = v;
            chiama('sito-bozza', corpo, { resta: true }).then(function () { err.hidden = true; A.salvato(); accendi(true); }, function (x) { err.textContent = x.message; err.hidden = false; });
          }, 900);
          $$('input', sez).forEach(function (i) { i.addEventListener('input', salva.tra); i.addEventListener('change', salva.ora); });
          $$('[data-nuova-leva]', sez).forEach(function (l) {
            l.addEventListener('click', function (ev) {
              ev.stopPropagation();
              var acceso = A.giraLeva(l);
              if (l.getAttribute('data-nuova-leva') === 'offerta') { zona.hidden = !acceso; if (acceso) { $('[data-pz="offerta"]', sez).focus(); return; } }
              salva.tra(); salva.ora();
            });
          });
        });
      });
    } };

    /* ---------- un elenco: domande, servizi, prodotti… ---------- */
    S.elenco = { titolo: 'Elenco', voce: 'siti', interna: 'siti', disegna: function (param) {
      var p = String(param).split('/'), sito = sitoValido(p[0]);
      S.elenco.interna = 'modifica/' + sito;
      return leggi('sito-stato', { sito: sito }).then(function (st) {
        var def = st.elenchi.filter(function (x) { return x.id === p[1]; })[0];
        if (!def) { vista.innerHTML = '<p class="g-vuoto">Questo elenco non c’è più.</p>'; return; }
        A.imposta(def.nome, true);
        var voci = JSON.parse(JSON.stringify(def.voci)), aperta = null, primo = def.campi[0] || { chiave: 'titolo' }, campi = {};
        def.campi.forEach(function (c) { campi[c.chiave] = c; });
        var accendi = barraPubblica(sito, { elenchi: [def.id] }, def.inBozza);
        var salva = conRitardo(function () {
          chiama('sito-bozza', { sito: sito, sezione: 'elenco/' + def.id, elenco: { id: def.id, voci: voci } }, { resta: true }).then(function () { A.salvato(); accendi(true); }, function (x) { A.mostraErrore(x.message); });
        });
        function titoloVoce(v) { var t = v[primo.chiave]; return t && typeof t === 'string' ? t : 'Senza titolo'; }
        function disegna() {
          var html = staiModificando(st) + (def.spiegazione ? '<p class="g-testo">' + e(def.spiegazione) + '</p>' : '');
          if (!voci.length) html += '<p class="g-vuoto">Qui non c’è ancora niente. Tocca il pulsante qui sotto per aggiungere la prima ' + e(def.voce) + '.</p>';
          html += '<ol class="g-lista g-elenco">' + voci.map(function (v, i) {
            var visibile = v.visibile !== false;
            return '<li class="g-scheda' + (visibile ? '' : ' g-nascosta') + '" data-i="' + i + '"><p class="g-da">' + (i + 1) + ' di ' + voci.length + (visibile ? '' : ' · nascosta') + '</p><p class="g-nome">' + e(titoloVoce(v)) + '</p>' +
              (aperta === i
                ? '<div data-campi>' + def.campi.map(function (c) { return campoHtml(c, v[c.chiave], c.chiave); }).join('') + '</div>' +
                  A.leva('visibile', 'Visibile sul sito', visibile, 'Sì, si vede', 'No, è nascosta (non è cancellata)') +
                  '<div class="g-due"><button class="g-btn g-btn-chiaro" type="button" data-su' + (i === 0 ? ' disabled' : '') + '>' + A.ico('su') + 'Sposta su</button>' +
                  '<button class="g-btn g-btn-chiaro" type="button" data-giu' + (i === voci.length - 1 ? ' disabled' : '') + '>' + A.ico('giu') + 'Sposta giù</button></div>' +
                  '<div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-chiudi-voce>' + A.ico('si') + 'Ho finito</button>' +
                  '<button class="g-btn g-btn-rosso" type="button" data-elimina>' + A.ico('cestino') + 'Elimina</button></div>'
                : '<div class="g-pulsanti"><button class="g-btn g-btn-chiaro" type="button" data-apri-voce>' + A.ico('matita') + 'Modifica</button></div>') + '</li>';
          }).join('') + '</ol>';
          html += voci.length < def.max ? '<div class="g-pulsanti"><button class="g-btn g-btn-primario" type="button" data-aggiungi>' + A.ico('piu') + 'Aggiungi una ' + e(def.voce) + '</button></div>'
            : '<p class="g-nota">Qui ci stanno al massimo ' + def.max + ' voci: per aggiungerne una, prima eliminane un’altra.</p>';
          html += '<p class="g-nota">Quello che elimini resta 30 giorni nel cestino.</p>';
          vista.innerHTML = html;
          if (aperta !== null) {
            var li = $('[data-i="' + aperta + '"]', vista), valori = voci[aperta];
            ascoltaCampi($('[data-campi]', li), campi, valori, function (nome, valore, ora) {
              if (nome === primo.chiave) $('.g-nome', li).textContent = titoloVoce(valori);
              salva.tra(); if (ora) salva.ora();
            });
          }
        }
        disegna();
        vista.onclick = function (ev) {
          var li = ev.target.closest('[data-i]'), i = li ? +li.getAttribute('data-i') : -1, b;
          if (ev.target.closest('[data-aggiungi]')) {
            var nuova = { id: '', visibile: true };
            def.campi.forEach(function (c) { nuova[c.chiave] = c.tipo === 'interruttore' ? false : c.tipo === 'foto' ? null : ''; });
            voci.push(nuova); aperta = voci.length - 1; disegna();
            var primoCampo = $('[data-i="' + aperta + '"] [data-valore]', vista);
            if (primoCampo) primoCampo.focus();
            return;
          }
          if (i < 0) return;
          if (ev.target.closest('[data-apri-voce]')) { aperta = i; disegna(); $('[data-i="' + i + '"]', vista).scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); return; }
          if (ev.target.closest('[data-chiudi-voce]')) { aperta = null; salva.ora(); disegna(); return; }
          if ((b = ev.target.closest('[data-nuova-leva="visibile"]'))) { ev.stopPropagation(); voci[i].visibile = A.giraLeva(b); salva.tra(); salva.ora(); return; }
          if (ev.target.closest('[data-su]') && i > 0) { voci.splice(i - 1, 0, voci.splice(i, 1)[0]); aperta = i - 1; A.vibra(); salva.tra(); disegna(); return; }
          if (ev.target.closest('[data-giu]') && i < voci.length - 1) { voci.splice(i + 1, 0, voci.splice(i, 1)[0]); aperta = i + 1; A.vibra(); salva.tra(); disegna(); return; }
          if (ev.target.closest('[data-elimina]')) {
            A.chiedi('Elimino “' + titoloVoce(voci[i]) + '”?', 'Sparisce dal sito quando pubblichi. Resta 30 giorni nel cestino, da dove puoi recuperarla.', 'Sì, elimina la ' + def.voce, 'g-btn-rosso').then(function (si) {
              if (!si) return;
              voci.splice(i, 1); aperta = null; salva.tra(); salva.ora(); disegna();
            });
          }
        };
      });
    } };
    /* il gestore dell'elenco vale solo dentro la sua schermata */
    var primaSiti = A.primaSiti;
    A.primaSiti = function () { vista.onclick = null; primaSiti(); };

    /* ---------- versioni precedenti ---------- */
    S.versioni = { titolo: 'Versioni precedenti', voce: 'siti', interna: 'siti', disegna: function (quale) {
      var sito = sitoValido(quale);
      S.versioni.interna = 'modifica/' + sito;
      return leggi('versioni', { sito: sito }).then(function (d) {
        vista.innerHTML = '<p class="g-testo">Ogni volta che pubblichi, tengo da parte com’era prima. Se sbagli, lo rimetti con un tocco.</p>' +
          (d.versioni.length ? '<ul class="g-lista" style="margin-top:16px">' + d.versioni.map(function (v) {
            return '<li class="g-scheda"><p class="g-da">' + e(v.cosa) + ' · ' + e(A.quandoFa(v.quando)) + (v.autore ? ' · ' + e(v.autore) : '') + '</p><p class="g-quando">' + e(v.riepilogo || 'Com’era prima di questa pubblicazione') + '</p>' +
              '<div class="g-pulsanti"><button class="g-btn g-btn-chiaro" type="button" data-ripristina="' + v.id + '">Ripristina questa versione</button></div></li>';
          }).join('') + '</ul>' : '<p class="g-vuoto">Ancora nessuna versione: compaiono qui dopo la prima pubblicazione.</p>');
        $$('[data-ripristina]', vista).forEach(function (b) {
          b.addEventListener('click', function () {
            A.chiedi('Rimetto questa versione?', 'Il sito ' + NOMI[sito] + ' torna com’era in quel momento. Quello che c’è adesso resta tra le versioni.', 'Sì, ripristina questa versione').then(function (si) {
              if (si) chiama('sito-ripristina', { id: +b.getAttribute('data-ripristina') }).then(function () { A.mostraFatto('Il sito è tornato com’era.', 'Ripristinato'); A.ridisegna(); }, function (x) { A.mostraErrore(x.message); });
            });
          });
        });
      });
    } };
  });
})();
