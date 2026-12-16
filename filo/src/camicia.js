// Anteprima: la camicia ricomposta da foto ritagliate a livelli (corpo, collo, polsi, taschino),
// col tessuto applicato come texture (maschera = il livello, ombre = la foto in moltiplica).
import gsap from 'gsap';
import { conf, ascolta, tessuto } from './stato.js';
import { COLORI_RICAMO } from './data.js';
import { RIDOTTO } from './util.js';

const LIVELLI = [
  { id: 'base', src: 'camicia-base' },
  { id: 'collo-italiano', src: 'collo-italiano', se: (c) => c.collo === 'italiano' },
  { id: 'collo-francese', src: 'collo-francese', se: (c) => c.collo === 'francese' },
  { id: 'collo-buttondown', src: 'collo-buttondown', se: (c) => c.collo === 'buttondown' },
  { id: 'taschino', src: 'taschino', se: (c) => c.taschino },
  { id: 'polsi-gemelli', src: 'polsi-gemelli', se: (c) => c.polsi === 'gemelli' },
];

// Dove sta il ricamo, in coordinate della foto (880 × 1168).
const POS = {
  petto: { x: 597, y: 395, s: 40 },
  taschino: { x: 597, y: 468, s: 38 },
  polso: { x: 795, y: 1092, s: 26 },
};

const tex = (id) => `url(assets/img/t-${id}-tex.webp)`;

export function creaCamicia(host, { zoom = true } = {}) {
  host.classList.add('cam');
  host.innerHTML = `
    <div class="cam-ombra" aria-hidden="true"></div>
    ${LIVELLI.map((l) => `
      <div class="cam-l" data-l="${l.id}" style="-webkit-mask-image:url(assets/img/${l.src}.webp);mask-image:url(assets/img/${l.src}.webp)">
        <div class="cam-tex"></div>
        <img src="assets/img/${l.src}.webp" alt="" draggable="false" ${l.id === 'base' ? '' : 'loading="lazy"'}>
      </div>`).join('')}
    <svg class="cam-ricamo" viewBox="0 0 880 1168" aria-hidden="true">
      <text class="ric" text-anchor="middle"></text>
    </svg>
    ${zoom ? `<div class="cam-zoom" aria-hidden="true"><div class="cam-zoom-tex"></div>
      <svg viewBox="0 0 200 200">
        <defs>
          <pattern id="raso-${host.id}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(55)"><rect width="3" height="3" class="raso-f"/><line x1="0" y1="0" x2="0" y2="3" class="raso-l"/></pattern>
          <mask id="rmask-${host.id}"><rect class="rmask" x="0" y="0" width="0" height="200" fill="#fff"/></mask>
        </defs>
        <g mask="url(#rmask-${host.id})">
          <text class="zoom-t zoom-fill" x="100" y="128" text-anchor="middle" fill="url(#raso-${host.id})"></text>
          <text class="zoom-t zoom-punti" x="100" y="128" text-anchor="middle"></text>
        </g>
      </svg><span class="cam-zoom-l">Ricamo a mano</span></div>` : ''}
    <p class="cam-cartellino"><span class="cc-n"></span><span class="cc-p"></span></p>`;

  const livelli = [...host.querySelectorAll('.cam-l')];
  const ric = host.querySelector('.ric');
  const zoomEl = host.querySelector('.cam-zoom');

  function scala() {
    const t = tessuto();
    host.style.setProperty('--sc', t.scala);
  }

  // Il tessuto nuovo si "stende" sopra il vecchio, dall'alto verso il basso.
  function stendi(anima) {
    scala();
    const t = tessuto();
    host.querySelector('.cc-n').textContent = t.nome;
    host.querySelector('.cc-p').textContent = t.peso;
    if (zoomEl) zoomEl.querySelector('.cam-zoom-tex').style.backgroundImage = tex(t.id);
    livelli.forEach((l) => {
      const vecchio = l.querySelector('.cam-tex');
      if (!anima || RIDOTTO || vecchio.dataset.t === t.id) {
        vecchio.style.backgroundImage = tex(t.id);
        vecchio.dataset.t = t.id;
        return;
      }
      const nuovo = vecchio.cloneNode();
      nuovo.style.backgroundImage = tex(t.id);
      nuovo.dataset.t = t.id;
      l.insertBefore(nuovo, vecchio.nextSibling);
      gsap.fromTo(nuovo,
        { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 50% 4%, 0 0%)', y: -6 },
        {
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 104%, 0 100%)', y: 0, duration: 0.9, ease: 'power2.inOut',
          onComplete: () => { vecchio.remove(); nuovo.style.clipPath = ''; },
        });
    });
  }

  function forma(anima) {
    LIVELLI.forEach((l, i) => {
      if (!l.se) return;
      const on = !!l.se(conf);
      const el = livelli[i];
      if (el.classList.contains('on') === on) return;
      el.classList.toggle('on', on);
      if (anima && !RIDOTTO) gsap.fromTo(el, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: 0.35, clearProps: 'opacity' });
    });
  }

  let ultimoRicamo = '';
  function ricamo(anima) {
    const testo = (conf.iniziali || '').toUpperCase();
    const pos = conf.posRicamo === 'polso' ? POS.polso : conf.taschino ? POS.taschino : POS.petto;
    const col = COLORI_RICAMO.find((c) => c.id === conf.coloreRicamo)?.hex || '#B3261E';
    host.style.setProperty('--ricamo', col);
    ric.textContent = testo.split('').join('.') + (testo ? '.' : '');
    ric.setAttribute('x', pos.x);
    ric.setAttribute('y', pos.y);
    ric.setAttribute('font-size', pos.s);
    if (!zoomEl) return;
    zoomEl.classList.toggle('on', !!testo);
    zoomEl.style.setProperty('--zx', (pos.x / 880) * 100 + '%');
    zoomEl.style.setProperty('--zy', (pos.y / 1168) * 100 + '%');
    zoomEl.classList.toggle('basso', conf.posRicamo === 'polso');
    const z = testo.split('').join('.') + (testo ? '.' : '');
    zoomEl.querySelectorAll('.zoom-t').forEach((t) => {
      t.textContent = z;
      t.setAttribute('font-size', testo.length > 2 ? 64 : 80);
    });
    const m = zoomEl.querySelector('.rmask');
    if (!testo) return;
    if (!anima || RIDOTTO || testo + col === ultimoRicamo) { m.setAttribute('width', 200); ultimoRicamo = testo + col; return; }
    ultimoRicamo = testo + col;
    // Punto per punto: la maschera avanza a scatti, come l'ago.
    gsap.killTweensOf(m);
    gsap.fromTo(m, { attr: { width: 0 } }, { attr: { width: 200 }, duration: 0.5 + testo.length * 0.45, ease: 'steps(' + (14 + testo.length * 10) + ')' });
    gsap.fromTo(zoomEl.querySelector('.zoom-fill'), { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.4 + testo.length * 0.45 });
  }

  stendi(false); forma(false); ricamo(false);
  livelli.forEach((l, i) => LIVELLI[i].se ? null : l.classList.add('on'));

  ascolta((patch) => {
    if ('tessuto' in patch) stendi(true);
    if ('collo' in patch || 'polsi' in patch || 'taschino' in patch) forma(true);
    if ('iniziali' in patch || 'coloreRicamo' in patch || 'posRicamo' in patch || 'taschino' in patch) ricamo(true);
  });

  return { host };
}
