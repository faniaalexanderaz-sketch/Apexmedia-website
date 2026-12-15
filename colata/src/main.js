import { gsap } from 'gsap';
import { F, FM, FILTRI, OGGI, statusNow, romeNow, esc, DISCLAIMER } from './data.js';
import { STATIONS, buildStations } from './stations.js';
import { Sound } from './sound.js';
import { pallina, tutteLePalline } from './palline.js';
import { openGusto, initGusto } from './gusto.js';
import { buildIndex } from './indice.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const isMobile = () => innerWidth < 761;
if (RM) document.documentElement.classList.add('rm');
if (FINE) document.documentElement.classList.add('fine');

/* ------------------------------------------------------------------ */
/* 1. Costruzione del bancone                                          */
/* ------------------------------------------------------------------ */
const shop = $('#shop'), back = $('#back'), front = $('#front'), wall = $('#wall');
const html = buildStations();
back.innerHTML = html.back;
front.innerHTML = html.front;

/* ------------------------------------------------------------------ */
/* 2. Motore dello scorrimento orizzontale                             */
/* ------------------------------------------------------------------ */
const S = { s: 0, target: 0, max: 0, vel: 0, drag: null, lastS: 0 };
let stationsX = []; // {id, x, w}
let pxItems = [];   // elementi con parallasse
let stickyEl = null, vetrina = null, stickyW = 0;

function layout() {
  const vw = innerWidth;
  const total = back.scrollWidth;
  S.max = Math.max(0, total - vw);
  stationsX = STATIONS.map(st => { const el = $(`.st-${st.id}`, back); return { id: st.id, n: st.n, x: el.offsetLeft, w: el.offsetWidth }; });
  vetrina = stationsX[0];
  stickyEl = $('#filters'); stickyW = 0;
  // posizioni "a riposo" degli elementi con parallasse, in coordinate della traccia
  pxItems = $$('[data-px]').map(el => { el.style.translate = ''; const r = el.getBoundingClientRect(); return { el, k: parseFloat(el.dataset.px), cx: r.left + r.width / 2 + S.s }; });
  S.target = clamp(S.target); S.s = clamp(S.s);
  apply(true);
}
const clamp = v => Math.max(0, Math.min(S.max, v));

let rafPrev = performance.now();
function apply(force) {
  const vw = innerWidth, s = S.s;
  const t = `translate3d(${-s}px,0,0)`;
  back.style.transform = t; front.style.transform = t;
  wall.style.setProperty('--wx', `${(-s * 0.6).toFixed(1)}px`);
  if (!RM) for (const p of pxItems) {
    // fuori dallo schermo la parallasse resta ferma al suo valore limite: niente salti
    const d = Math.max(-vw * 1.2, Math.min(vw * 1.2, p.cx - s - vw / 2));
    const v = (d * p.k).toFixed(1);
    if (v !== p.v || force) { p.v = v; p.el.style.translate = `${v}px 0`; }
  }
  if (stickyEl && vetrina) {
    const m = isMobile() ? 14 : 28;
    const w = stickyW || (stickyW = stickyEl.offsetWidth);
    const x = Math.max(0, Math.min(vetrina.w - w - m * 2 - 60, s - vetrina.x));
    stickyEl.style.translate = `${x}px 0`;
  }
  updateRail();
}

function tick(now) {
  const dt = Math.min(64, now - rafPrev) / 16.667; rafPrev = now;
  const prev = S.s;
  if (RM) S.s = S.target;
  else {
    const k = S.drag ? 0.32 : 0.085;
    S.s += (S.target - S.s) * (1 - Math.pow(1 - k, dt));
    if (Math.abs(S.target - S.s) < 0.05) S.s = S.target;
  }
  const v = (S.s - prev) / dt;
  S.vel += (v - S.vel) * 0.2;
  if (S.s !== prev) apply();
  swingTags(dt);
  if (melt && !overlayOpen()) melt.render(now / 1000);
  requestAnimationFrame(tick);
}

/* i cartellini infilzati nel gelato oscillano quando la vetrina si muove */
const tagState = [];
function swingTags(dt) {
  if (RM) return;
  const tags = tagEls || [];
  for (let i = 0; i < tags.length; i++) {
    const st = tagState[i] || (tagState[i] = { a: 0, v: 0 });
    const force = -S.vel * 0.06;
    st.v += (force - st.a * 0.12 - st.v * 0.12) * dt;
    st.a += st.v * dt;
    const a = Math.max(-14, Math.min(14, st.a));
    if (Math.abs(a) > 0.02 || st.was) { tags[i].style.rotate = `${a.toFixed(2)}deg`; st.was = Math.abs(a) > 0.02; }
  }
}
let tagEls = [];

export function goTo(x, instant = false) { S.target = clamp(x); if (instant) { S.s = S.target; apply(true); } }
function goStation(id) {
  const st = stationsX.find(s => s.id === id); if (!st) return;
  const vw = innerWidth;
  goTo(st.id === 'vetrina' ? 0 : st.x - (st.w < vw ? (vw - st.w) / 2 : 0));
}

const overlayOpen = () => !!document.querySelector('.gusto:not([hidden]), .banco:not([hidden]), .ordine:not([hidden]), .indice:not([hidden])');

/* rotellina e trackpad: verticale o orizzontale, la vetrina va di lato */
addEventListener('wheel', e => {
  if (overlayOpen()) return;
  if (e.target.closest && e.target.closest('.clip, .chalk ol')) {
    const sc = e.target.closest('.clip, .chalk ol');
    if (sc.scrollHeight > sc.clientHeight + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;
  }
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerWidth : 1;
  const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
  S.target = clamp(S.target + d * 1.15);
}, { passive: false });

/* trascinamento e swipe, con inerzia */
let suppressClick = false;
shop.addEventListener('pointerdown', e => {
  if (e.button !== 0 || overlayOpen()) return;
  if (e.target.closest('input, textarea, select, summary, a')) return;
  S.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: S.target, moved: false, hist: [[performance.now(), e.clientX, e.clientY]], axis: null, type: e.pointerType };
});
addEventListener('pointermove', e => {
  const d = S.drag; if (!d || e.pointerId !== d.id) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.moved) {
    if (Math.hypot(dx, dy) < 8) return;
    d.moved = true; d.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    shop.classList.add('dragging');
  }
  const dd = d.axis === 'x' ? dx : dy;
  S.target = clamp(d.t0 - dd * (d.type === 'touch' ? 1.2 : 1));
  d.hist.push([performance.now(), e.clientX, e.clientY]); if (d.hist.length > 6) d.hist.shift();
}, { passive: true });
const endDrag = e => {
  const d = S.drag; if (!d || (e && e.pointerId !== d.id)) return;
  if (d.moved) {
    suppressClick = true; setTimeout(() => suppressClick = false, 60);
    const h = d.hist, a = h[0], b = h[h.length - 1], dt = Math.max(16, b[0] - a[0]);
    const v = (d.axis === 'x' ? (b[1] - a[1]) : (b[2] - a[2])) / dt; // px/ms
    if (!RM && performance.now() - b[0] < 90) S.target = clamp(S.target - v * 320);
  }
  S.drag = null; shop.classList.remove('dragging');
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
shop.addEventListener('click', e => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); } }, true);

/* tastiera */
addEventListener('keydown', e => {
  if (overlayOpen()) return;
  if (e.target.closest && e.target.closest('input, textarea, select, details summary')) { if (!['PageDown', 'PageUp'].includes(e.key)) return; }
  const step = innerWidth * 0.6;
  const map = { ArrowRight: step, ArrowDown: step, PageDown: innerWidth * 0.9, ArrowLeft: -step, ArrowUp: -step, PageUp: -innerWidth * 0.9 };
  if (e.key in map) { e.preventDefault(); S.target = clamp(S.target + map[e.key]); }
  else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
  else if (e.key === 'End') { e.preventDefault(); goTo(S.max); }
  else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); S.target = clamp(S.target + (e.shiftKey ? -1 : 1) * innerWidth * 0.8); }
});

/* il fuoco da tastiera porta la vetrina dove serve */
shop.addEventListener('focusin', e => {
  const el = e.target; if (!el.getBoundingClientRect) return;
  const r = el.getBoundingClientRect(), vw = innerWidth, m = 80;
  const leftNow = r.left + (S.s - S.s); // posizione a schermo attuale
  if (leftNow < m || r.right > vw - m) {
    S.target = clamp(S.s + r.left + r.width / 2 - vw / 2);
    if (RM) { S.s = S.target; apply(); }
  }
  shop.scrollLeft = 0; shop.scrollTop = 0; back.parentElement.scrollLeft = 0;
});
shop.addEventListener('scroll', () => { shop.scrollLeft = 0; shop.scrollTop = 0; });

/* ------------------------------------------------------------------ */
/* 3. Binario in basso: dove sei lungo il bancone                       */
/* ------------------------------------------------------------------ */
const railList = $('#railList'), railBar = $('#railBar'), railNow = $('#railNow');
railList.innerHTML = STATIONS.filter(s => s.id !== 'fine').map(s => `<li><button type="button" data-go="${s.id}">${s.n}</button></li>`).join('');
let curSt = '';
function updateRail() {
  const p = S.max ? S.s / S.max : 0;
  railBar.style.transform = `scaleX(${p.toFixed(4)})`;
  const probe = S.s + innerWidth * 0.45;
  let cur = stationsX[0];
  for (const st of stationsX) if (st.x <= probe) cur = st;
  if (cur && cur.id !== curSt) {
    curSt = cur.id;
    $$('button', railList).forEach(b => b.setAttribute('aria-current', b.dataset.go === cur.id ? 'true' : 'false'));
    railNow.textContent = cur.n;
  }
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (!g) return;
  goStation(g.dataset.go);
  Sound.tick();
});
$('#railPrev').addEventListener('click', () => { const i = stationsX.findIndex(s => s.id === curSt); const s = stationsX[Math.max(0, i - (S.s > stationsX[i].x + 20 ? 0 : 1))]; goStation(s.id); });
$('#railNext').addEventListener('click', () => { const i = stationsX.findIndex(s => s.id === curSt); goStation(stationsX[Math.min(stationsX.length - 1, i + 1)].id); });
$('#markHome').addEventListener('click', e => { e.preventDefault(); goTo(0); closeAllOverlays(); });

/* ------------------------------------------------------------------ */
/* 4. Vetrina: filtri e vaschette                                      */
/* ------------------------------------------------------------------ */
const tubBtns = $$('.tub');
tagEls = $$('.tub .tag');
let filtro = null;
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('.ftag'); if (!b) return;
  filtro = filtro === b.dataset.f ? null : b.dataset.f;
  $$('.ftag').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === filtro));
  const test = filtro ? FILTRI.find(x => x.k === filtro).test : () => true;
  let n = 0, first = null;
  tubBtns.forEach((t, i) => {
    const ok = test(F[i]);
    t.classList.toggle('closed', !ok);
    t.setAttribute('aria-hidden', ok ? 'false' : 'true');
    t.tabIndex = ok ? 0 : -1;
    if (ok) { n++; if (!first) first = t; }
  });
  $('#fCount').textContent = filtro ? `${n} gusti su 18. Le altre vaschette restano coperte.` : '';
  Sound.tick();
  // se il primo gusto aperto è fuori vista, ci si sposta lì
  if (first && filtro) { const r = first.getBoundingClientRect(); if (r.left > innerWidth * 0.8 || r.right < 0) goTo(S.s + r.left - innerWidth * 0.25); }
});
$('#tubs').addEventListener('click', e => {
  const b = e.target.closest('.tub'); if (!b || b.classList.contains('closed')) return;
  openGusto(b.dataset.id, b);
});

/* ------------------------------------------------------------------ */
/* 5. Che tempo fa?                                                    */
/* ------------------------------------------------------------------ */
let oggiPick = null;
const meteo = $('#meteo');
async function pickMeteo(b) {
  $$('.mtag', meteo).forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
  const o = OGGI[b.dataset.w], h = romeNow().getHours(), slot = h < 15 ? 0 : h < 19 ? 1 : 2, f = FM[o.id];
  oggiPick = f.id;
  $('#oggiName').textContent = f.n;
  $('#oggiWhy').textContent = o.why[slot];
  $('#oggiAdd').hidden = false;
  const cv = $('#oggiBall'), x = cv.getContext('2d');
  const sp = await pallina(f.id, 's');
  x.clearRect(0, 0, cv.width, cv.height);
  const sw = sp.width || sp.naturalWidth, sh = sp.height || sp.naturalHeight, sc = Math.min(cv.width / sw, cv.height / sh);
  x.drawImage(sp, (cv.width - sw * sc) / 2, cv.height - sh * sc, sw * sc, sh * sc);
  if (!RM) gsap.fromTo(cv, { y: -260, scaleY: 1.1, scaleX: 0.92 }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.9, ease: 'bounce.out', onStart: () => setTimeout(() => Sound.plop(0.8), 380) });
  else Sound.plop(0.6);
}
meteo.addEventListener('click', e => { const b = e.target.closest('.mtag'); if (b) pickMeteo(b); });
meteo.addEventListener('keydown', e => {
  const bs = $$('.mtag', meteo), i = bs.indexOf(document.activeElement); if (i < 0) return;
  let n = -1;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % bs.length;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + bs.length) % bs.length;
  if (n >= 0) { e.preventDefault(); e.stopPropagation(); bs[n].focus(); pickMeteo(bs[n]); }
});
$$('.mtag', meteo).forEach((b, i) => b.tabIndex = i === 0 ? 0 : -1);
$('#oggiAdd').addEventListener('click', () => openBanco({ add: oggiPick }));

/* ------------------------------------------------------------------ */
/* 6. Aperto o chiuso, adesso                                          */
/* ------------------------------------------------------------------ */
function renderStatus() {
  const s = statusNow();
  $('#statusT').textContent = s.t; $('#statusS').textContent = s.s ? '· ' + s.s : '';
  $('#status').classList.toggle('open', s.open);
  const rc = $('#rcStatus'); rc.querySelector('b').textContent = s.t; rc.querySelector('span').textContent = s.s;
  rc.classList.toggle('open', s.open);
}
renderStatus(); setInterval(renderStatus, 60000);

/* ------------------------------------------------------------------ */
/* 7. Pannelli: coppetta (fisica), ordine, indice                      */
/* ------------------------------------------------------------------ */
let bancoMod = null, ordineMod = null;
async function openBanco(opts = {}) {
  if (!bancoMod) bancoMod = await import('./banco.js');
  bancoMod.openBanco(opts, dialogs);
}
async function openOrdine(size) {
  if (!ordineMod) ordineMod = await import('./ordine.js');
  ordineMod.openOrdine(size, dialogs);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open-banco]');
  if (b) { if (b.closest('.indice')) closeIndex(false); openBanco({ vessel: b.dataset.openBanco || null, add: b.dataset.add || null }); return; }
  const o = e.target.closest('[data-order]');
  if (o) { if (o.closest('.indice')) closeIndex(false); openOrdine(o.dataset.order); return; }
  const ix = e.target.closest('[data-open-index]');
  if (ix) { e.preventDefault(); openIndex(); }
});

/* gestione comune dei pannelli: inert sul resto, Esc, fuoco di ritorno */
const outside = () => [shop, $('#rail'), $('.corner'), $('#markHome'), $('.skip')];
export const dialogs = {
  stack: [],
  open(el, onClose) {
    this.stack.push({ el, onClose, last: document.activeElement });
    outside().forEach(x => x && (x.inert = true));
    this.stack.slice(0, -1).forEach(d => d.el.inert = true);
    document.documentElement.classList.add('ov');
  },
  close(el) {
    const i = this.stack.findIndex(d => d.el === el); if (i < 0) return;
    const [d] = this.stack.splice(i, 1);
    if (this.stack.length) this.stack[this.stack.length - 1].el.inert = false;
    else { outside().forEach(x => x && (x.inert = false)); document.documentElement.classList.remove('ov'); }
    if (d.last && d.last.focus && document.contains(d.last)) d.last.focus({ preventScroll: true });
  },
  top() { return this.stack[this.stack.length - 1]; }
};
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const t = dialogs.top(); if (t && t.onClose) { e.preventDefault(); t.onClose(); }
});
function closeAllOverlays() {
  [...dialogs.stack].reverse().forEach(d => d.onClose && d.onClose(true));
}

/* indice */
const ix = $('#indice');
buildIndex($('#ixIn'));
function openIndex() {
  if (!ix.hidden) return;
  ix.hidden = false; $('#indexBtn').setAttribute('aria-expanded', 'true');
  dialogs.open(ix, () => closeIndex());
  ix.scrollTop = 0;
  if (!RM) gsap.fromTo(ix, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'power3.inOut' });
  $('#ixTitle').focus();
}
function closeIndex(anim = true) {
  if (ix.hidden) return;
  const done = () => { ix.hidden = true; $('#indexBtn').setAttribute('aria-expanded', 'false'); dialogs.close(ix); };
  if (RM || !anim) done(); else gsap.to(ix, { clipPath: 'inset(100% 0 0 0)', duration: 0.45, ease: 'power3.inOut', onComplete: done });
}
ix.addEventListener('click', e => {
  if (e.target.closest('[data-close-index]')) closeIndex();
  const g = e.target.closest('[data-ix-go]');
  if (g) { closeIndex(false); goStation(g.dataset.ixGo); }
});

/* ------------------------------------------------------------------ */
/* 8. Cursore: una paletta da gelato (solo mouse)                      */
/* ------------------------------------------------------------------ */
if (FINE) {
  const cur = $('#cursor'), lbl = $('#cursorLbl');
  let mx = -100, my = -100, cx = -100, cy = -100, rot = 0, shown = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!shown) { shown = true; cx = mx; cy = my; cur.classList.add('on'); }
    const t = e.target.closest ? e.target : null;
    const over = t && t.closest('.tub:not(.closed), .obj, .box, button, a, summary, [role="radio"], .ftag, canvas.b-cv');
    const text = t && t.closest('input, textarea, select');
    cur.classList.toggle('hot', !!over);
    cur.classList.toggle('hide', !!text);
    const tub = t && t.closest('.tub:not(.closed)');
    lbl.textContent = tub ? 'Assaggia' : (t && t.closest('canvas.b-cv') ? 'Prendi' : '');
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  addEventListener('pointerdown', () => cur.classList.add('press'));
  addEventListener('pointerup', () => cur.classList.remove('press'));
  gsap.ticker.add(() => {
    const k = RM ? 1 : 0.35;
    const vx = mx - cx;
    cx += (mx - cx) * k; cy += (my - cy) * k;
    rot += ((Math.max(-30, Math.min(30, vx * 0.9))) - rot) * 0.15;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    cur.style.setProperty('--rot', rot.toFixed(1) + 'deg');
  });
}

/* ------------------------------------------------------------------ */
/* 9. Suono                                                            */
/* ------------------------------------------------------------------ */
$('#soundBtn').addEventListener('click', e => {
  const on = Sound.toggle();
  const b = e.currentTarget; b.setAttribute('aria-pressed', on);
  b.querySelector('.snd-t').textContent = on ? 'Suono: acceso' : 'Suono: spento';
  b.setAttribute('aria-label', on ? 'Suono acceso: tocca per spegnerlo' : 'Suono spento: tocca per accenderlo');
  if (on) setTimeout(() => Sound.plop(0.8), 60);
});
$('#soundBtn').setAttribute('aria-label', 'Suono spento: tocca per accenderlo');

/* ------------------------------------------------------------------ */
/* 10. Titoli che colano (WebGL, caricato dopo)                         */
/* ------------------------------------------------------------------ */
let melt = null;
async function startMelt() {
  if (RM) return;
  const low = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory && navigator.deviceMemory < 2);
  if (low) return;
  try {
    const m = await import('./melt.js');
    melt = m.initMelt($('#meltCv'), $$('.mt'), { mobile: isMobile() });
  } catch (err) { melt = null; }
}

/* ------------------------------------------------------------------ */
/* 11. Loader: una goccia cade e riempie la parola                     */
/* ------------------------------------------------------------------ */
function loader() {
  const L = $('#loader');
  let seen = false; try { seen = localStorage.getItem('colata:visto') === '1'; localStorage.setItem('colata:visto', '1'); } catch (e) { seen = true; }
  if (seen || RM) { L.remove(); return Promise.resolve(); }
  L.hidden = false;
  return new Promise(res => {
    const fill = $('#ldFill');
    const tl = gsap.timeline({ onComplete: () => { L.remove(); res(); } });
    tl.fromTo('#ldDrop', { y: -40, scaleY: 1.3, transformOrigin: '50% 100%' }, { y: 120, scaleY: 1, duration: 0.42, ease: 'power2.in' })
      .to('#ldDrop', { scaleX: 2.6, scaleY: 0.2, opacity: 0, duration: 0.14, ease: 'power1.out' })
      .fromTo(fill, { y: 0 }, { y: -170, duration: 0.6, ease: 'power2.out' }, '-=.08')
      .to(fill, { attr: { d: 'M0 260 Q75 270 150 260 T300 260 T450 260 T600 260 V400 H0Z' }, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '<')
      .to(L, { clipPath: 'inset(0 0 100% 0)', duration: 0.38, ease: 'power3.in' }, '+=.04');
  });
}

/* ------------------------------------------------------------------ */
/* 12. Ingresso della vetrina                                          */
/* ------------------------------------------------------------------ */
function intro() {
  if (RM) return;
  const vis = tubBtns.slice(0, isMobile() ? 3 : 6);
  gsap.from(vis, { y: 60, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.07 });
  gsap.from('.sign-side > *', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, delay: 0.15 });
  gsap.from('.glass', { opacity: 0, duration: 1.2, ease: 'power2.out' });
  // un invito a scorrere: la vetrina scivola un poco e torna
  gsap.to(S, { target: 70, duration: 0.7, delay: 1.3, ease: 'power2.inOut', yoyo: true, repeat: 1, onUpdate: () => { S.target = clamp(S.target); } });
}

/* ------------------------------------------------------------------ */
/* Avvio                                                               */
/* ------------------------------------------------------------------ */
initGusto({
  dialogs,
  openBanco: id => openBanco({ add: id }),
  reveal: tub => { const r = tub.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) goTo(S.s + r.left + r.width / 2 - innerWidth / 2, true); }
});
let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); }, 120); });
// le immagini delle vaschette cambiano la larghezza: rifaccio la mappa quando arrivano
document.fonts.ready.then(() => layout());
layout();
requestAnimationFrame(tick);

/* posizione salvata (torna dove eri) */
try { const p = sessionStorage.getItem('colata:pos'); if (p) goTo(+p, true); } catch (e) {}
addEventListener('pagehide', () => { try { sessionStorage.setItem('colata:pos', String(Math.round(S.s))); } catch (e) {} });

loader().then(() => {
  intro();
  const go = () => document.fonts.ready.then(startMelt);
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 600 }); else setTimeout(go, 200);
});

/* pre-carica le palline mentre si guarda la vetrina */
setTimeout(() => tutteLePalline('s').catch(() => {}), 2500);

export { goStation };
