/* Solo per la tavola di stile. Il sito vero non usa questo file. */
(function () {
  'use strict';

  var radice = document.documentElement;
  var predefiniti = { carattere: 'a', stagione: 'natale', neve: 'si' };
  var stato = {
    carattere: radice.dataset.carattere || predefiniti.carattere,
    stagione: radice.dataset.stagione || predefiniti.stagione,
    neve: radice.dataset.neve || predefiniti.neve
  };

  function parametri() {
    var p = new URLSearchParams();
    Object.keys(stato).forEach(function (chiave) {
      if (stato[chiave] !== predefiniti[chiave]) p.set(chiave, stato[chiave]);
    });
    var testo = p.toString();
    return testo ? '?' + testo : '';
  }

  function applica(aggiornaIndirizzo) {
    Object.keys(stato).forEach(function (chiave) {
      if (stato[chiave] === predefiniti[chiave]) delete radice.dataset[chiave];
      else radice.dataset[chiave] = stato[chiave];
    });
    document.querySelectorAll('[data-chiave]').forEach(function (tasto) {
      tasto.setAttribute('aria-pressed', String(stato[tasto.dataset.chiave] === tasto.dataset.valore));
    });
    var hero = '/stile/hero' + parametri();
    document.querySelectorAll('iframe[data-hero]').forEach(function (cornice) {
      if (cornice.getAttribute('src') !== hero) cornice.setAttribute('src', hero);
    });
    document.querySelectorAll('[data-hero-apri]').forEach(function (a) {
      a.setAttribute('href', hero);
    });
    if (aggiornaIndirizzo) history.replaceState(null, '', location.pathname + parametri() + location.hash);
  }

  document.querySelectorAll('[data-chiave]').forEach(function (tasto) {
    tasto.addEventListener('click', function () {
      stato[tasto.dataset.chiave] = tasto.dataset.valore;
      applica(true);
    });
  });
  applica(false);

  /* Le due cornici dell'hero: la pagina dentro resta larga 390 o 1440 px e viene rimpicciolita. */
  function scala() {
    document.querySelectorAll('.cornice__vista').forEach(function (vista) {
      var larghezza = parseFloat(getComputedStyle(vista).getPropertyValue('--l'));
      if (larghezza) vista.style.setProperty('--scala', String(vista.clientWidth / larghezza));
    });
  }
  scala();
  if ('ResizeObserver' in window) {
    var osserva = new ResizeObserver(scala);
    document.querySelectorAll('.cornice__vista').forEach(function (vista) { osserva.observe(vista); });
  } else {
    window.addEventListener('resize', scala);
  }

  /* Selettore delle taglie: il totale segue la scelta. */
  document.querySelectorAll('.prodotto__scelta').forEach(function (modulo) {
    var totale = modulo.querySelector('[data-totale]');
    modulo.addEventListener('change', function (evento) {
      var prezzo = evento.target && evento.target.dataset.prezzo;
      if (prezzo && totale) totale.textContent = prezzo + '\u00a0€';
    });
  });

  /* Rivedi l'appoggio. */
  var rivedi = document.querySelector('[data-rivedi]');
  if (rivedi) {
    rivedi.addEventListener('click', function () {
      document.querySelectorAll('[data-appoggio]').forEach(function (oggetto) {
        oggetto.classList.remove('oggetto--appoggia');
        void oggetto.offsetWidth;
        oggetto.classList.add('oggetto--appoggia');
      });
    });
  }

  /* Ritagli: fondo chiaro o scuro. */
  document.querySelectorAll('[data-fondo-scelta]').forEach(function (tasto) {
    tasto.addEventListener('click', function () {
      var sezione = tasto.closest('[data-fondo]');
      if (!sezione) return;
      sezione.dataset.fondo = tasto.dataset.fondoScelta;
      sezione.querySelectorAll('[data-fondo-scelta]').forEach(function (altro) {
        altro.setAttribute('aria-pressed', String(altro === tasto));
      });
    });
  });
})();
