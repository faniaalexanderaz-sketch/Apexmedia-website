/* =============================================================
   BAGNARINO — entrare nell'app senza password
   - con il viso, l'impronta o il codice di sblocco (passkey)
   - con un link che arriva via email (/gestione/entra?t=…)
   Niente frecce, niente const/let: deve girare anche su telefoni vecchi.
   ============================================================= */
(function () {
  'use strict';
  function $(s, c) { return (c || document).querySelector(s); }
  function chiama(azione, dati) {
    return fetch('/api/gestione?azione=' + azione, { method: 'POST', credentials: 'same-origin', headers: { 'X-Bgn-App': '1', 'Content-Type': 'application/json' }, body: JSON.stringify(dati || {}) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.messaggio || 'Non sono riuscita a farlo. Riprova tra un momento.');
        return j;
      });
    }, function () { throw new Error('Non c’è connessione. Controlla il Wi-Fi o i dati del telefono e riprova.'); });
  }
  function dentro() {
    var q = new URLSearchParams(location.search), dove = '/gestione';
    if (/^\d+$/.test(q.get('richiesta') || '')) dove += '?richiesta=' + q.get('richiesta');
    else if (/^\d+$/.test(q.get('srl') || '')) dove += '?srl=' + q.get('srl');
    else if (q.get('verifiche')) dove += '?verifiche=1';
    location.href = dove;
  }
  function b64u(buf) { var s = '', b = new Uint8Array(buf), i; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function daB64u(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), b = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; }

  /* ---------- viso, impronta o codice di sblocco ---------- */
  var zona = $('[data-passkey-zona]');
  if (zona && window.PublicKeyCredential && navigator.credentials && navigator.credentials.get) {
    zona.hidden = false;
    var bottone = $('[data-passkey-entra]'), err = $('[data-passkey-errore]'), testo = bottone.textContent;
    bottone.addEventListener('click', function () {
      err.hidden = true; bottone.disabled = true; bottone.textContent = 'Un attimo…';
      chiama('passkey-sfida').then(function (r) {
        var o = r.opzioni;
        o.challenge = daB64u(o.challenge);
        (o.allowCredentials || []).forEach(function (c) { c.id = daB64u(c.id); });
        return navigator.credentials.get({ publicKey: o }).then(function (c) {
          return chiama('passkey-entra', { sfida: r.sfida, risposta: {
            id: c.id, rawId: b64u(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults ? c.getClientExtensionResults() : {},
            response: { clientDataJSON: b64u(c.response.clientDataJSON), authenticatorData: b64u(c.response.authenticatorData), signature: b64u(c.response.signature), userHandle: c.response.userHandle ? b64u(c.response.userHandle) : undefined }
          } });
        });
      }).then(dentro, function (x) {
        bottone.disabled = false; bottone.textContent = testo;
        /* se ha solo chiuso la finestrella del telefono non è un errore da mostrare in rosso */
        err.textContent = x && x.name === 'NotAllowedError' ? 'Non ti ho riconosciuta. Riprova, oppure entra con il link via email qui sotto.' : (x && x.message) || 'Riprova.';
        err.hidden = false;
      });
    });
  }

  /* ---------- link via email ---------- */
  var modulo = $('[data-link]');
  if (modulo) {
    modulo.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var e2 = $('[data-errore]', modulo), b = $('button[type=submit]', modulo), t = b.textContent, email = modulo.email.value.trim();
      e2.hidden = true;
      if (!email) { e2.textContent = 'Scrivi la tua email.'; e2.hidden = false; return; }
      b.disabled = true; b.textContent = 'Un attimo…';
      chiama('link-chiedi', { email: email }).then(function () { modulo.hidden = true; $('[data-link-fatto]').hidden = false; },
        function (x) { e2.textContent = x.message; e2.hidden = false; b.disabled = false; b.textContent = t; });
    });
  }

  /* ---------- arrivo dal link: un tocco ed è dentro ---------- */
  var entra = $('[data-entra]');
  if (entra) {
    var be = $('[data-entra-ora]'), ee = $('[data-errore]', entra);
    be.addEventListener('click', function () {
      be.disabled = true; be.textContent = 'Un attimo…';
      chiama('link-entra', { token: entra.getAttribute('data-token') }).then(function () { location.href = '/gestione'; },
        function (x) { ee.textContent = x.message; ee.hidden = false; be.hidden = true; });
    });
  }
})();
