/* Pezzi HTML del tema, usati da ../genera-sito.js */
const c = require('./config.js');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const T = (t) => c.testi[t.lang];
const minu = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/* deciso prima del primo paint: niente lampeggi, e dopo la data non carica nulla */
exports.head = () => `
  <link rel="stylesheet" href="/natale/natale.css" />
  <script>
    (function (r, q, n) {
      var on = q === 'on' || (q !== 'off' && ${!!c.attivo} && n >= ${Date.parse(c.inizio)} && n < ${Date.parse(c.fine)});
      if (${!!c.buoniAttivi} && q !== 'off') r.classList.add('buoni-on');
      if (on) {
        r.classList.add('natale');
        r.setAttribute('data-neve', '${c.neve}');
        try { if (sessionStorage.getItem('eo_barra') === '0') r.classList.add('barra-no'); } catch (e) {}
      }
    })(document.documentElement, new URLSearchParams(location.search).get('natale'), Date.now());
  </script>`;

exports.barra = (t, homeUrl) => `
  <div class="n-barra"><p>${T(t).barra} <a href="${homeUrl}#buoni-regalo">${T(t).barraLink}</a></p><button type="button" aria-label="${esc(T(t).chiudi)}">×</button></div>`;

exports.auguri = (t) => `<p class="n-auguri">${T(t).auguri}</p>`;

exports.buoni = (t, wa, icona) => {
  const x = T(t);
  const link = (b) => esc(`${wa}?text=${encodeURIComponent(x.msg.replace('{buono}', minu(b[t.lang])))}`);
  return `
    <!-- ============ BUONI REGALO (natale/) ============ -->
    <section class="sez n-buoni" id="buoni-regalo">
      <div class="wrap n-buoni-grid">
        <div class="n-buoni-testo">
          <h2>${x.h2}</h2>
          <p class="lede">${x.testo}</p>
          <fieldset class="n-scelta"><legend>${x.scegli}</legend>
${c.buoni.map((b, i) => `            <label><input type="radio" name="buono" value="${b.id}" data-href="${link(b)}"${i ? '' : ' checked'} /><span>${b[t.lang]}</span></label>`).join('\n')}
          </fieldset>
          <a class="btn btn-paper" id="buonoWa" href="${link(c.buoni[0])}" target="_blank" rel="noopener">${x.bottone} ${icona}</a>
        </div>
        <figure class="n-buono"><div><img src="/natale/img/buono.webp" alt="" width="1100" height="820" loading="lazy" /><i></i></div><figcaption>${x.immagine}</figcaption></figure>
      </div>
    </section>
`;
};
exports.script = () => '\n  <script src="/natale/natale.js" defer></script>';
