import { gsap } from 'gsap';
import { GENERI, disco, genere, esc, euro } from './data.js';
import * as K from './crate.js';
import { initDetail, openDisco, isOpen, onSwap, renderInfo } from './detail.js';
import { initCart, openDrawer } from './cart.js';
import { initCatalog, openCatalog, catalogOpen } from './catalog.js';
import * as St from './store.js';
import { soundOn, setSound } from './sfx.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (RM) document.documentElement.classList.add('rm');

const stage = $('#stage'), track = $('#track'), now = $('#now');

/* -------- toast -------- */
let toastT;
function toast(msg, azione) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${azione === 'carrello' ? '<button type="button" class="lnk or" data-toast-cart>Vai al carrello</button>' : ''}`;
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
}
$('#toast').addEventListener('click', e => { if (e.target.closest('[data-toast-cart]')) { $('#toast').classList.remove('on'); openDrawer('cart'); } });

/* -------- contatori -------- */
function counts() {
  const s = St.state();
  $('#cartN').textContent = s.cart.length; $('#wishN').textContent = s.wish.length;
  $('#cartBtn').setAttribute('aria-label', `Carrello, ${s.cart.length} ${s.cart.length === 1 ? 'disco' : 'dischi'}`);
  $('#wishBtn').setAttribute('aria-label', `Lista dei desideri, ${s.wish.length}`);
}
St.onChange(() => { counts(); renderNow(); K.refreshSold(); if (isOpen()) renderInfo(); });

/* -------- fonts prima delle copertine (canvas) -------- */
await Promise.race([
  Promise.all(['900 40px "Darker Grotesque"', '400 12px "Space Mono"', '700 12px "Space Mono"'].map(f => document.fonts.load(f))),
  new Promise(r => setTimeout(r, 2500)),
]);

/* -------- le cassette -------- */
const slotW = () => $('.slot', track)?.offsetWidth || innerWidth;
K.C.slotX = gi => { const s = track.children[gi]; return s.offsetLeft + s.offsetWidth / 2 - innerWidth / 2; };
K.buildCrates(track);

$('#gList').innerHTML = GENERI.map((g, i) => `<li><button type="button" data-gi="${i}" aria-current="false"><span class="mono">${String(i + 1).padStart(2, '0')}</span>${esc(g.nome)}</button></li>`).join('');

K.C.onGenre = gi => {
  const g = GENERI[gi];
  $$('#gList button').forEach((b, i) => b.setAttribute('aria-current', i === gi));
  const bg = $('#bigGenre');
  if (bg.textContent !== g.nome) {
    if (RM) bg.textContent = g.nome;
    else gsap.timeline().to(bg, { xPercent: -8, autoAlpha: 0, duration: 0.2, ease: 'power2.in' })
      .add(() => { bg.textContent = g.nome; }).fromTo(bg, { xPercent: 8, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' });
  }
  $('#gPrev').disabled = gi === 0; $('#gNext').disabled = gi === GENERI.length - 1;
  history.replaceState(null, '', `#${g.id}`);
};
K.C.onIndex = () => renderNow();

function renderNow() {
  const c = K.active(); if (!c) return;
  const i = Math.round(c.F.pos), d = c.dischi[i]; if (!d) return;
  const sold = St.venduto(d), w = St.inWish(d.id), inC = St.inCart(d.id);
  $('#flipN').textContent = `${String(i + 1).padStart(2, '0')}/${c.dischi.length}`;
  $('#flipUp').disabled = i === 0; $('#flipDown').disabled = i === c.dischi.length - 1;
  now.innerHTML = `
    <p class="n-k mono">${esc(genere(d.genere).nome)} · ${d.anno}${d.stato === 'n' && !sold ? ' · <em>appena arrivato</em>' : ''}</p>
    <h2 class="n-a">${esc(d.artista)}</h2>
    <p class="n-t">${esc(d.titolo)}</p>
    <p class="n-g mono"><span title="Condizione del vinile">Vinile <b>${d.vinile}</b></span><span title="Condizione della copertina">Copertina <b>${d.copertina}</b></span></p>
    <p class="n-p mono">${sold ? '<s>' + euro(d.prezzo) + '</s> Venduto' : euro(d.prezzo)}</p>
    <div class="n-act">
      <button class="btn btn-or" type="button" data-now="open">${sold ? 'Guarda e fatti avvisare' : 'Tira fuori e ascolta'}</button>
      ${sold ? '' : inC ? '<button class="btn btn-ghost" type="button" data-now="gocart">Nel carrello</button>' : `<button class="btn btn-ghost" type="button" data-now="cart">Al carrello</button>`}
      <button class="btn btn-ghost sq-w${w ? ' is-on' : ''}" type="button" data-now="wish" aria-pressed="${w}" aria-label="Lista dei desideri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
    </div>`;
}
now.addEventListener('click', e => {
  const b = e.target.closest('[data-now]'); if (!b) return;
  const d = K.currentDisco();
  if (b.dataset.now === 'open') pullOut(d);
  if (b.dataset.now === 'cart') { St.addCart(d.id); toast(`“${d.titolo}” è nel carrello`, 'carrello'); }
  if (b.dataset.now === 'gocart') openDrawer('cart');
  if (b.dataset.now === 'wish') toast(St.toggleWish(d.id) ? 'Aggiunto alla lista dei desideri' : 'Tolto dalla lista dei desideri');
});

/* clic sui dischi: quello davanti si tira fuori, gli altri si raggiungono */
track.addEventListener('click', e => {
  if (K.C.justDragged) return;
  const r = e.target.closest('.rec');
  const slot = e.target.closest('.slot');
  if (slot && +slot.dataset.gi !== K.C.g) { K.setGenre(+slot.dataset.gi); return; }
  if (!r) return;
  const i = +r.dataset.i, c = K.active();
  if (i === Math.round(c.F.pos)) pullOut(c.dischi[i]); else K.goTo(i);
});

function recEl(d) { const c = K.C.crates.find(x => x.dischi.includes(d)); return c?.recs[c.dischi.indexOf(d)]; }
function pullOut(d) {
  if (isOpen()) return;
  const gi = GENERI.findIndex(g => g.id === d.genere);
  const c = K.C.crates[gi];
  K.C.locked = true;
  const go = () => openDisco(d, c.dischi, recEl(d));
  if (gi !== K.C.g || Math.round(c.F.pos) !== c.dischi.indexOf(d)) {
    if (gi !== K.C.g) K.setGenre(gi, true);
    c.F.pos = c.dischi.indexOf(d); K.layoutRecs(c);
    requestAnimationFrame(go);
  } else go();
}
onSwap(d => { const c = K.active(); const i = c.dischi.indexOf(d); if (i >= 0) { const prev = recEl(K.currentDisco()); if (prev) prev.style.visibility = ''; c.F.pos = i; K.layoutRecs(c); const el = recEl(d); if (el) el.style.visibility = 'hidden'; } });

initDetail({
  toast, openCart: () => openDrawer('cart'),
  getFromEl: d => recEl(d),
  onClose: () => { K.C.locked = false; renderNow(); $('[data-now="open"]')?.focus({ preventScroll: true }); },
});
initCart({ toast, openDisco: id => pullOut(disco(id)), onCounts: counts, onOrder: () => { K.refreshSold(); renderNow(); } });
initCatalog({ toast, openDisco: id => pullOut(disco(id)) });

/* -------- comandi -------- */
K.bindInput(stage, track, slotW);
$('#flipUp').addEventListener('click', () => K.step(-1));
$('#flipDown').addEventListener('click', () => K.step(1));
$('#gPrev').addEventListener('click', () => K.setGenre(K.C.g - 1));
$('#gNext').addEventListener('click', () => K.setGenre(K.C.g + 1));
$('#gList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) K.setGenre(+b.dataset.gi); });
$('#cartBtn').addEventListener('click', () => openDrawer('cart'));
$('#wishBtn').addEventListener('click', () => openDrawer('wish'));
$$('[data-open-elenco]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openCatalog(); }));
$$('[data-open-negozio]').forEach(b => b.addEventListener('click', () => openCatalog('#elNegozio')));
$('#logo').addEventListener('click', e => { e.preventDefault(); K.setGenre(0); K.goTo(0); });

const sb = $('#soundBtn');
const paintSound = () => { sb.setAttribute('aria-pressed', soundOn()); sb.querySelector('.tb-t').textContent = soundOn() ? 'Suono' : 'Muto'; };
sb.addEventListener('click', () => { setSound(!soundOn()); paintSound(); });
paintSound();

addEventListener('keydown', e => {
  if (isOpen() || catalogOpen() || !$('#drawer').hidden) return;
  if (e.target.closest('input,textarea,select')) return;
  const map = { ArrowDown: () => K.step(1), ArrowUp: () => K.step(-1), ArrowRight: () => K.setGenre(K.C.g + 1), ArrowLeft: () => K.setGenre(K.C.g - 1) };
  if (map[e.key] && !e.target.closest('.top, .genres button, .now')) { e.preventDefault(); map[e.key](); hideHint(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body) { e.preventDefault(); pullOut(K.currentDisco()); }
});

/* -------- suggerimento alla prima visita -------- */
let hinted = false;
function hideHint() { if (hinted) return; hinted = true; gsap.to('#hint', { autoAlpha: 0, duration: 0.4 }); }
stage.addEventListener('pointerdown', hideHint, { once: true });
stage.addEventListener('wheel', hideHint, { once: true, passive: true });

/* -------- resize -------- */
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { K.geometry(); K.setGenre(K.C.g, true); }, 120); });

/* -------- avvio -------- */
counts();
const startG = Math.max(0, GENERI.findIndex(g => `#${g.id}` === location.hash));
K.setGenre(startG, true);
renderNow();
const deep = new URLSearchParams(location.search).get('disco');

if (!RM) {
  // la cassetta arriva sul tavolo e i dischi si fanno sfogliare da soli: si capisce subito il gesto
  const c = K.active();
  gsap.from('.slot.is-on .crate', { y: 90, duration: 1, ease: 'power3.out' });
  gsap.from('.track', { autoAlpha: 0, duration: 0.6 });
  gsap.from(['.now', '.genres', '.flip'], { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08, delay: 0.5, ease: 'power2.out' });
  gsap.from('#bigGenre', { autoAlpha: 0, xPercent: 6, duration: 1, delay: 0.2, ease: 'power3.out' });
  if (!deep) gsap.timeline({ delay: 0.9 })
    .to(c.F, { pos: 3.2, duration: 1.1, ease: 'power2.inOut', onUpdate: () => K.layoutRecs(c) })
    .to(c.F, { pos: 0, duration: 0.9, ease: 'back.out(1.4)', onUpdate: () => K.layoutRecs(c) }, '+=0.25');
  gsap.fromTo('#hint', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, delay: 1.8, duration: 0.5 });
} else gsap.set('#hint', { autoAlpha: 1 });
if (deep && disco(deep)) setTimeout(() => pullOut(disco(deep)), 400);

/* -------- cursore a forma di puntina -------- */
if (FINE && !RM) {
  const cur = $('#cursor'); document.documentElement.classList.add('has-cur');
  const xs = gsap.quickTo(cur, 'x', { duration: 0.18, ease: 'power3' }), ys = gsap.quickTo(cur, 'y', { duration: 0.18, ease: 'power3' });
  const rot = gsap.quickTo('.cur-g', 'rotation', { duration: 0.4, ease: 'power3' });
  let lx = 0;
  addEventListener('pointermove', e => {
    xs(e.clientX); ys(e.clientY); rot(Math.max(-18, Math.min(18, (e.clientX - lx) * 1.2))); lx = e.clientX;
    const t = e.target;
    const txt = t.closest?.('input, textarea, select');
    cur.classList.toggle('off', !!txt);
    cur.classList.toggle('down', !!t.closest?.('button, a, .rec, label, summary'));
  }, { passive: true });
  addEventListener('pointerdown', () => cur.classList.add('press'));
  addEventListener('pointerup', () => cur.classList.remove('press'));
  document.addEventListener('mouseleave', () => cur.classList.add('off'));
  document.addEventListener('mouseenter', () => cur.classList.remove('off'));
}

