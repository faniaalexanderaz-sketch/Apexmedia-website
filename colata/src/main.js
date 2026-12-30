/* Accende la pagina scritta da pagina.js: orario, filtri, fila dei gusti, gusto in primo piano,
   consiglio del meteo, coppetta e ordine (caricati solo quando servono), suono, movimento. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { F, FM, FILTRI, OGGI, statusNow, romeNow } from './data.js';
import { Sound } from './sound.js';
import { pallina, tutteLePalline } from './palline.js';
import { openGusto, initGusto } from './gusto.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

/* ---------- 1. Aperto o chiuso, adesso (ora di Alessandria) ---------- */
function renderStato() {
  const s = statusNow();
  for (const el of [$('#stato'), $('#stato2')]) {
    if (!el) continue;
    el.classList.toggle('aperto', s.open); el.classList.toggle('chiuso', !s.open);
    el.querySelector('b').textContent = s.t;
    el.querySelector('span').textContent = s.s ? '· ' + s.s : '';
  }
}
renderStato(); setInterval(renderStato, 60000);

/* ---------- 2. La fila dei gusti: filtri, frecce, trascinamento col mouse ---------- */
const fila = $('#fila'), tubLi = $$('.tub-li', fila);
const attivi = new Set();
$('#filtri').addEventListener('change', e => {
  const i = e.target; if (i.type !== 'checkbox') return;
  i.checked ? attivi.add(i.value) : attivi.delete(i.value);
  const tests = FILTRI.filter(x => attivi.has(x.k)).map(x => x.test);
  let n = 0;
  tubLi.forEach((li, k) => { const ok = tests.every(t => t(F[k])); li.hidden = !ok; if (ok) n++; });
  $('#filtriN').textContent = attivi.size ? (n ? `${n} gusti su ${F.length}.` : 'Nessun gusto con tutte queste caratteristiche: togli una spunta.') : '';
  fila.scrollTo({ left: 0, behavior: RM ? 'auto' : 'smooth' });
  aggiornaFrecce();
  Sound.tick();
});
const prev = $('#filaPrev'), next = $('#filaNext');
function aggiornaFrecce() {
  const max = fila.scrollWidth - fila.clientWidth;
  prev.disabled = fila.scrollLeft < 8; next.disabled = fila.scrollLeft > max - 8;
}
const passo = d => fila.scrollBy({ left: d * Math.max(260, fila.clientWidth * 0.7), behavior: RM ? 'auto' : 'smooth' });
prev.addEventListener('click', () => passo(-1)); next.addEventListener('click', () => passo(1));
fila.addEventListener('scroll', aggiornaFrecce, { passive: true });
addEventListener('resize', aggiornaFrecce);
aggiornaFrecce();

/* col mouse la fila si trascina; col dito scorre da sola */
let drag = null, noClick = false;
fila.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, s: fila.scrollLeft, on: false }; });
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.on) { if (Math.abs(dx) < 6) return; drag.on = true; fila.classList.add('trascina'); }
  fila.scrollLeft = drag.s - dx;
}, { passive: true });
addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.on) { noClick = true; setTimeout(() => noClick = false, 50); fila.classList.remove('trascina'); }
  drag = null;
});
fila.addEventListener('click', e => {
  if (noClick) { e.preventDefault(); e.stopPropagation(); return; }
  const b = e.target.closest('.tub'); if (b) openGusto(b.dataset.id, b);
}, true);

/* ---------- 3. Che tempo fa? Un gusto per tempo ---------- */
let oggiPick = null;
const meteo = $('#meteo');
async function pickMeteo(b) {
  $$('button', meteo).forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
  const o = OGGI[b.dataset.w], h = romeNow().getHours(), slot = h < 15 ? 0 : h < 19 ? 1 : 2, f = FM[o.id];
  oggiPick = f.id;
  $('#oggiName').textContent = f.n;
  $('#oggiWhy').textContent = o.why[slot];
  $('#oggiAdd').hidden = false;
  $('#oggi').classList.add('scelto');
  const cv = $('#oggiBall'), x = cv.getContext('2d');
  const sp = await pallina(f.id, 's');
  x.clearRect(0, 0, cv.width, cv.height);
  const sw = sp.width || sp.naturalWidth, sh = sp.height || sp.naturalHeight, sc = Math.min(cv.width / sw, cv.height / sh);
  x.drawImage(sp, (cv.width - sw * sc) / 2, cv.height - sh * sc, sw * sc, sh * sc);
  if (!RM) gsap.fromTo(cv, { y: -70, scaleY: 1.08, scaleX: 0.94 }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.7, ease: 'bounce.out', onStart: () => setTimeout(() => Sound.plop(0.8), 300) });
  else Sound.plop(0.6);
}
meteo.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickMeteo(b); });
meteo.addEventListener('keydown', e => {
  const bs = $$('button', meteo), i = bs.indexOf(document.activeElement); if (i < 0) return;
  let n = -1;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % bs.length;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + bs.length) % bs.length;
  if (n >= 0) { e.preventDefault(); bs[n].focus(); pickMeteo(bs[n]); }
});
$$('button', meteo).forEach((b, i) => b.tabIndex = i === 0 ? 0 : -1);
$('#oggiAdd').addEventListener('click', () => openBanco({ add: oggiPick }));

/* ---------- 4. Pannelli: gusto, coppetta (fisica), ordine ---------- */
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
  if (b) { openBanco({ vessel: b.dataset.openBanco || null, add: b.dataset.add || null }); return; }
  const o = e.target.closest('[data-order]');
  if (o) openOrdine(o.dataset.order);
});

/* gestione comune: il resto della pagina diventa inerte, Esc chiude, il fuoco torna dov'era */
const fuori = () => [$('#pagina'), $('.salta')];
export const dialogs = {
  stack: [],
  open(el, onClose) {
    this.stack.push({ el, onClose, last: document.activeElement });
    fuori().forEach(x => x && (x.inert = true));
    this.stack.slice(0, -1).forEach(d => d.el.inert = true);
    document.documentElement.classList.add('ov');
  },
  close(el) {
    const i = this.stack.findIndex(d => d.el === el); if (i < 0) return;
    const [d] = this.stack.splice(i, 1);
    if (this.stack.length) this.stack[this.stack.length - 1].el.inert = false;
    else { fuori().forEach(x => x && (x.inert = false)); document.documentElement.classList.remove('ov'); }
    if (d.last && d.last.focus && document.contains(d.last)) d.last.focus({ preventScroll: true });
  },
  top() { return this.stack[this.stack.length - 1]; }
};
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const t = dialogs.top(); if (t && t.onClose) { e.preventDefault(); t.onClose(); }
});

initGusto({
  dialogs,
  openBanco: id => openBanco({ add: id }),
  /* la vaschetta torna visibile nella fila prima che il primo piano si chiuda */
  reveal: btn => { const li = btn.closest('.tub-li'); if (!li) return; const a = li.offsetLeft - fila.offsetLeft, max = fila.scrollWidth - fila.clientWidth; if (a < fila.scrollLeft || a + li.offsetWidth > fila.scrollLeft + fila.clientWidth) fila.scrollLeft = Math.max(0, Math.min(max, a - (fila.clientWidth - li.offsetWidth) / 2)); }
});

/* ---------- 5. Suono (spento finché non lo accendi) ---------- */
const snd = $('#soundBtn');
snd.addEventListener('click', () => {
  const on = Sound.toggle();
  snd.setAttribute('aria-pressed', on);
  snd.textContent = on ? 'Suono: acceso' : 'Suono: spento';
  if (on) setTimeout(() => Sound.plop(0.8), 60);
});

/* ---------- 6. Movimento: solo transform, e solo se chi guarda non l'ha spento ---------- */
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  /* il cono arriva dondolando e poi si ferma: è l'unico momento "in scena" della pagina */
  gsap.from('.hero-cone', { rotation: 7, y: 36, duration: 1.6, ease: 'elastic.out(1, 0.55)', transformOrigin: '50% 96%' });
  gsap.from('.hero-cialda', { rotation: -40, y: 30, duration: 1.2, ease: 'power3.out', delay: 0.15 });
  /* scorrendo, il cono scende un po' più piano della pagina e la cialda gira */
  gsap.to('.hero-cone', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-cialda', { rotation: 50, yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.lab-cono', { yPercent: -6 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.lab', start: 'top bottom', end: 'bottom top', scrub: true } });
});
document.fonts.ready.then(() => ScrollTrigger.refresh());

/* le palline servono al consiglio, alla coppetta e all'ordine: si preparano mentre si guarda la pagina */
setTimeout(() => tutteLePalline('s').catch(() => {}), 2500);
