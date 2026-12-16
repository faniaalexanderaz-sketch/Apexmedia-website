/* La cassetta: dischi in fila in una cassetta di legno vista di 3/4.
   Si sfogliano con trascinamento, rotella, swipe o frecce; ogni copertina
   si inclina in avanti come quando la sfogli davvero. GSAP + InertiaPlugin. */
import { gsap } from 'gsap';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { GENERI, perGenere, esc, euro } from './data.js';
import { coverURL } from './covers.js';
import { venduto } from './store.js';
import { flick, thud } from './sfx.js';

gsap.registerPlugin(InertiaPlugin);

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);

export const C = {
  g: 0,                 // cassetta attiva
  crates: [],           // { g, el, recs: [el], dischi, F: {pos}, tween }
  geo: null,
  onIndex: () => {},    // (disco, genereIdx)
  onGenre: () => {},
  onOpen: () => {},
  locked: false,
};

export function buildCrates(track) {
  track.innerHTML = GENERI.map((g, gi) => `
    <div class="slot" data-gi="${gi}" aria-label="Cassetta ${esc(g.nome)}" role="group">
      <div class="cam"><div class="crate">
        <div class="cf cf-bottom"></div><div class="cf cf-back"></div><div class="cf cf-left"></div><div class="cf cf-right"><span class="cf-side">Solco · ${esc(g.breve)}</span></div>
        <div class="recs"></div>
        <div class="cf cf-front"><span class="cf-label">${esc(g.nome)}</span><i class="cf-handle"></i><span class="cf-num">N° ${String(gi + 1).padStart(2, '0')} · ${perGenere(g.id).length} dischi</span></div>
      </div></div>
      <div class="c-shadow"></div>
    </div>`).join('');
  C.crates = [...track.children].map((el, gi) => {
    const dischi = perGenere(GENERI[gi].id);
    return { g: gi, el, crate: $('.crate', el), recsEl: $('.recs', el), dischi, recs: [], F: { pos: 0 }, built: false };
  });
  geometry();
  buildRecs(0); buildRecs(1);
}

/* i dischi di una cassetta: le copertine si disegnano solo quando servono */
export function buildRecs(gi) {
  const c = C.crates[gi]; if (!c || c.built) return;
  c.built = true;
  c.recsEl.innerHTML = c.dischi.map((d, i) => `
    <button class="rec" type="button" data-i="${i}" data-id="${d.id}" tabindex="-1" aria-label="${esc(d.artista)}, ${esc(d.titolo)}, ${d.anno}, ${euro(d.prezzo)}">
      <img src="${coverURL(d)}" alt="" draggable="false"><span class="rec-back" style="--bk:${['#C9B79C', '#EFEBE3', '#B9A585'][d.seed % 3]}"><i>${esc(d.etichetta)} · ${d.anno}</i></span>${venduto(d) ? '<b class="rec-sold">Venduto</b>' : d.stato === 'n' ? '<b class="rec-new">Appena arrivato</b>' : ''}<i class="rec-shade"></i>
    </button>`).join('');
  c.recs = [...c.recsEl.children];
  layoutRecs(c);
}

export function refreshSold() {
  C.crates.forEach(c => c.built && c.recs.forEach((el, i) => {
    const d = c.dischi[i]; const b = el.querySelector('.rec-sold');
    if (venduto(d) && !b) el.insertAdjacentHTML('beforeend', '<b class="rec-sold">Venduto</b>');
  }));
}

/* misure della cassetta in pixel, ricalcolate al resize */
export function geometry() {
  const mob = innerWidth < 760;
  const R = Math.round(mob ? Math.min(innerWidth * 0.5, innerHeight * 0.27, 230) : Math.min(innerHeight * 0.38, innerWidth * 0.24, 330));
  const n = 14, p = R * 0.05, gap = R * (mob ? 0.05 : 0.045);
  const F = R * 0.55; // spazio davanti: i dischi sfogliati si appoggiano al bordo della cassetta
  const W = R + p * 2, D = n * gap + p * 2 + F, H = R * 0.42;
  C.geo = { R, p, gap, W, D, H, n, F };
  document.documentElement.style.setProperty('--R', R + 'px');
  C.crates.forEach(c => {
    const s = c.crate.style;
    s.setProperty('--W', W + 'px'); s.setProperty('--D', D + 'px'); s.setProperty('--H', H + 'px');
    c.crate.querySelector('.cf-bottom').style.transform = `translate3d(${-W / 2}px,${-D / 2}px,0) rotateX(90deg)`;
    c.crate.querySelector('.cf-front').style.transform = `translate3d(${-W / 2}px,${-H}px,${D / 2}px)`;
    c.crate.querySelector('.cf-back').style.transform = `translate3d(${-W / 2}px,${-H * 1.05}px,${-D / 2}px)`;
    c.crate.querySelector('.cf-left').style.transform = `translate3d(${-D / 2 - W / 2}px,${-H}px,0) rotateY(90deg)`;
    c.crate.querySelector('.cf-right').style.transform = `translate3d(${-D / 2 + W / 2}px,${-H}px,0) rotateY(-90deg)`;
    if (c.built) layoutRecs(c);
  });
}

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* il cuore: posizione e inclinazione di ogni disco dato pos (indice frazionario) */
export function layoutRecs(c) {
  const { R, p, gap, D, H, F } = C.geo;
  const pos = c.F.pos, cur = Math.floor(pos + 1e-4), f = pos - cur;
  const L = R * 0.2; // quanto si alza il disco che stai guardando
  c.recs.forEach((el, i) => {
    const k = pos - i;
    // sfogliato: si appoggia sul bordo davanti (o sul disco prima), un po' meno inclinato ogni volta
    const full = Math.min(64, Math.atan2(p + F + (i + 0.5) * gap - i * gap * 1.35, H) * 180 / Math.PI);
    let a = 0, lift = 0; // dietro: dritti e paralleli, così non si compenetrano
    if (k <= 0) a = 0;
    else if (k < 1) a = full * (1 - Math.pow(1 - k, 2.2));
    else a = full;
    if (i === cur) lift = L * (1 - smooth(0, 0.4, f));
    else if (i === cur + 1) lift = L * smooth(0.6, 1, f);
    const z = D / 2 - p - F - (i + 0.5) * gap;
    el.style.transform = `translate3d(${-R / 2}px,${-R - lift}px,${z}px) rotateX(${-a}deg)`;
    // ombra: più scuro chi è dietro e chi è già sfogliato
    const sh = k > 0 ? Math.min(0.45, 0.08 + Math.min(k, 6) * 0.05) : Math.min(0.6, -k * 0.09);
    el.style.setProperty('--sh', sh.toFixed(3));
    el.classList.toggle('is-cur', i === Math.round(pos));
  });
  const idx = Math.round(pos);
  if (c.last !== idx) {
    if (c.last !== undefined && c.g === C.g) flick(Math.abs(c.F.vel || 1));
    c.last = idx;
    if (c.g === C.g) C.onIndex(c.dischi[idx], c.g, idx);
  }
}

export const active = () => C.crates[C.g];
export const currentDisco = () => { const c = active(); return c.dischi[Math.round(c.F.pos)]; };

export function goTo(i, opts = {}) {
  const c = active(); if (!c) return;
  const max = c.dischi.length - 1;
  i = Math.max(0, Math.min(max, i));
  gsap.killTweensOf(c.F);
  gsap.to(c.F, { pos: i, duration: RM ? 0 : opts.d || Math.min(1.1, 0.35 + Math.abs(i - c.F.pos) * 0.06), ease: opts.ease || 'power3.out', onUpdate: () => layoutRecs(c) });
}
export const step = dir => goTo(Math.round(active().F.pos) + dir);

/* ------------------------------------------------------------ */
/* Input: trascinamento (con inerzia), rotella, frecce           */
/* ------------------------------------------------------------ */
export function bindInput(stage, track, slotW) {
  let down = null, axis = null, moved = false, startPos = 0, startX = 0;
  const PX = () => C.geo.R * 0.24; // pixel di trascinamento per un disco

  stage.addEventListener('pointerdown', e => {
    if (C.locked || e.button > 0) return;
    if (e.target.closest('.no-drag')) return;
    const c = active();
    gsap.killTweensOf(c.F);
    down = { x: e.clientX, y: e.clientY, t: performance.now() }; axis = null; moved = false;
    startPos = c.F.pos; startX = gsap.getProperty(track, 'x');
    InertiaPlugin.track(c.F, 'pos');
    addEventListener('pointermove', move, { passive: false });
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  function move(e) {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!axis && Math.hypot(dx, dy) > 7) { axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'; moved = true; stage.classList.add('dragging'); }
    if (axis === 'y') {
      const c = active(), max = c.dischi.length - 1;
      let p = startPos + dy / PX();
      if (p < 0) p = p * 0.3; if (p > max) p = max + (p - max) * 0.3; // elastico ai bordi
      c.F.pos = p; c.F.vel = Math.abs(dy) / 200; layoutRecs(c);
    } else if (axis === 'x') {
      let x = startX + dx;
      if ((C.g === 0 && dx > 0) || (C.g === GENERI.length - 1 && dx < 0)) x = startX + dx * 0.3;
      gsap.set(track, { x });
      track.style.setProperty('--tilt', Math.max(-1, Math.min(1, dx / 300)).toFixed(3));
    }
  }
  function up() {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    stage.classList.remove('dragging');
    if (!down) return;
    const c = active(), max = c.dischi.length - 1;
    if (axis === 'y') {
      gsap.to(c.F, {
        inertia: { pos: { velocity: 'auto', min: 0, max, end: v => Math.round(Math.max(0, Math.min(max, v))) }, resistance: 260 },
        onUpdate: () => layoutRecs(c), onComplete: () => InertiaPlugin.untrack(c.F),
      });
    } else if (axis === 'x') {
      const dx = gsap.getProperty(track, 'x') - startX;
      const dir = dx < -slotW() * 0.14 ? 1 : dx > slotW() * 0.14 ? -1 : 0;
      setGenre(C.g + dir);
    }
    if (moved) { C.justDragged = true; setTimeout(() => (C.justDragged = false), 60); }
    down = null;
  }

  // rotella e trackpad
  let acc = 0, snapT = 0, hx = 0, hLock = 0;
  stage.addEventListener('wheel', e => {
    if (C.locked) return;
    e.preventDefault();
    const c = active(), max = c.dischi.length - 1;
    const dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY, dx = e.deltaMode === 1 ? e.deltaX * 30 : e.deltaX;
    if (Math.abs(dx) > Math.abs(dy) * 1.2 || e.shiftKey) {
      const now = performance.now();
      if (now < hLock) return;
      hx += e.shiftKey ? dy : dx;
      if (Math.abs(hx) > 70) { setGenre(C.g + Math.sign(hx)); hx = 0; hLock = now + 650; }
      return;
    }
    if (!c.wheeling) { acc = c.F.pos; c.wheeling = true; }
    acc = Math.max(-0.4, Math.min(max + 0.4, acc + dy / 110));
    gsap.to(c.F, { pos: acc, duration: 0.45, ease: 'power2.out', overwrite: true, onUpdate: () => layoutRecs(c) });
    c.F.vel = Math.min(3, Math.abs(dy) / 60);
    clearTimeout(snapT);
    snapT = setTimeout(() => {
      c.wheeling = false;
      const t = Math.round(Math.max(0, Math.min(max, acc)));
      gsap.to(c.F, { pos: t, duration: 0.6, ease: 'back.out(2.2)', overwrite: true, onUpdate: () => layoutRecs(c) });
    }, 130);
  }, { passive: false });
}

/* cambio cassetta: scivolamento laterale con un leggero rimbalzo */
export function setGenre(gi, instant) {
  gi = Math.max(0, Math.min(GENERI.length - 1, gi));
  const changed = gi !== C.g;
  C.g = gi;
  buildRecs(gi); buildRecs(gi + 1); buildRecs(gi - 1);
  const track = document.getElementById('track');
  const x = -C.slotX(gi);
  const from = gsap.getProperty(track, 'x');
  const dir = Math.sign(x - from);
  gsap.killTweensOf(track);
  if (RM || instant) gsap.set(track, { x });
  else {
    gsap.to(track, { x, duration: 0.85, ease: 'back.out(1.35)' });
    gsap.fromTo(track, { '--tilt': dir * 0.9 }, { '--tilt': 0, duration: 1.1, ease: 'elastic.out(1, 0.45)' });
  }
  C.crates.forEach((c, i) => { c.el.classList.toggle('is-on', i === gi); gsap.to(c.el.querySelector('.cam'), { opacity: i === gi ? 1 : 0.3, duration: RM || instant ? 0 : 0.5, overwrite: 'auto' }); });
  if (changed && !instant) thud();
  const c = active();
  c.last = undefined; layoutRecs(c);
  C.onGenre(gi);
}
