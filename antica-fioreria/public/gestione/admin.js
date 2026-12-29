/* =============================================================
   ANTICA FIORERIA DEL CENTRO — pannello interno
   Accesso con password unica, poi tre schede: visite, scorte
   (modificabili a mano), ordini registrati dal webhook Stripe.
   ============================================================= */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function euro(centesimi) {
    return '€ ' + (centesimi / 100).toFixed(2).replace('.', ',');
  }

  function nomeProdotto(slug) {
    var p = typeof afcProdotto === 'function' ? afcProdotto(slug) : null;
    return p ? p.nome : slug;
  }
  /* riga salvata nell'ordine: [slug, qty, taglia] o ["extra:<id>", qty] */
  function nomeArticolo(a) {
    var slug = String(a[0] || '');
    if (slug.indexOf('extra:') === 0) {
      var e = typeof AFC_EXTRA !== 'undefined' ? AFC_EXTRA[slug.slice(6)] : null;
      return e ? e.nome : slug.slice(6);
    }
    return nomeProdotto(slug) + (a[2] && a[2] !== 'U' ? ' (' + a[2] + ')' : '');
  }

  /* ---------- schede ---------- */
  document.querySelectorAll('.dash-tab[data-pannello]').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.dash-tab').forEach(function (t) { t.classList.remove('attivo'); });
      tab.classList.add('attivo');
      document.querySelectorAll('.pannello').forEach(function (p) { p.hidden = true; });
      $(tab.dataset.pannello).hidden = false;
    });
  });

  /* ---------- accesso ---------- */
  var formAccesso = $('formAccesso');
  var accessoMsg = $('accessoMsg');

  formAccesso.addEventListener('submit', function (e) {
    e.preventDefault();
    accessoMsg.hidden = true;
    var pass = $('adminPass').value;
    fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pass })
    }).then(function (res) {
      if (!res.ok) return res.json().then(function (d) { throw new Error(d.error || 'Accesso negato'); });
      return res.json();
    }).then(function () {
      $('vistaAccesso').hidden = true;
      $('vistaPannello').hidden = false;
      caricaDati();
    }).catch(function (err) {
      accessoMsg.textContent = err.message;
      accessoMsg.hidden = false;
    });
  });

  /* ---------- dati ---------- */
  function caricaDati() {
    fetch('/api/admin-data').then(function (res) {
      if (!res.ok) throw new Error('Sessione scaduta, rientra con la password');
      return res.json();
    }).then(function (d) {
      disegnaVisite(d.visite);
      disegnaScorte(d.scorte);
      disegnaOrdini(d.ordini);
    }).catch(function (err) {
      $('vistaPannello').hidden = true;
      $('vistaAccesso').hidden = false;
      accessoMsg.textContent = err.message;
      accessoMsg.hidden = false;
    });
  }

  function disegnaVisite(v) {
    $('visiteOggi').textContent = v.oggi;
    $('visiteSettimana').textContent = v.settimana;
    $('visiteTotali').textContent = v.totali;
  }

  function disegnaScorte(righe) {
    var corpo = document.querySelector('#tabellaScorte tbody');
    corpo.innerHTML = '';
    righe.forEach(function (r) {
      var tr = document.createElement('tr');
      var input = document.createElement('input');
      input.type = 'number'; input.min = '0'; input.max = '9999';
      input.value = r.quantita; input.className = 'admin-input-scorta';

      var btn = document.createElement('button');
      btn.className = 'btn btn-ghost btn-sm'; btn.type = 'button'; btn.textContent = 'Salva';
      btn.addEventListener('click', function () {
        fetch('/api/admin-scorte', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: r.slug, quantita: parseInt(input.value, 10) })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          toast('Scorta di «' + nomeProdotto(r.slug) + '» aggiornata');
        }).catch(function () { toast('Non sono riuscita a salvare, riprova'); });
      });

      var tdNome = document.createElement('td'); tdNome.textContent = nomeProdotto(r.slug);
      var tdInput = document.createElement('td'); tdInput.appendChild(input);
      var tdBtn = document.createElement('td'); tdBtn.appendChild(btn);
      tr.appendChild(tdNome); tr.appendChild(tdInput); tr.appendChild(tdBtn);
      corpo.appendChild(tr);
    });
  }

  var STATI_ORDINE = [
    { valore: 'ricevuto', etichetta: 'Ricevuto' },
    { valore: 'in_preparazione', etichetta: 'In preparazione' },
    { valore: 'spedito', etichetta: 'Spedito' },
    { valore: 'consegnato', etichetta: 'Consegnato' }
  ];

  function disegnaOrdini(ordini) {
    var lista = $('listaOrdiniAdmin');
    lista.innerHTML = '';
    $('ordiniAdminVuoto').hidden = ordini.length > 0;
    ordini.forEach(function (o) {
      var articoli = Array.isArray(o.articoli) ? o.articoli : [];
      var righeArticoli = articoli.map(function (a) {
        return nomeArticolo(a) + ' ×' + a[1];
      }).join(', ');

      var li = document.createElement('li');
      li.className = 'admin-ordine';
      var data = new Date(o.creato_il).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      var contrassegno = typeof o.sessione_stripe === 'string' && o.sessione_stripe.indexOf('COD-') === 0;
      var numero = o.numero_ordine || (typeof o.sessione_stripe === 'string' ? o.sessione_stripe.slice(-8).toUpperCase() : '');
      li.innerHTML =
        '<div class="admin-ordine-riga1"><strong>' + euro(o.totale_centesimi) + '</strong>' +
        (contrassegno ? '<span class="admin-ordine-tag">Contrassegno</span>' : '') +
        '<span>' + data + '</span></div>' +
        '<p class="admin-ordine-numero">Ordine #' + numero + '</p>' +
        '<p class="admin-ordine-articoli"></p>' +
        '<p class="admin-ordine-consegna"></p>' +
        '<p class="admin-ordine-consegna admin-ordine-extra"></p>';
      // tutto quello che ha scritto il cliente entra solo come testo, mai come HTML
      li.querySelector('.admin-ordine-articoli').textContent = righeArticoli || '-';
      var consegna = [o.nome_ricevente, o.via, o.cap, o.citta, o.telefono].filter(Boolean).join(' · ');
      li.querySelector('.admin-ordine-consegna').textContent = (o.email ? o.email + ' · ' : '') + consegna;
      var extra = [
        o.giorno_consegna ? 'Consegna: ' + o.giorno_consegna : '',
        o.coupon ? 'Coupon ' + o.coupon : '',
        o.messaggio ? 'Biglietto/note: ' + o.messaggio : ''
      ].filter(Boolean).join(' · ');
      var elExtra = li.querySelector('.admin-ordine-extra');
      elExtra.textContent = extra;
      elExtra.hidden = !extra;

      var righeStato = document.createElement('div');
      righeStato.className = 'admin-ordine-stato';
      var selectStato = document.createElement('select');
      selectStato.className = 'admin-stato-select';
      STATI_ORDINE.forEach(function (s) {
        var opt = document.createElement('option');
        opt.value = s.valore; opt.textContent = s.etichetta;
        if (s.valore === o.stato) opt.selected = true;
        selectStato.appendChild(opt);
      });
      selectStato.addEventListener('change', function () {
        fetch('/api/admin-ordine-stato', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: o.id, stato: selectStato.value })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          toast('Stato dell\'ordine #' + numero + ' aggiornato');
        }).catch(function () { toast('Non sono riuscita a salvare, riprova'); });
      });
      righeStato.appendChild(selectStato);
      li.appendChild(righeStato);

      lista.appendChild(li);
    });
  }

  /* se la sessione è già valida (cookie ancora attivo), entra subito */
  fetch('/api/admin-data').then(function (res) {
    if (res.ok) {
      $('vistaAccesso').hidden = true;
      $('vistaPannello').hidden = false;
      return res.json().then(function (d) {
        disegnaVisite(d.visite);
        disegnaScorte(d.scorte);
        disegnaOrdini(d.ordini);
      });
    }
  }).catch(function () {});
})();
