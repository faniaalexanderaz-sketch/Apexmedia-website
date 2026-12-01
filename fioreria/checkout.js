/* =============================================================
   ANTICA FIORERIA DEL CENTRO — checkout in-sito
   Extra → Consegna → Pagamento, tutto su questa pagina.

   Al server (api/create-checkout-session.js, api/ordine-contrassegno.js)
   si mandano SOLO articoli (slug + taglia + quantità, id degli extra),
   codice coupon e dati di consegna. Il totale mostrato qui è solo
   un'anteprima: quello vero lo calcola il server. Se il server dice
   di no (scorte, coupon, rete) il cliente vede il motivo e resta qui:
   nessuna pagina di "ordine completato" senza un ordine vero.
   ============================================================= */
(function () {
  'use strict';

  var cart = [];
  try { cart = JSON.parse(localStorage.getItem('afc-cart') || '[]'); } catch (e) { cart = []; }

  var COSTO_CONTRASSEGNO = typeof AFC_COSTO_CONTRASSEGNO !== 'undefined' ? AFC_COSTO_CONTRASSEGNO : 15;
  var SOGLIA_GRATIS = typeof AFC_SOGLIA_SPEDIZIONE_GRATIS !== 'undefined' ? AFC_SOGLIA_SPEDIZIONE_GRATIS : 99;
  var contrassegno = false;

  var elToast = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    elToast.textContent = msg;
    elToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { elToast.hidden = true; }, 2600);
  }

  function euro(n) {
    return '€ ' + (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ','));
  }
  function salva() { localStorage.setItem('afc-cart', JSON.stringify(cart)); }

  /* prezzi del carrello riallineati al catalogo attuale (il carrello può
     essere stato salvato giorni fa): l'anteprima resta uguale a ciò che
     poi calcola il server */
  if (typeof afcProdotto === 'function') {
    cart.forEach(function (r) {
      var idExtra = r.extra;
      if (!idExtra && !r.slug) {
        for (var k in AFC_EXTRA) if (AFC_EXTRA[k].nome === r.nome) idExtra = k;
        if (idExtra) r.extra = idExtra;
      }
      if (idExtra && AFC_EXTRA[idExtra]) { r.prezzo = afcPrezzoExtra(idExtra); r.qty = 1; return; }
      var p = r.slug ? afcProdotto(r.slug) : null;
      if (!p) return;
      if (!r.taglia) {
        var m = /\(([^)]+)\)\s*$/.exec(r.nome || '');
        var lista = p.taglie || AFC_TAGLIE;
        r.taglia = p.tagliaUnica ? 'U' : (m ? (lista.filter(function (t) { return t.nome === m[1] || t.id === m[1]; })[0] || {}).id : null);
      }
      var prezzo = afcPrezzoProdotto(p, r.taglia);
      if (prezzo != null) r.prezzo = prezzo;
    });
    salva();
  }

  /* carrello vuoto: invita a tornare allo shop */
  if (!cart.length) {
    document.getElementById('coVuoto').hidden = false;
    document.getElementById('sezExtra').hidden = true;
    document.getElementById('sezConsegna').hidden = true;
    document.getElementById('riep').hidden = true;
    return;
  }

  /* ---------- riepilogo ---------- */
  function coupon() {
    var code = localStorage.getItem('afc-coupon-attivo');
    if (!code || typeof AFC === 'undefined') return null;
    return AFC.couponValido(code);
  }
  /* spedizione assicurata: tariffa più alta tra gli articoli nel carrello
     (12€ S/M, 15€ L/XL, o una tariffa fissa per prodotti speciali come
     il bonsai) — un unico invio, si paga la tariffa più alta presente */
  function spedizioneCorrente() {
    if (!cart.length) return 0;
    return cart.reduce(function (max, r) { return Math.max(max, r.spedizione || 12); }, 0);
  }
  function totali() {
    var sub = cart.reduce(function (s, r) { return s + r.prezzo * r.qty; }, 0);
    var c = coupon();
    var pct = c ? c.pct : 0;
    // coupon arrotondato riga per riga, come fa il server
    var merceCent = cart.reduce(function (s, r) {
      return s + Math.round(r.prezzo * 100 * (100 - pct) / 100) * r.qty;
    }, 0);
    var sconto = Math.round(sub * 100 - merceCent) / 100;
    // col contrassegno la spedizione non si aggiunge: il sovrapprezzo fisso
    // la sostituisce. Spedizione gratis sopra la soglia (dopo il coupon),
    // solo per le tariffe normali 12/15 €
    var spedizione = contrassegno ? 0 : spedizioneCorrente();
    if (spedizione > 0 && spedizione <= 15 && merceCent / 100 >= SOGLIA_GRATIS) spedizione = 0;
    var extraContrassegno = contrassegno ? COSTO_CONTRASSEGNO : 0;
    return {
      sub: sub, coupon: c, sconto: sconto, spedizione: spedizione, contrassegno: extraContrassegno,
      tot: merceCent / 100 + spedizione + extraContrassegno
    };
  }
  function riepilogo() {
    var lista = document.getElementById('riepLista');
    lista.innerHTML = '';
    cart.forEach(function (r) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="riep-nome"></span><span>' + r.qty + ' × ' + euro(r.prezzo) + '</span>';
      li.querySelector('.riep-nome').textContent = r.nome;
      lista.appendChild(li);
    });
    var t = totali();
    var elSconto = document.getElementById('riepSconto');
    if (t.coupon) {
      elSconto.textContent = 'Coupon ' + t.coupon.codice + ': −' + t.coupon.pct + '% (' + euro(t.sconto) + ')';
      elSconto.hidden = false;
    } else {
      elSconto.hidden = true;
    }
    var elSped = document.getElementById('riepSpedizione');
    if (elSped) {
      elSped.hidden = !!contrassegno;
      if (!contrassegno) elSped.textContent = 'Spedizione assicurata: ' + (t.spedizione === 0 ? 'gratuita' : euro(t.spedizione));
    }
    var elContrassegno = document.getElementById('riepContrassegno');
    if (elContrassegno) {
      elContrassegno.textContent = 'Contrassegno alla consegna (spedizione inclusa): ' + euro(t.contrassegno);
      elContrassegno.hidden = !t.contrassegno;
    }
    document.getElementById('riepTot').textContent = euro(t.tot);
    document.getElementById('btnPagaTesto').textContent = contrassegno
      ? 'Conferma l\'ordine: ' + euro(t.tot) + ' alla consegna'
      : 'Paga ' + euro(t.tot);
  }
  riepilogo();

  /* ---------- metodo di pagamento: online (default) o contrassegno ---------- */
  var metodoOnline = document.getElementById('metodoOnline');
  var metodoContrassegno = document.getElementById('metodoContrassegno');
  var pagNoteOnline = document.getElementById('pagNoteOnline');
  var pagNoteContrassegno = document.getElementById('pagNoteContrassegno');

  function selezionaMetodo(cod) {
    contrassegno = cod;
    metodoOnline.classList.toggle('selezionato', !cod);
    metodoOnline.setAttribute('aria-checked', String(!cod));
    metodoContrassegno.classList.toggle('selezionato', cod);
    metodoContrassegno.setAttribute('aria-checked', String(cod));
    pagNoteOnline.hidden = cod;
    pagNoteContrassegno.hidden = !cod;
    riepilogo();
  }
  if (metodoOnline && metodoContrassegno) {
    metodoOnline.addEventListener('click', function () { selezionaMetodo(false); });
    metodoContrassegno.addEventListener('click', function () { selezionaMetodo(true); });
  }

  /* ---------- extra ----------
     id e prezzo dal catalogo condiviso (AFC_EXTRA in prodotti.js): il
     prezzo scritto nella pagina serve solo da segnaposto senza JS */
  document.querySelectorAll('.extra-card[data-extra-id]').forEach(function (card) {
    var id = card.getAttribute('data-extra-id');
    if (typeof AFC_EXTRA === 'undefined' || !AFC_EXTRA[id]) { card.hidden = true; return; }
    var nome = AFC_EXTRA[id].nome;
    var prezzo = afcPrezzoExtra(id);
    var elPrezzo = card.querySelector('.extra-prezzo');
    if (elPrezzo) elPrezzo.textContent = prezzo ? euro(prezzo) : 'In omaggio';
    var btn = card.querySelector('.extra-piu');

    function inCarrello() {
      return cart.some(function (r) { return r.extra === id || (!r.slug && r.nome === nome); });
    }
    function dipingi() {
      var dentro = inCarrello();
      card.classList.toggle('scelto', dentro);
      btn.textContent = dentro ? '✓' : '+';
      btn.setAttribute('aria-label', (dentro ? 'Rimuovi' : 'Aggiungi') + ' ' + nome.toLowerCase());
    }
    btn.addEventListener('click', function () {
      if (inCarrello()) {
        cart = cart.filter(function (r) { return !(r.extra === id || (!r.slug && r.nome === nome)); });
        toast('«' + nome + '» tolto dall\'ordine');
      } else {
        cart.push({ nome: nome, prezzo: prezzo, qty: 1, extra: id });
        toast('«' + nome + '» aggiunto all\'ordine ✓');
      }
      salva(); riepilogo(); dipingi();
    });
    dipingi();
  });

  /* ---------- consegna ---------- */
  var formConsegna = document.getElementById('formConsegna');
  var sezPag = document.getElementById('sezPagamento');
  var passoCon = document.getElementById('passoConsegna');
  var passoPag = document.getElementById('passoPagamento');

  /* data minima = tra due giorni: il corriere consegna in 48/72 ore */
  var oggi = new Date();
  var dataInput = document.getElementById('coData');
  function isoData(d) { return d.toISOString().slice(0, 10); }
  var minima = new Date(oggi);
  minima.setDate(minima.getDate() + 2);
  dataInput.min = isoData(minima);
  dataInput.value = isoData(minima);

  /* precompila per chi è già cliente */
  if (typeof AFC !== 'undefined' && AFC.utenteCorrente()) {
    var u = AFC.utenteCorrente();
    document.getElementById('coEmail').value = u.email || '';
    if (u.telefono) document.getElementById('coTel').value = u.telefono;
    if (u.indirizzi && u.indirizzi.length) {
      document.getElementById('coVia').value = u.indirizzi[0].via || '';
      document.getElementById('coCap').value = u.indirizzi[0].cap || '';
      document.getElementById('coCitta').value = u.indirizzi[0].citta || '';
    }
  }

  function segnaErrore(input, msg) {
    var err = input.closest('.field').querySelector('.field-err');
    if (msg) {
      input.classList.add('invalido');
      if (err) { err.textContent = msg; err.hidden = false; }
      return true;
    }
    input.classList.remove('invalido');
    if (err) err.hidden = true;
    return false;
  }

  var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };

  formConsegna.addEventListener('submit', function (e) {
    e.preventDefault();
    var errori = 0;
    var nome = document.getElementById('coNome');
    var tel = document.getElementById('coTel');
    var via = document.getElementById('coVia');
    var cap = document.getElementById('coCap');
    var citta = document.getElementById('coCitta');
    var email = document.getElementById('coEmail');

    errori += segnaErrore(nome, nome.value.trim().length < 3 ? 'Scrivi il nome di chi riceve i fiori.' : '');
    errori += segnaErrore(tel, tel.value.replace(/\D/g, '').length < 8 ? 'Serve un numero vero: lo usa solo il fattorino.' : '');
    errori += segnaErrore(via, via.value.trim().length < 5 ? 'Scrivi via e numero civico.' : '');
    errori += segnaErrore(cap, !/^\d{5}$/.test(cap.value.trim()) ? 'Il CAP ha 5 cifre.' : '');
    errori += segnaErrore(citta, citta.value.trim().length < 2 ? 'Scrivi la città di consegna.' : '');
    errori += segnaErrore(email, !emailOk(email.value.trim()) ? 'Serve un\'email valida per la conferma d\'ordine.' : '');
    if (!dataInput.value) { errori += segnaErrore(dataInput, 'Scegli il giorno di consegna.'); }
    else segnaErrore(dataInput, '');

    if (errori) {
      formConsegna.querySelector('.invalido').focus();
      return;
    }

    sezPag.hidden = false;
    passoCon.classList.remove('attivo');
    passoCon.classList.add('fatto');
    passoCon.innerHTML = '<span aria-hidden="true">✓</span> Consegna';
    passoPag.classList.add('attivo');
    sezPag.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('tornaConsegna').addEventListener('click', function () {
    sezPag.hidden = true;
    passoPag.classList.remove('attivo');
    passoCon.classList.add('attivo');
    passoCon.classList.remove('fatto');
    passoCon.textContent = 'Consegna';
    document.getElementById('sezConsegna').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- pagamento ---------- */
  var btnPaga = document.getElementById('btnPaga');
  var pagMsg = document.getElementById('pagMsg');

  /* al server va solo cosa e quanto: mai prezzi o totali */
  function articoliPerServer() {
    return cart.map(function (r) {
      if (r.extra) return { extra: r.extra, qty: 1 };
      if (!r.slug) return { nome: r.nome, qty: r.qty }; // extra salvato prima dell'aggiornamento
      return { slug: r.slug, taglia: r.taglia || null, nome: r.nome, qty: r.qty };
    });
  }

  function errorePagamento(messaggio, codice) {
    if (codice === 'coupon') {
      // coupon non valido per questa email: si toglie e si ricalcola
      localStorage.removeItem('afc-coupon-attivo');
    }
    riepilogo();
    pagMsg.textContent = messaggio || 'Qualcosa non ha funzionato. Riprova tra poco o scrivici su WhatsApp.';
    pagMsg.hidden = false;
    btnPaga.disabled = false;
    btnPaga.classList.remove('btn-wait');
    pagMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function chiama(url, dati) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dati)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) {
        if (!res.ok) { var e = new Error(d.error || ''); e.codice = d.codice; throw e; }
        return d;
      });
    });
  }

  btnPaga.addEventListener('click', function () {
    pagMsg.hidden = true;
    btnPaga.disabled = true;
    btnPaga.classList.add('btn-wait');
    document.getElementById('btnPagaTesto').textContent = 'Un momento…';

    var t = totali();
    var consegna = {
      nome: document.getElementById('coNome').value.trim(),
      telefono: document.getElementById('coTel').value.trim(),
      via: document.getElementById('coVia').value.trim(),
      cap: document.getElementById('coCap').value.trim(),
      citta: document.getElementById('coCitta').value.trim(),
      giorno: dataInput.value,
      messaggio: document.getElementById('coMsg').value.trim()
    };
    var email = document.getElementById('coEmail').value.trim();
    var richiesta = {
      items: articoliPerServer(),
      coupon: t.coupon ? t.coupon.codice : '',
      email: email,
      consegna: consegna
    };

    /* copia locale solo per il riepilogo nella pagina di conferma */
    function salvaRiepilogo(totaleCentesimi) {
      localStorage.setItem('afc-ordine-pending', JSON.stringify({
        items: cart, totale: totaleCentesimi / 100, spedizione: t.spedizione, contrassegno: t.contrassegno,
        sconto: t.coupon ? t.coupon.pct : 0, coupon: t.coupon ? t.coupon.codice : null,
        email: email, data: new Date().toISOString()
      }));
    }

    if (contrassegno) {
      chiama('/api/ordine-contrassegno', richiesta).then(function (d) {
        salvaRiepilogo(d.totaleCentesimi);
        location.href = 'ordine-completato.html?contrassegno=1&numero=' + encodeURIComponent(d.numeroOrdine);
      }).catch(function (err) { errorePagamento(err.message, err.codice); });
      return;
    }

    chiama('/api/create-checkout-session', richiesta).then(function (d) {
      if (!d.url) throw new Error('');
      salvaRiepilogo(d.totaleCentesimi);
      location.href = d.url;
    }).catch(function (err) { errorePagamento(err.message, err.codice); });
  });
})();
