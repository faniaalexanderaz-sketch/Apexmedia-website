/* TEMA DI NATALE: addobbi, luci, neve e scelta del buono. Nessuna libreria. */
(function () {
  'use strict';
  var root = document.documentElement, d = document;
  var $ = function (s) { return d.querySelector(s); };
  var meno = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var largo = matchMedia('(min-width: 900px)').matches;
  var mouse = largo && matchMedia('(hover: hover)').matches && !meno;
  var risparmio = !!(navigator.connection && navigator.connection.saveData);
  var IMG = '/natale/img/';
  /* misure delle foto e punti luce veri dell'albero (in %) */
  var GH = [1000, 339], AL = [760, 1143], NA = [1500, 359], AN = [460, 387], CA = [1100, 450];
  var LUCI = [[67.8,75.8],[25.2,88.6],[48.6,13.2],[33.5,27.1],[65.9,33.7],[28.5,38.8],[22.9,47.8],[74.1,48.0],[79.4,59.7],[19.7,62.1],[43.7,66.9],[84.9,72.6],[95.7,78.8],[12.8,83.1],[45.7,20.8],[43.8,29.4],[77.4,89.2],[60.9,22.4],[35.7,52.5],[11.5,70.2],[42.1,84.6],[52.8,30.5],[51.3,52.1],[67.0,57.9],[28.8,63.7],[48.0,74.6],[52.9,85.7],[46.7,40.6],[21.1,73.8],[86.6,82.1]];
  var caso = function (a, b) { return a + Math.random() * (b - a); };

  /* ---------- buoni ---------- */
  var wa = $('#buonoWa');
  if (wa && root.classList.contains('buoni-on')) {
    var scelta = function () { return $('.n-scelta input:checked'); };
    var aggiorna = function () { wa.href = scelta().getAttribute('data-href'); };
    d.querySelectorAll('.n-scelta input').forEach(function (i) { i.addEventListener('change', aggiorna); });
    aggiorna(); /* il browser può ricordare la scelta precedente */
    wa.addEventListener('click', function () {
      var ev = { event: 'gift_card_whatsapp_click', gift_card: scelta().value };
      if (window.EO_COOKIE) window.EO_COOKIE.push(ev); /* stesso canale degli altri eventi: rispetta il consenso */
    });
    var buono = $('.n-buono');
    if (mouse) {
      buono.addEventListener('mousemove', function (e) {
        var r = buono.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        buono.style.cssText = '--ay:' + (x - .5) * 8 + 'deg;--ax:' + (.5 - y) * 8 + 'deg;--lx:' + x * 100 + '%;--ly:' + y * 100 + '%';
      });
      buono.addEventListener('mouseleave', function () { buono.style.cssText = ''; });
    }
  }
  if (!root.classList.contains('natale')) return;

  /* ---------- barra ---------- */
  $('.n-barra button').addEventListener('click', function () {
    root.classList.add('barra-no');
    try { sessionStorage.setItem('eo_barra', '0'); } catch (e) {}
  });
  var nav = $('.nav');
  var scesa = function () { nav.classList.toggle('scesa', scrollY > 60); };
  addEventListener('scroll', scesa, { passive: true }); scesa();

  /* ---------- addobbi ---------- */
  function deco(classe, img, w, h, pigra) {
    var el = d.createElement('div');
    el.className = 'n-deco ' + classe; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<img src="' + IMG + img + (largo ? '' : '-m') + '.webp" alt="" width="' + w + '" height="' + h + '"' + (pigra ? ' loading="lazy"' : '') + ' decoding="async">';
    return el;
  }
  /* ghirlanda lunga: pezzi alternati a specchio, così le giunture non si vedono */
  function ghirlanda(classe, pezzi, pigra) {
    var el = deco(classe + ' n-gh', 'ghirlanda', GH[0], GH[1], pigra), i = el.firstChild;
    for (var k = 1; k < pezzi; k++) el.appendChild(i.cloneNode());
    return el;
  }
  function luce(el, x, y, ritardo) {
    var s = d.createElement('span');
    s.className = 'n-luce';
    s.style.cssText = 'left:' + x + '%;top:' + y + '%;--d:' + ritardo.toFixed(2) + 's;--t:' + caso(3.5, 6).toFixed(1) + 's';
    el.appendChild(s);
  }
  /* bordo di neve sempre diverso */
  function bordo(el, passi, h) {
    var p = 'M0 ' + h, x = 0, y = caso(h * .35, h * .7);
    p += 'L0 ' + y.toFixed(1);
    for (var i = 1; i <= passi; i++) {
      var nx = i === passi ? 1000 : x + 1000 / passi * caso(.6, 1.15), ny = caso(h * .1, h * .8);
      if (nx > 1000) nx = 1000;
      p += 'C' + [x + (nx - x) * .4, y, x + (nx - x) * .6, ny, nx, ny].map(function (n) { return n.toFixed(1); }).join(' ');
      x = nx; y = ny;
    }
    el.insertAdjacentHTML('afterbegin', '<svg class="n-bordo" aria-hidden="true" viewBox="0 0 1000 ' + h + '" preserveAspectRatio="none"><path d="' + p + 'L1000 ' + h + 'Z"/></svg>');
  }

  var hero = $('.hero'), palle = [];
  function palla(dove, img, css) {
    var p = deco('n-palla', img, 260, 484);
    p.style.cssText = css + ';--t:' + caso(3.2, 5.4).toFixed(1) + 's';
    dove.appendChild(p); palle.push(p);
  }
  function addobbaHero() {
    var gh = ghirlanda('n-ghirlanda', innerWidth > 560 ? 3 : 1);
    hero.insertBefore(gh, hero.firstChild);
    if (risparmio) return;
    /* filo di luci */
    var n = largo ? 24 : 11, H = largo ? 110 : 60, filo = d.createElement('div'), pti = [], i;
    filo.className = 'n-filo'; filo.setAttribute('aria-hidden', 'true');
    var nodi = largo ? [[0, 8], [17, 74], [36, 34], [58, 92], [79, 40], [100, 12]] : [[0, 10], [30, 80], [62, 38], [100, 14]];
    var path = '';
    for (i = 0; i <= 100; i++) {
      var k = 0; while (k < nodi.length - 2 && i > nodi[k + 1][0]) k++;
      var a = nodi[k], b = nodi[k + 1], u = (i - a[0]) / (b[0] - a[0]), y = a[1] + (b[1] - a[1]) * u + 26 * 4 * u * (1 - u) * .5;
      pti.push(y); path += (i ? 'L' : 'M') + i + ' ' + y.toFixed(2);
    }
    filo.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style="overflow:visible"><path vector-effect="non-scaling-stroke" d="' + path + '"/></svg>';
    for (i = 0; i < n; i++) { var x = (i + .5) * 100 / n + caso(-.9, .9); luce(filo, x, pti[Math.round(x)] + 4, .2 + i * .07); }
    hero.insertBefore(filo, gh.nextSibling);
    /* albero: si accende dal basso verso l'alto */
    var al = deco('n-albero', 'albero', AL[0], AL[1]);
    LUCI.forEach(function (l, i) { if (!largo && i % 2) return; luce(al, l[0], l[1], 1.7 + (100 - l[1]) / 100 * 1.6); });
    hero.appendChild(al);
    if (hero.classList.contains('eroe')) {
      /* home nuova: le palline stanno lontane dal titolo */
      if (largo) {
        hero.appendChild(deco('n-ramo', 'ramo', 600, 664));
        palla(hero, 'palla-rossa', 'left:87%;top:calc(var(--barra) + 118px);width:62px');
        palla(hero, 'palla-oro', 'left:83%;top:calc(var(--barra) + 104px);width:42px');
      } else {
        palla(hero, 'palla-oro', 'right:16%;top:calc(var(--barra) + 70px);width:26px');
        palla(hero, 'palla-rossa', 'right:3%;top:calc(var(--barra) + 72px);width:25px');
      }
    } else if (largo) {
      hero.appendChild(deco('n-ramo', 'ramo', 600, 664));
      palla(hero, 'palla-rossa', 'left:56%;top:calc(var(--barra) + 118px);width:62px');
      palla(hero, 'palla-oro', 'left:62%;top:calc(var(--barra) + 104px);width:42px');
    } else {
      palla(hero, 'palla-rossa', 'right:7%;top:calc(var(--barra) + 112px);width:44px');
      palla(hero, 'palla-oro', 'right:22%;top:calc(var(--barra) + 88px);width:27px');
      palla(hero, 'palla-rossa', 'right:1%;top:calc(var(--barra) + 88px);width:25px');
    }
    if (mouse) {
      var att = false;
      hero.addEventListener('mousemove', function (e) {
        if (att) return; att = true;
        requestAnimationFrame(function () {
          att = false;
          al.style.setProperty('--px', (.5 - e.clientX / innerWidth) * 28 + 'px');
          al.style.setProperty('--py', (.5 - e.clientY / innerHeight) * 12 + 'px');
          palle.forEach(function (p) {
            var r = p.getBoundingClientRect(), dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY;
            var f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 240);
            p.style.setProperty('--r', (dx > 0 ? -1 : 1) * f * 6 + 'deg');
            p.style.setProperty('--rx', f * (dx > 0 ? -1 : 1) * 14 + 'px');
          });
        });
      });
    }
  }

  function addobbaResto() {
    if (risparmio) return;
    /* passaggi: un addobbo diverso ogni volta */
    var oss = new IntersectionObserver(function (v) { v.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('visto'); oss.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    function passo(prima, el, css, acceso) {
      if (!prima) return;
      var p = d.createElement('div');
      p.className = 'n-passo' + (acceso ? ' acceso' : ''); p.style.cssText = css;
      p.appendChild(el);
      prima.parentNode.insertBefore(p, prima); oss.observe(p);
    }
    passo($('#trattamenti'), ghirlanda('', largo ? 3 : 2, true), '--w:106vw;--y:-22%', 1);
    passo($('#buoni-regalo'), deco('', 'nastro', NA[0], NA[1], true), '--w:max(104vw, 620px);--y:' + (largo ? '-36%' : '-62%'));
    passo($('#recensioni'), deco('', 'anice', AN[0], AN[1], true), '--w:clamp(120px, 13vw, 180px)');
    passo($('#dove'), deco('', 'candele', CA[0], CA[1], true), '--w:clamp(260px, 32vw, 460px)', 1);

    var rec = $('#recensioni'); if (rec) { rec.style.position = 'relative'; palla(rec, 'palla-rossa', ''); palle[palle.length - 1].classList.add('n-rec-palla'); }
    var m = $('.mappa'); if (m) m.appendChild(ghirlanda('n-mappa', 3, true));
    var q = $('.faq'); if (q && largo) { var sez = q.closest('.sez'); sez.style.position = 'relative'; sez.appendChild(deco('n-faq', 'ramo', 600, 664, true)); }
    var f = $('.fondo'); if (f) { var orlo = d.createElement('div'); orlo.className = 'n-orlo'; f.parentNode.insertBefore(orlo, f); bordo(orlo, 17, 26); }
  }

  /* ---------- neve ---------- */
  function nevica() {
    var forza = parseFloat(root.getAttribute('data-neve')) || 0;
    if (meno || risparmio || !forza) return;
    var c = d.createElement('canvas'), g = c.getContext('2d'), W, H, dpr = Math.min(devicePixelRatio || 1, 1.5);
    c.className = 'n-neve'; c.setAttribute('aria-hidden', 'true');
    d.body.insertBefore(c, d.body.firstChild);
    var misura = function () { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; };
    misura(); addEventListener('resize', misura);
    var max = Math.round((largo ? 90 : 35) * forza), fiocchi = [], i;
    for (i = 0; i < max; i++) { var z = i % 3; fiocchi.push({ x: Math.random(), y: Math.random(), z: z, r: [1.3, 2.3, 3.9][z] * caso(.8, 1.25), v: [16, 27, 44][z] * caso(.8, 1.2), f: caso(0, 6.3) }); }
    /* un fiocco morbido già pronto: nessuna sfocatura calcolata a ogni fotogramma */
    var t = d.createElement('canvas'); t.width = t.height = 32; var q = t.getContext('2d');
    var s = q.createRadialGradient(16, 16, 0, 16, 16, 16);
    s.addColorStop(0, '#fff'); s.addColorStop(.35, 'rgba(255,255,255,.95)'); s.addColorStop(.7, 'rgba(244,248,246,.4)'); s.addColorStop(1, 'rgba(235,242,238,0)');
    q.fillStyle = s; q.fillRect(0, 0, 32, 32);
    var zitte = Array.prototype.slice.call(d.querySelectorAll('#prenota, .faq')), quota = 1, meta = 1, prima = 0, id = 0;
    function zona() {
      meta = scrollY < hero.offsetHeight * .8 ? 1 : .34;
      zitte.forEach(function (z) { var r = z.getBoundingClientRect(); if (r.top < H * .55 && r.bottom > H * .35) meta = 0; });
    }
    if (hero) { addEventListener('scroll', zona, { passive: true }); zona(); } else meta = quota = .34;
    function giro(ora) {
      var dt = Math.min(.05, (ora - prima) / 1000); prima = ora; quota += (meta - quota) * Math.min(1, dt * 3);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      var vento = Math.sin(ora / 5200) * 9 + Math.max(0, Math.sin(ora / 7700 + 1.3) * Math.sin(ora / 2900)) * 26;
      for (var i = 0, n = max * quota; i < n; i++) {
        var p = fiocchi[i];
        p.y += p.v * dt / H; p.x += (vento * (p.z + 1) / 3 + Math.sin(ora / 1400 + p.f) * 7) * dt / W;
        if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); } if (p.x > 1.02) p.x = -.02; if (p.x < -.02) p.x = 1.02;
        var r = p.r * 2.1; g.globalAlpha = [.55, .8, .95][p.z] * Math.min(1, n - i); g.drawImage(t, p.x * W - r, p.y * H - r, r * 2, r * 2);
      }
      id = requestAnimationFrame(giro);
    }
    var stato = function () { cancelAnimationFrame(id); root.classList.toggle('n-fermo', d.hidden); if (!d.hidden) { prima = performance.now(); id = requestAnimationFrame(giro); } };
    d.addEventListener('visibilitychange', stato); stato();
  }

  /* prima il contenuto, poi gli addobbi */
  function via() { if (hero) addobbaHero(); addobbaResto(); setTimeout(nevica, 600); }
  var foto = $('#heroFoto');
  var parti = function () { requestAnimationFrame(function () { setTimeout(via, 60); }); };
  if (foto && !foto.complete) { foto.addEventListener('load', parti, { once: true }); foto.addEventListener('error', parti, { once: true }); } else parti();
})();
