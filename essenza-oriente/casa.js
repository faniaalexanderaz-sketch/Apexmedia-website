/* HOME: punti della statua e riquadri dei trattamenti. Nessuna libreria. */
(function () {
  'use strict';
  /* ---------- statua: tocchi dove senti tensione, esce il trattamento ---------- */
  var box = document.querySelector('.eroe-schede');
  var punti = [].slice.call(document.querySelectorAll('[data-punto]'));
  punti.forEach(function (p) {
    p.addEventListener('click', function () {
      var id = p.getAttribute('data-punto');
      punti.forEach(function (q) { q.setAttribute('aria-expanded', q === p ? 'true' : 'false'); });
      [].forEach.call(box.querySelectorAll('.scheda'), function (s) { s.hidden = s.id !== 'scheda-' + id; });
      box.classList.add('scelto');
      var s = document.getElementById('scheda-' + id);
      if (s.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) s.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      /* sul telefono la scheda sta sotto la statua: se esce dallo schermo la porto in vista */
      var r = s.getBoundingClientRect(), fondo = innerHeight - (innerWidth < 900 ? 100 : 0);
      if (r.bottom > fondo) scrollBy({ top: r.bottom - fondo + 12, behavior: 'smooth' });
      if (window.EO_COOKIE) window.EO_COOKIE.push({ event: 'statua_punto', trattamento: s.getAttribute('data-tratt') });
    });
  });

  /* ---------- trattamenti: si allarga quello che guardi ---------- */
  var tempi = [].slice.call(document.querySelectorAll('.tempo'));
  function apri(t) { tempi.forEach(function (x) { x.classList.toggle('aperto', x === t); }); }
  tempi.forEach(function (t) {
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') apri(t); });
    t.addEventListener('focusin', function () { if (innerWidth >= 900) apri(t); });
    /* tablet: il primo tocco apre, il secondo entra nella pagina */
    var giaAperto = false;
    t.addEventListener('pointerdown', function () { giaAperto = t.classList.contains('aperto'); }, true);
    t.addEventListener('click', function (e) {
      if (innerWidth < 900 || giaAperto || !e.detail || e.target.closest('[data-prenota]')) return;
      e.preventDefault(); apri(t);
    });
  });
})();
