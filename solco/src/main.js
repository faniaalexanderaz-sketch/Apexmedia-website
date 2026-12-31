import { gsap } from 'gsap';
import { GENERI, disco, genere, esc, euro, PREZZO_MIN } from './data.js';
import { vinilePronto } from './covers.js';
import * as K from './crate.js';
import { initDetail, openDisco, isOpen, onSwap, renderInfo } from './detail.js';
import { initCart, openDrawer } from './cart.js';
import { initCatalog, openCatalog, catalogOpen } from './catalog.js';
import * as St from './store.js';
import { soundOn, setSound } from './sfx.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (RM) document.documentElement.classList.add('rm');

document.documentElement.classList.add('js');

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
  Promise.all([document.fonts.load('900 40px "Darker Grotesque"').catch(() => {}), vinilePronto]),
  new Promise(r => setTimeout(r, 2500)),
]);

/* -------- le cassette -------- */
const slotW = () => Math.min(innerWidth, 800);
$('#daEuro').textContent = euro(PREZZO_MIN);
K.C.slotX = gi => { const s = track.children[gi]; return s.offsetLeft + s.offsetWidth / 2 - innerWidth / 2; };
K.buildCrates(track);

$('#gList').innerHTML = GENERI.map((g, i) => `<li><button type="button" data-gi="${i}" aria-current="false">${esc(g.nome)}</button></li>`).join('');

K.C.onGenre = gi => {
  const g = GENERI[gi];
  $$('#gList button').forEach((b, i) => b.setAttribute('aria-current', i === gi));
  $('#gList button[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
  $('#gPrev').disabled = gi === 0; $('#gNext').disabled = gi === GENERI.length - 1;
  history.replaceState(null, '', `#${g.id}`);
};
K.C.onIndex = () => renderNow();

function renderNow() {
  const c = K.active(); if (!c) return;
  const i = Math.round(c.F.pos), d = c.dischi[i]; if (!d) return;
  const sold = St.venduto(d), w = St.inWish(d.id), inC = St.inCart(d.id);
  $('#flipN').textContent = `${i + 1} di ${c.dischi.length}`;
  $('#flipUp').disabled = i === 0; $('#flipDown').disabled = i === c.dischi.length - 1;
  now.innerHTML = `
    <h2 class="n-a">${esc(d.artista)}</h2>
    <p class="n-t">${esc(d.titolo)}, ${d.anno}</p>
    <p class="n-p">${sold ? '<s>' + euro(d.prezzo) + '</s> <small>venduto</small>' : euro(d.prezzo)}</p>
    <p class="n-g"><span>Vinile <b class="mono">${d.vinile}</b></span><span>Copertina <b class="mono">${d.copertina}</b></span>${d.stato === 'n' && !sold ? '<em>appena arrivato</em>' : ''}</p>
    <div class="n-act">
      <button class="btn btn-or" type="button" data-now="open">${sold ? 'Guarda e fatti avvisare' : 'Tira fuori e ascolta'}</button>
      <button class="btn btn-ghost sq-w${w ? ' is-on' : ''}" type="button" data-now="wish" aria-pressed="${w}" aria-label="Lista dei desideri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      ${sold ? '' : inC ? '<button class="lnk n-cart" type="button" data-now="gocart">È nel carrello: vai alla cassa</button>' : '<button class="lnk n-cart" type="button" data-now="cart">Metti subito nel carrello</button>'}
    </div>`;
}
/* sul telefono le linguette delle cassette stanno appoggiate sopra il cartellino */
new ResizeObserver(() => document.documentElement.style.setProperty('--cart-h', now.offsetHeight + 'px')).observe(now);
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
const paintSound = () => { sb.setAttribute('aria-pressed', soundOn()); sb.querySelector('.tb-t').textContent = soundOn() ? 'Suono acceso' : 'Suono spento'; };
sb.addEventListener('click', () => { setSound(!soundOn()); paintSound(); });
paintSound();

addEventListener('keydown', e => {
  if (isOpen() || catalogOpen() || !$('#drawer').hidden) return;
  if (e.target.closest('input,textarea,select')) return;
  const map = { ArrowDown: () => K.step(1), ArrowUp: () => K.step(-1), ArrowRight: () => K.setGenre(K.C.g + 1), ArrowLeft: () => K.setGenre(K.C.g - 1) };
  if (map[e.key] && !e.target.closest('.top, .genres button, .now')) { e.preventDefault(); map[e.key](); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body) { e.preventDefault(); pullOut(K.currentDisco()); }
});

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
  gsap.from(['.now', '.flip'], { y: 16, duration: 0.6, stagger: 0.08, ease: 'power2.out' });
  if (!deep) gsap.timeline({ delay: 0.9 })
    .to(c.F, { pos: 3.2, duration: 1.1, ease: 'power2.inOut', onUpdate: () => K.layoutRecs(c) })
    .to(c.F, { pos: 0, duration: 0.9, ease: 'back.out(1.4)', onUpdate: () => K.layoutRecs(c) }, '+=0.25');
}
if (deep && disco(deep)) setTimeout(() => pullOut(disco(deep)), 400);
