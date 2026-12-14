/* =============================================================
   BAGNARINO COWORKING — richiesta di un posto
   Tre passi sulla stessa pagina: formula → giorno e fascia → dati.
   Il riepilogo e il prezzo restano sempre in vista.

   Il coworking lavora solo su prenotazione: il modulo manda una
   RICHIESTA. Il posto è del cliente quando la titolare conferma
   (arriva un'email). Per questo la schermata finale dice
   "Richiesta ricevuta", mai "Prenotazione confermata".

   Modalità:
   - REALE: se /api/disponibilita risponde, i posti sono veri e la
     richiesta va a /api/prenota.
   - DIMOSTRATIVA: altrimenti posti finti ma realistici; alla fine
     la richiesta non viene salvata e si propone di inviarla su
     WhatsApp, così nessun cliente vero va perso.
   ============================================================= */
(function () {
  'use strict';
  var B = window.BGN;
  if (!B || !document.querySelector('[data-modulo]')) return;
  var C = B.cfg, $ = B.$, $$ = B.$$;
  /* BGN_T(chiave, testo di partenza): i testi che la titolare può cambiare dall'app */
  var BGN_T = window.BGN_T;

  var stato = { pacchetto: null, data: null, fascia: null, liberi: {}, fasce: {}, reale: false, sceltoGiornoUnaVolta: false };
  var modulo = $('[data-modulo]');
  var FASCE = (C.fasce || []).map(function (f) { return f.id; });

  /* ---------- utilità date ---------- */
  function oggi() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function aggiungiGiorni(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function aggiungiMesi(d, n) { var x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
  function maiuscola(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function dataLunga(s) { return B.data(B.daIso(s), 'lungo'); }
  function fineMese(s) { return aggiungiGiorni(aggiungiMesi(B.daIso(s), 1), -1); }

  /* la fascia si sceglie solo per la formula "Giornata" */
  function conFascia(p) { return !!p && p.id === 'giornata'; }
  function nomeFascia(id) { var f = B.fascia(id); return f ? f.nome : ''; }
  function etichettaGiorno(p) {
    if (!p) return BGN_T('prenota.riepilogo.giorno', 'Giorno');
    if (p.id === 'carnet') return BGN_T('prenota.riepilogo.primo_ingresso', 'Primo ingresso');
    return p.tipoData === 'inizio' ? BGN_T('prenota.riepilogo.periodo', 'Periodo') : BGN_T('prenota.riepilogo.giorno', 'Giorno');
  }

  /* =============================================================
     PASSO 1 — formula
     ============================================================= */
  var opzioni = $('[data-opzioni]');
  opzioni.innerHTML = C.listino.map(function (p) {
    return '<label class="opzione opzione-' + p.id + '">' +
      '<input type="radio" name="pacchetto" value="' + p.id + '">' +
      '<span class="opzione-corpo">' +
        (p.etichetta ? '<span class="opzione-etichetta">' + p.etichetta + '</span>' : '') +
        '<span class="opzione-spunta" aria-hidden="true"><svg class="ico"><use href="#i-check"/></svg></span>' +
        '<span class="opzione-nome">' + p.nome + '</span>' +
        '<span class="opzione-nota">' + p.nota + '</span>' +
        '<span class="opzione-prezzo">' + B.euro(p.prezzo) + '<small>' + p.unita + '</small></span>' +
        (p.perChi ? '<span class="opzione-per">' + p.perChi + '</span>' : '') +
      '</span></label>';
  }).join('');

  function scegliPacchetto(id, scorri) {
    var p = B.pacchetto(id);
    if (!p) return;
    stato.pacchetto = p;
    /* carnet e mensili valgono per la giornata intera */
    stato.fascia = conFascia(p) ? (stato.fasciaScelta || null) : 'giornata';
    var r = $('input[value="' + id + '"]', opzioni);
    if (r) r.checked = true;
    $('[data-etichetta-data]').textContent = conFascia(p) ? BGN_T('prenota.passo2.titolo_fascia', 'Scegli giorno e fascia') : p.etichettaData;
    /* il passo 1 si chiude in una riga: meno scroll, focus sul giorno */
    opzioni.hidden = true;
    $('[data-sintesi="1"]').hidden = false;
    $('[data-sintesi-testo]').textContent = p.nome + ' · ' + B.euro(p.prezzo);
    $('[data-blocco="1"]').classList.add('completo');
    $('[data-blocco="1"]').setAttribute('data-piano', id);
    disegnaGiorni();
    disegnaFasce();
    aggiornaInfoGiorno();
    aggiorna();
    if (scorri) vaiA(2);
    /* motore attivo: i posti dipendono dalla formula (un mese chiede
       posti liberi per tutto il periodo) */
    if (stato.reale) caricaDisponibilita();
    controllaVantaggi();
  }
  opzioni.addEventListener('change', function (e) {
    if (e.target.name === 'pacchetto') scegliPacchetto(e.target.value, true);
  });
  $('[data-cambia="1"]').addEventListener('click', function () {
    document.documentElement.classList.remove('con-pacchetto');
    opzioni.hidden = false;
    $('[data-sintesi="1"]').hidden = true;
    $('[data-blocco="1"]').classList.remove('completo');
    var r = $('input:checked', opzioni) || $('input', opzioni);
    if (r) r.focus();
  });

  /* =============================================================
     PASSO 2 — giorno e fascia
     ============================================================= */
  var griglia = $('[data-giorni]');
  var inizio = oggi();
  /* giorni mostrati: almeno quelli prenotabili, fino a 5 settimane intere */
  var giorni = Math.max(C.giorniPrenotabili || 28, 35 - (inizio.getDay() + 6) % 7);

  /* stato di una fascia in un giorno: liberi = posti, nd = non disponibile */
  function statoFascia(s, id) {
    var f = stato.fasce[s];
    if (!f) return { liberi: null, nd: false };
    return { liberi: f[id] || 0, nd: (f.nd || []).indexOf(id) !== -1 };
  }
  /* posti liberi del giorno per la formula scelta */
  function liberiGiorno(s) {
    var p = stato.pacchetto, f = stato.fasce[s];
    if (p && !conFascia(p) && p.id !== 'carnet') return stato.liberi[s];           /* mensili: tutto il periodo */
    if (!f) return stato.liberi[s];
    return p && p.id === 'carnet' ? f.giornata : Math.max(f.mattina || 0, f.pomeriggio || 0, f.giornata || 0);
  }
  /* tutte le fasce utili a questa formula sono "non disponibili"? */
  function giornoNonDisponibile(s) {
    var p = stato.pacchetto, f = stato.fasce[s];
    if (!f) return false;
    var nd = f.nd || [];
    if (p && !conFascia(p)) return nd.indexOf('giornata') !== -1;
    return FASCE.every(function (id) { return nd.indexOf(id) !== -1; });
  }

  function statoGiorno(d) {
    var s = B.iso(d), liberi = liberiGiorno(s);
    /* chiuso dalla titolare o non più richiedibile per oggi: sempre la stessa etichetta */
    if (!B.aperto(d) || giornoNonDisponibile(s) || (s === B.iso(oggi()) && !B.oggiPrenotabile())) {
      return { attivo: false, classe: 'stato-chiuso', testo: BGN_T('prenota.passo2.legenda_chiuso', 'Non disponibile'), aria: 'non disponibile' };
    }
    if (liberi == null) return { attivo: true, classe: 'stato-chiuso', testo: '…', aria: 'disponibilità in caricamento' };
    if (liberi <= 0) return { attivo: false, classe: 'stato-pieno', testo: BGN_T('prenota.passo2.legenda_completo', 'Completo'), aria: 'completo' };
    if (liberi <= 2) return { attivo: true, classe: 'stato-pochi', testo: liberi === 1 ? BGN_T('prenota.passo2.stato_ultimo', 'Ultimo posto') : BGN_T('prenota.passo2.stato_ultimi', 'Ultimi {numero}', { numero: liberi }), aria: liberi === 1 ? 'un solo posto libero' : liberi + ' posti liberi, ultimi' };
    return { attivo: true, classe: 'stato-ok', testo: BGN_T('prenota.passo2.stato_liberi', '{numero} liberi', { numero: liberi }), aria: liberi + ' posti liberi' };
  }

  var NOMI_GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
  function disegnaGiorni() {
    var tot = Math.min(C.postazioni || 6, 12), mesi = [], corrente = null;
    for (var i = 0; i < giorni; i++) {
      var d = aggiungiGiorni(inizio, i), chiave = d.getFullYear() + '-' + d.getMonth();
      if (!corrente || corrente.chiave !== chiave) { corrente = { chiave: chiave, data: d, giorni: [] }; mesi.push(corrente); }
      corrente.giorni.push({ d: d, primo: i === 0 });
    }
    var html = '<div class="mesi">' + mesi.map(function (m) {
      var titolo = maiuscola(m.data.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }));
      var out = '<div class="mese"><p class="mese-titolo">' + titolo + '</p><div class="mese-griglia">' +
        NOMI_GIORNI.map(function (g) { return '<span class="giorno-intestazione" aria-hidden="true">' + g + '</span>'; }).join('');
      for (var v = 0; v < (m.data.getDay() + 6) % 7; v++) out += '<span class="giorno-vuoto" aria-hidden="true"></span>';
      m.giorni.forEach(function (g) {
        var d = g.d, s = B.iso(d), st = statoGiorno(d), liberi = liberiGiorno(s), scelto = stato.data === s, pallini = '';
        if (st.classe === 'stato-ok' || st.classe === 'stato-pochi' || st.classe === 'stato-pieno') {
          for (var n = 1; n <= tot; n++) pallini += '<i' + (liberi != null && n <= liberi ? ' class="l"' : '') + '></i>';
        }
        out += '<button type="button" class="giorno ' + st.classe + (scelto ? ' scelto' : '') + (g.primo ? ' oggi' : '') + '" data-data="' + s + '"' +
          (st.attivo ? '' : ' disabled') + ' role="radio" aria-checked="' + scelto + '"' +
          ' aria-label="' + B.data(d, 'lungo') + ', ' + st.aria + '">' +
          '<span class="giorno-sett">' + d.toLocaleDateString('it-IT', { weekday: 'short' }).replace('.', '') + '</span>' +
          '<span class="giorno-num">' + d.getDate() + '</span>' +
          '<span class="giorno-posti" aria-hidden="true">' + pallini + '</span>' +
          '<span class="giorno-stato">' + st.testo + '</span>' +
          '</button>';
      });
      return out + '</div></div>';
    }).join('') + '</div>';
    griglia.innerHTML = html;
  }

  /* ---------- le tre fasce del giorno scelto ---------- */
  var zonaFasce = $('[data-fasce-zona]'), boxFasce = $('[data-fasce]');
  function disegnaFasce() {
    var mostra = conFascia(stato.pacchetto) && !!stato.data;
    zonaFasce.hidden = !mostra;
    if (!mostra) return;
    /* la fascia scelta non è più disponibile in questo giorno: si riparte */
    if (stato.fascia) { var sc = statoFascia(stato.data, stato.fascia); if (sc.nd || sc.liberi === 0) { stato.fascia = null; stato.fasciaScelta = null; } }
    boxFasce.innerHTML = (C.fasce || []).map(function (f) {
      var st = statoFascia(stato.data, f.id), scelta = stato.fascia === f.id;
      var ok = !st.nd && st.liberi !== 0;
      var nota = st.nd ? BGN_T('prenota.passo2.legenda_chiuso', 'Non disponibile') : st.liberi === 0 ? BGN_T('prenota.passo2.legenda_completo', 'Completo') : B.euro(B.prezzoFascia(f.id));
      return '<button type="button" class="fascia' + (scelta ? ' scelta' : '') + (ok ? '' : ' fascia-no') + '" data-fascia="' + f.id + '"' +
        (ok ? '' : ' disabled') + ' role="radio" aria-checked="' + scelta + '">' +
        '<span class="fascia-nome">' + f.nome + '</span><span class="fascia-nota">' + nota + '</span></button>';
    }).join('');
  }
  boxFasce.addEventListener('click', function (e) {
    var b = e.target.closest('.fascia');
    if (!b || b.disabled) return;
    stato.fascia = stato.fasciaScelta = b.getAttribute('data-fascia');
    $('[data-errore-fascia]').style.display = 'none';
    disegnaFasce();
    aggiornaSintesiGiorno();
    aggiornaInfoGiorno();
    aggiorna();
    controllaVantaggi();
    if (!stato.sceltaFasciaUnaVolta) { stato.sceltaFasciaUnaVolta = true; vaiA(3); }
  });

  /* il giorno scelto chiude il calendario in una riga, "Cambia giorno" lo riapre */
  function aggiornaSintesiGiorno() {
    if (!stato.data) return;
    $('[data-sintesi-giorno]').textContent = maiuscola(B.data(B.daIso(stato.data), 'lungo')) +
      (conFascia(stato.pacchetto) && stato.fascia ? ' · ' + nomeFascia(stato.fascia) : '');
    $('[data-blocco="2"]').classList.toggle('completo', !!stato.data && !!stato.fascia);
  }
  function chiudiCalendario() {
    if (!stato.data) return;
    $('[data-blocco="2"]').classList.add('chiuso');
    $('[data-sintesi="2"]').hidden = false;
    aggiornaSintesiGiorno();
  }
  function apriCalendario() {
    $('[data-blocco="2"]').classList.remove('chiuso');
    $('[data-sintesi="2"]').hidden = true;
  }
  function scegliGiorno(s, scorri) {
    var d = B.daIso(s);
    if (!statoGiorno(d).attivo) return false;
    stato.data = s;
    $$('.giorno', griglia).forEach(function (b) {
      var si = b.getAttribute('data-data') === s;
      b.classList.toggle('scelto', si);
      b.setAttribute('aria-checked', si);
    });
    $('[data-errore-giorno]').style.display = 'none';
    disegnaFasce();
    aggiornaInfoGiorno();
    aggiorna();
    chiudiCalendario();
    if (scorri && !stato.sceltoGiornoUnaVolta) { stato.sceltoGiornoUnaVolta = true; vaiA(2); }
    controllaVantaggi();
    return true;
  }
  $('[data-cambia="2"]').addEventListener('click', function () {
    apriCalendario();
    var sc = $('.giorno.scelto', griglia) || $('.giorno:not(:disabled)', griglia);
    if (sc) sc.focus();
  });
  griglia.addEventListener('click', function (e) {
    var b = e.target.closest('.giorno');
    if (b && !b.disabled) scegliGiorno(b.getAttribute('data-data'), true);
  });
  /* frecce da tastiera tra i giorni disponibili */
  griglia.addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) === -1) return;
    var attivi = $$('.giorno:not(:disabled)', griglia), i = attivi.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    var passo = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' ? 7 : -7;
    var prossimo = attivi[Math.max(0, Math.min(attivi.length - 1, i + passo))];
    prossimo.focus();
  });

  function aggiornaInfoGiorno() {
    var info = $('[data-giorno-info]'), p = stato.pacchetto, s = stato.data;
    if (!s) { info.innerHTML = ''; return; }
    var d = B.daIso(s), testo;
    if (!p || p.id === 'giornata') {
      testo = BGN_T('prenota.passo2.info_giornata', '{giorno}. Ti confermiamo la disponibilità in breve tempo.',
        { giorno: '<strong>' + maiuscola(B.data(d, 'lungo')) + (stato.fascia ? ', ' + nomeFascia(stato.fascia).toLowerCase() : '') + '</strong>' });
    } else if (p.id === 'carnet') {
      var resto = C.carnet.ingressi - 1;
      testo = BGN_T('prenota.passo2.info_carnet', 'Primo ingresso {giorno}. Gli altri {numero} li richiedi quando vuoi, entro il {scadenza}.',
        { giorno: '<strong>' + B.data(d, 'lungo') + '</strong>', numero: resto,
          scadenza: aggiungiMesi(d, C.carnet.validitaMesi).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) });
    } else {
      testo = BGN_T('prenota.passo2.info_mese', 'Dal {inizio} al {fine}, tutti i giorni su prenotazione.',
        { inizio: '<strong>' + B.data(d, 'lungo') + '</strong>', fine: '<strong>' + B.data(fineMese(s), 'lungo') + '</strong>' });
    }
    info.innerHTML = testo;
  }

  /* =============================================================
     Riepilogo, indicatore, barra mobile
     ============================================================= */
  /* con giornata omaggio o carnet attivo la giornata intera non si paga */
  function prezzoAttuale() {
    var p = stato.pacchetto, v = stato.vantaggi;
    if (!p) return null;
    if (p.id !== 'giornata') return p.prezzo;
    if (stato.fascia && stato.fascia !== 'giornata') return B.prezzoFascia(stato.fascia);
    if (v && stato.fascia === 'giornata') {
      var omaggio = $('#usa_omaggio');
      if (v.omaggi > 0 && omaggio && omaggio.checked) return 0;
      if (v.carnet) return 0;
    }
    return p.prezzo;
  }
  function aggiorna() {
    var p = stato.pacchetto, s = stato.data, prezzo = prezzoAttuale(), serveFascia = conFascia(p);
    $('[data-r-formula]').textContent = p ? p.nome : '—';
    $('[data-r-etichetta-giorno]').textContent = etichettaGiorno(p);
    $('[data-r-giorno]').textContent = s ? (p && p.tipoData === 'inizio' && p.id !== 'carnet'
      ? B.data(B.daIso(s), 'breve') + ' → ' + B.data(fineMese(s), 'breve')
      : maiuscola(B.data(B.daIso(s), 'lungo'))) : BGN_T('prenota.riepilogo.da_scegliere', 'da scegliere');
    $('[data-r-fascia-riga]').hidden = !serveFascia;
    $('[data-r-fascia]').textContent = stato.fascia && serveFascia ? nomeFascia(stato.fascia) : BGN_T('prenota.riepilogo.da_scegliere', 'da scegliere');
    $('[data-r-totale]').textContent = p ? B.euro(prezzo) : '—';

    var passo = !p ? 1 : (!s || !stato.fascia) ? 2 : 3;
    $$('[data-indicatore]').forEach(function (li) {
      var n = +li.getAttribute('data-indicatore');
      li.classList.toggle('fatto', n < passo);
      li.classList.toggle('attivo', n === passo);
      if (n === passo) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });

    $('[data-b-totale]').textContent = p ? B.euro(prezzo) : BGN_T('prenota.barra.da', 'da {prezzo}', { prezzo: B.euro(Math.min(C.prezzoMezzaGiornata, Math.min.apply(null, C.listino.map(function (x) { return x.prezzo; })))) });
    $('[data-b-testo]').textContent = !p ? BGN_T('prenota.barra.formula', 'Scegli la formula') : p.nome + (s ? ' · ' + B.data(B.daIso(s), 'breve') : '') +
      (s && serveFascia && stato.fascia ? ' · ' + nomeFascia(stato.fascia).toLowerCase() : '');
    $('[data-b-avanti]').textContent = !p ? BGN_T('prenota.barra.inizia', 'Inizia') : !s ? BGN_T('prenota.barra.giorno', 'Scegli il giorno') : !stato.fascia ? BGN_T('prenota.barra.fascia', 'Scegli la fascia') : BGN_T('prenota.barra.richiedi', 'Richiedi');
  }
  $('[data-b-avanti]').addEventListener('click', function () {
    if (!stato.pacchetto) return vaiA(1);
    if (!stato.data || !stato.fascia) return vaiA(2);
    if (modulo.requestSubmit) modulo.requestSubmit(); else $('[data-invia]').click();
  });

  function vaiA(n) {
    var el = $('[data-blocco="' + n + '"]');
    if (!el) return;
    var ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var y = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: y, behavior: ridotto ? 'auto' : 'smooth' });
  }

  /* =============================================================
     PASSO 3 — dati e validazione
     ============================================================= */
  var REGOLE = {
    nome: function (v) { return v.trim().length >= 2; },
    cognome: function (v) { return v.trim().length >= 2; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
    telefono: function (v) { var n = v.replace(/[\s().\/-]/g, '').replace(/^(\+|00)39/, ''); return /^\d{8,11}$/.test(n); },
    piva_cf: function (v) { v = v.trim(); return v === '' || /^\d{11}$/.test(v) || /^[A-Za-z0-9]{16}$/.test(v); },
    privacy: function (_, el) { return el.checked; }
  };
  function controlla(nome) {
    var el = modulo.elements[nome], box = $('[data-campo="' + nome + '"]');
    if (!el || !box) return true;
    var ok = REGOLE[nome](el.value || '', el);
    box.classList.toggle('errore', !ok);
    box.classList.toggle('valido', ok && el.type !== 'checkbox' && el.value.trim() !== '');
    el.setAttribute('aria-invalid', !ok);
    return ok;
  }
  Object.keys(REGOLE).forEach(function (nome) {
    var el = modulo.elements[nome];
    if (!el) return;
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') controlla(nome); });
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () {
      if ($('[data-campo="' + nome + '"]').classList.contains('errore')) controlla(nome);
    });
  });

  /* Giornate omaggio e carnet: si chiedono al server quando email e
     telefono sono validi. Il server risponde solo se combaciano.
     Valgono per la giornata intera. */
  var boxVantaggi = $('[data-vantaggi]'), ultimaChiave = '';
  function controllaVantaggi() {
    if (!boxVantaggi) return;
    var f = modulo.elements, p = stato.pacchetto;
    var ok = stato.reale && p && p.id === 'giornata' && stato.fascia === 'giornata' && REGOLE.email(f.email.value) && REGOLE.telefono(f.telefono.value);
    if (!ok) { stato.vantaggi = null; ultimaChiave = ''; boxVantaggi.hidden = true; aggiorna(); return; }
    var chiave = f.email.value.trim().toLowerCase() + '|' + f.telefono.value + '|' + (stato.data || '');
    if (chiave === ultimaChiave) return;
    ultimaChiave = chiave;
    B.chiamaApi(C.api.vantaggi, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: f.email.value.trim(), telefono: f.telefono.value, data: stato.data }) })
      .then(function (v) {
        stato.vantaggi = (v.omaggi > 0 || v.carnet) ? v : null;
        if (!stato.vantaggi) { boxVantaggi.hidden = true; aggiorna(); return; }
        boxVantaggi.innerHTML = v.omaggi > 0
          ? '<label class="spunta" for="usa_omaggio"><input type="checkbox" id="usa_omaggio" checked>' +
            '<span><strong>Hai una giornata in regalo</strong> con la Bagnarino Card. Vuoi usarla adesso?</span></label>'
          : '<p><strong>Questa giornata la scaliamo dal tuo carnet</strong>: dopo ti resteranno ' + (v.carnet.residui - 1) + ' ingressi. Niente da pagare.</p>';
        boxVantaggi.hidden = false;
        var o = $('#usa_omaggio');
        if (o) o.addEventListener('change', aggiorna);
        aggiorna();
      }).catch(function () { stato.vantaggi = null; boxVantaggi.hidden = true; });
  }
  ['email', 'telefono'].forEach(function (n) { modulo.elements[n].addEventListener('blur', controllaVantaggi); });

  var erroreGenerale = $('[data-errore-generale]');
  function mostraErrore(html) { erroreGenerale.innerHTML = html; erroreGenerale.classList.add('visibile'); }

  modulo.addEventListener('submit', function (e) {
    e.preventDefault();
    erroreGenerale.classList.remove('visibile');
    if (!stato.pacchetto) { vaiA(1); return; }
    if (!stato.data) { apriCalendario(); $('[data-errore-giorno]').style.display = 'block'; vaiA(2); return; }
    if (!stato.fascia) { $('[data-errore-fascia]').style.display = 'block'; vaiA(2); return; }
    var primoErrore = null;
    Object.keys(REGOLE).forEach(function (n) { if (!controlla(n) && !primoErrore) primoErrore = modulo.elements[n]; });
    if (primoErrore) { primoErrore.focus(); return; }
    invia();
  });

  /* =============================================================
     Invio
     ============================================================= */
  function codiceDemo() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = '';
    for (var i = 0; i < 4; i++) c += a.charAt(Math.floor(Math.random() * a.length));
    return 'BGN-' + c;
  }
  var idEvento = 'bgn-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function datiModulo() {
    var f = modulo.elements;
    return {
      pacchetto: stato.pacchetto.id,
      data: stato.data,
      fascia: stato.fascia,
      nome: f.nome.value.trim(),
      cognome: f.cognome.value.trim(),
      email: f.email.value.trim().toLowerCase(),
      telefono: f.telefono.value.trim(),
      piva_cf: f.piva_cf.value.trim().toUpperCase(),
      note: f.note.value.trim(),
      consenso_privacy: f.privacy.checked,
      consenso_marketing: f.marketing.checked,
      origine: B.origine(),
      usa_omaggio: !!($('#usa_omaggio') && $('#usa_omaggio').checked && stato.vantaggi && stato.vantaggi.omaggi > 0),
      consenso_misurazione: B.consensoMisurazione(),
      event_id: idEvento,
      sito_web: f.sito_web.value   /* trappola anti-spam: deve restare vuoto */
    };
  }

  function invia() {
    var bottone = $('[data-invia]'), testoBottone = bottone.innerHTML;
    bottone.disabled = true;
    bottone.textContent = BGN_T('prenota.invio.attesa', 'Invio in corso…');
    var dati = datiModulo();

    var richiesta = stato.reale
      ? B.chiamaApi(C.api.prenota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dati) })
      : new Promise(function (ok) { setTimeout(function () { ok({ codice: codiceDemo(), demo: true }); }, 500); });

    richiesta.then(function (r) {
      mostraSuccesso(dati, r);
    }).catch(function (err) {
      bottone.disabled = false;
      bottone.innerHTML = testoBottone;
      var wa = '<a href="' + B.linkWa('giorno', { giorno: dataLunga(dati.data) }) + '" target="_blank" rel="noopener">' + BGN_T('prenota.invio.errore_whatsapp', 'scrivici su WhatsApp') + '</a>';
      var codice = err && err.dati && err.dati.errore;
      if (err && (err.stato === 409 && codice === 'POSTO_ESAURITO' || codice === 'DATA')) {
        /* il posto è stato preso nel frattempo, o quel momento non è più disponibile: si ricaricano i posti */
        mostraErrore(codice === 'DATA'
          ? BGN_T('prenota.invio.errore_data', 'In quel momento lo spazio non è disponibile. Scegline un altro qui sopra oppure {whatsapp}.', { whatsapp: wa })
          : BGN_T('prenota.invio.errore_posto', 'Quel momento si è appena riempito. Scegline un altro qui sopra oppure {whatsapp}.', { whatsapp: wa }));
        stato.data = null; stato.fascia = conFascia(stato.pacchetto) ? null : 'giornata'; stato.fasciaScelta = null;
        apriCalendario(); disegnaFasce(); aggiorna();
        caricaDisponibilita().then(function () { vaiA(2); });
      } else {
        mostraErrore((err && err.dati && err.dati.messaggio) ||
          BGN_T('prenota.invio.errore', 'Non siamo riusciti a registrare la richiesta. Riprova tra un momento oppure {whatsapp}: ti rispondiamo in giornata.', { whatsapp: wa }));
      }
    });
  }

  /* =============================================================
     Richiesta ricevuta
     ============================================================= */
  function mostraSuccesso(dati, r) {
    var p = stato.pacchetto, demo = !!r.demo || !stato.reale;

    $('[data-modulo-zona]').hidden = true;
    $('[data-barra-flusso]').hidden = true;
    var box = $('[data-successo]');
    box.hidden = false;

    $('[data-codice]').textContent = r.codice;
    $('[data-s-formula]').textContent = p.nome;
    $('[data-s-etichetta-giorno]').textContent = etichettaGiorno(p);
    $('[data-s-giorno]').textContent = p.tipoData === 'inizio' && p.id !== 'carnet'
      ? B.data(B.daIso(dati.data), 'breve') + ' → ' + B.data(fineMese(dati.data), 'breve')
      : maiuscola(dataLunga(dati.data));
    $('[data-s-fascia-riga]').hidden = !conFascia(p);
    $('[data-s-fascia]').textContent = nomeFascia(dati.fascia);
    var prezzoFinale = r.prezzo != null ? r.prezzo / 100 : prezzoAttuale();
    $('[data-s-totale]').textContent = prezzoFinale === 0 ? BGN_T('prenota.ricevuta.gia_pagato', 'Niente: già pagato') : B.euro(prezzoFinale);

    if (demo) {
      $('[data-successo-titolo]').textContent = BGN_T('prenota.prova.titolo', 'Richiesta pronta, {nome}.', { nome: dati.nome });
      $('[data-successo-sotto]').textContent = BGN_T('prenota.prova.testo', 'Manca solo l’invio: un tocco e il messaggio parte già compilato.');
      $('[data-successo-demo]').hidden = false;
      var riepilogo = [
        'Codice: ' + r.codice,
        'Formula: ' + p.nome + ' (' + B.euro(prezzoFinale) + ')',
        etichettaGiorno(p) + ': ' + $('[data-s-giorno]').textContent + (conFascia(p) ? ', ' + nomeFascia(dati.fascia).toLowerCase() : ''),
        'Nome: ' + dati.nome + ' ' + dati.cognome,
        'Cellulare: ' + dati.telefono,
        'Email: ' + dati.email
      ];
      if (dati.piva_cf) riepilogo.push('Fattura a: ' + dati.piva_cf);
      if (dati.note) riepilogo.push('Note: ' + dati.note);
      $('[data-wa-conferma]').href = B.linkWa('conferma', { riepilogo: riepilogo.join('\n') });
      $('[data-wa-conferma]').target = '_blank';
      $('[data-wa-conferma]').rel = 'noopener';
    } else {
      /* il testo della schermata è già nella pagina: qui si aggiunge solo
         ciò che dipende dalla richiesta */
      var extra = '';
      if (r.omaggio) extra = BGN_T('prenota.ricevuta.omaggio', 'Questa giornata è in omaggio con la tua Bagnarino Card.');
      else if (r.carnet && p.id === 'giornata') extra = BGN_T('prenota.ricevuta.carnet', 'Con la conferma ti resteranno {numero} ingressi nel carnet.', { numero: r.carnet.residui });
      var nota = $('[data-successo-extra]');
      nota.textContent = extra; nota.hidden = !extra;
      var g = $('[data-gestisci]');
      /* il telefono ricorda la richiesta: la scheda "Le mie" la mostra subito,
         senza mettere l'email nell'indirizzo (che finirebbe nelle statistiche) */
      try { localStorage.setItem('bgn-ultima', JSON.stringify({ codice: r.codice, email: dati.email })); } catch (x) {}
      g.href = '/prenotazione';
      g.hidden = false;
    }
    var dom = $('[data-wa-domanda]');
    dom.href = B.linkWa('domanda', { codice: r.codice });
    dom.target = '_blank'; dom.rel = 'noopener';

    /* in modalità dimostrativa non è una richiesta vera: evento separato,
       così le campagne non imparano da richieste mai salvate */
    if (demo) B.traccia('prenotazione_demo', { value: prezzoFinale, item_id: p.id });
    else B.traccia('purchase', { value: prezzoFinale, currency: 'EUR', transaction_id: r.codice, item_id: p.id, event_id: dati.event_id });
    window.scrollTo(0, 0);
    box.focus({ preventScroll: true });
  }

  /* =============================================================
     Avvio
     ============================================================= */
  function caricaDisponibilita() {
    return B.disponibilita(inizio, giorni, stato.pacchetto && stato.pacchetto.id).then(function (r) {
      stato.reale = r.reale;
      stato.liberi = r.giorni;
      stato.fasce = r.fasce || {};
      /* il giorno scelto non è più disponibile con questa formula */
      if (stato.data && !statoGiorno(B.daIso(stato.data)).attivo) {
        stato.data = null; apriCalendario();
        if (conFascia(stato.pacchetto)) { stato.fascia = null; stato.fasciaScelta = null; }
        $('[data-blocco="2"]').classList.remove('completo');
      }
      $('[data-avviso-demo]').hidden = r.reale;
      disegnaGiorni();
      disegnaFasce();
      aggiornaSintesiGiorno();
      aggiornaInfoGiorno();
      aggiorna();
      return r;
    });
  }

  var q = new URLSearchParams(location.search);
  disegnaGiorni(); /* subito, con i posti "pieni di default": nessuna attesa visiva */
  if (B.pacchetto(q.get('pacchetto'))) scegliPacchetto(q.get('pacchetto'), false);
  aggiorna();
  B.traccia('begin_checkout', stato.pacchetto ? { item_id: stato.pacchetto.id, value: stato.pacchetto.prezzo, currency: 'EUR' } : {});

  caricaDisponibilita().then(function () {
    var dq = q.get('data');
    /* arrivo dalla home con il giorno già scelto: si va dritti alla fascia */
    if (dq && /^\d{4}-\d{2}-\d{2}$/.test(dq) && scegliGiorno(dq, false) && stato.pacchetto) {
      stato.sceltoGiornoUnaVolta = true;
      setTimeout(function () { vaiA(2); }, 150);
    } else if (location.hash === '#giorno' && stato.pacchetto) {
      /* arrivo dal link nell'email "scegli un altro momento": dritti al calendario */
      setTimeout(function () { vaiA(2); }, 150);
    }
  });
})();
