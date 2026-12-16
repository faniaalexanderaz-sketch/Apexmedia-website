// Filo · il metro da sarta. Lo scroll (verticale, orizzontale, trascinamento del nastro, frecce)
// fa scorrere il tavolo e il metro; i centimetri sono le sezioni.
import Lenis from 'lenis';
import gsap from 'gsap';
import { TAPPE, FINE_METRO } from './data.js';
import { $, $$, RIDOTTO, FINE, euro, pannelloAperto } from './util.js';
import { stazioni } from './stazioni.js';
import { creaCamicia } from './camicia.js';
import { conf, cambia, ascolta, prezzo, tessuto } from './stato.js';
import { apriLab } from './lab.js';
import { apriCarrello, contaCarrello } from './carrello.js';
import { apriPrenota } from './prenota.js';
import { avviaAgo } from './ago.js';
import { cuciture, disegnaCuciture } from './cuciture.js';

const binario = $('#binario');
const nastro = $('#nastro');
binario.innerHTML = stazioni();

// --- Metro: tacche e numeri ---------------------------------------------------------------
$('#tacche').innerHTML = Array.from({ length: FINE_METRO + 1 }, (_, n) =>
  `<span class="num ${n % 10 === 0 ? 'n10' : n % 5 === 0 ? 'n5' : ''}" style="--n:${n}">${n}</span>`).join('');
$('#tappeMetro').innerHTML = TAPPE.map((t) =>
  `<li style="--n:${t.cm}"><button type="button" data-vai="${t.cm}"><span class="mono">${t.cm}</span> ${t.nome}</button></li>`).join('');
const linguette = $$('#tappeMetro li');

let u = 60, pad = 40, corsa = 0;
function misura() {
  const w = innerWidth;
  u = w / (w >= 900 ? 24 : 21);
  pad = Math.max(20, w * 0.05);
  const lung = pad * 2 + FINE_METRO * u;
  corsa = Math.max(0, lung - w);
  const r = document.documentElement.style;
  r.setProperty('--u', u + 'px');
  r.setProperty('--pad', pad + 'px');
  r.setProperty('--lung', lung + 'px');
  document.body.style.height = corsa + innerHeight + 'px';
}

// --- Scorrimento ---------------------------------------------------------------------------
const lenis = new Lenis({
  lerp: RIDOTTO ? 1 : 0.085,
  smoothWheel: true,
  syncTouch: true,
  syncTouchLerp: 0.09,
  touchMultiplier: 1.4,
  gestureOrientation: 'both',
});
window.__lenis = lenis;

const spillo = $('.spillo');
const letturaCm = $('#letturaCm');
const letturaNome = $('#letturaNome');
let ultimoCm = -1, ultimaTappa = -1, ultimoS = -1;

function disegna(s) {
  if (s === ultimoS) return;
  ultimoS = s;
  const x = `translate3d(${-s}px,0,0)`;
  binario.style.transform = x;
  nastro.style.transform = x;
  const cm = s / u;
  letturaCm.textContent = cm.toFixed(1).replace('.', ',');
  const intero = Math.floor(cm);
  if (intero !== ultimoCm && !RIDOTTO) {
    // Le tacche ticchettano: lo spillo dà un colpetto a ogni centimetro.
    spillo.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(2px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 140, easing: 'ease-out' });
  }
  ultimoCm = intero;
  const guardo = cm + (innerWidth * 0.38) / u;
  let t = 0;
  TAPPE.forEach((tp, i) => { if (tp.cm <= guardo) t = i; });
  if (s >= corsa - 2) t = TAPPE.length - 1;
  if (t !== ultimaTappa) {
    ultimaTappa = t;
    letturaNome.textContent = TAPPE[t].nome;
    linguette.forEach((l, i) => l.classList.toggle('qui', i === t));
    history.replaceState(null, '', '#' + TAPPE[t].id);
  }
}

lenis.on('scroll', (e) => disegna(e.scroll));
function giro(t) { lenis.raf(t); requestAnimationFrame(giro); }
requestAnimationFrame(giro);

export function vai(cm, subito = false) {
  lenis.scrollTo(Math.min(corsa, cm * u), { duration: subito ? 0 : 1.6, immediate: subito || RIDOTTO, easing: (x) => 1 - Math.pow(1 - x, 4) });
}

// Trascinare il nastro con il mouse (sul telefono basta lo swipe).
(() => {
  const metro = $('#metro');
  let giu = false, x0 = 0, s0 = 0, ultimaX = 0, ultimoT = 0, vel = 0, mosso = false;
  metro.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    giu = true; mosso = false; x0 = ultimaX = e.clientX; s0 = lenis.scroll; ultimoT = performance.now(); vel = 0;
    metro.classList.add('preso');
  });
  addEventListener('pointermove', (e) => {
    if (!giu) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 4) mosso = true;
    const now = performance.now();
    vel = (e.clientX - ultimaX) / Math.max(1, now - ultimoT);
    ultimaX = e.clientX; ultimoT = now;
    lenis.scrollTo(s0 - dx, { immediate: true });
  });
  addEventListener('pointerup', () => {
    if (!giu) return;
    giu = false;
    metro.classList.remove('preso');
    if (mosso) lenis.scrollTo(lenis.scroll - vel * 380, { duration: 1.1 });
  });
  metro.addEventListener('click', (e) => { if (mosso) { e.preventDefault(); e.stopPropagation(); mosso = false; } }, true);
})();

addEventListener('keydown', (e) => {
  if (pannelloAperto() || e.target.closest('input, textarea, select')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); lenis.scrollTo(lenis.targetScroll + 10 * u, { duration: 0.8 }); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); lenis.scrollTo(lenis.targetScroll - 10 * u, { duration: 0.8 }); }
});

// --- Entrate: i fogli si appoggiano sul tavolo ------------------------------------------------
const io = new IntersectionObserver((voci) => voci.forEach((v) => {
  if (!v.isIntersecting) return;
  v.target.classList.add('dentro');
  io.unobserve(v.target);
}), { rootMargin: '0px -4% 0px -4%' });
$$('[data-entra]').forEach((el, i) => { el.style.setProperty('--rit', (i % 4) * 0.08 + 's'); io.observe(el); });

const ioCuc = new IntersectionObserver((voci) => voci.forEach((v) => {
  if (v.isIntersecting) { disegnaCuciture(v.target); ioCuc.unobserve(v.target); }
}), { rootMargin: '0px -15% 0px -15%' });

// --- Tappa 120: la camicia sul metro ---------------------------------------------------------
creaCamicia($('#camMetro'), { zoom: false });
function aggiornaCrea() {
  $('#creaPrezzo').textContent = euro(prezzo());
  $('#creaTesN').textContent = tessuto().nome;
  $$('.tondo, .campione').forEach((b) => b.classList.toggle('scelto', b.dataset.tessuto === conf.tessuto));
  $$('.crea-colli .chip').forEach((b) => { const on = b.dataset.collo === conf.collo; b.classList.toggle('scelto', on); b.setAttribute('aria-pressed', on); });
  $$('.tondo').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tessuto === conf.tessuto));
}
aggiornaCrea();
ascolta(aggiornaCrea);

// --- Clic ------------------------------------------------------------------------------------
document.addEventListener('click', (e) => {
  const v = e.target.closest('[data-vai]');
  if (v) { e.preventDefault(); vai(+v.dataset.vai); return; }
  const tes = e.target.closest('[data-tessuto]');
  if (tes && tes.closest('.binario')) {
    if (tes.classList.contains('campione')) {
      // Dal banco dei tessuti: si va al tavolo e il tessuto si stende sulla camicia.
      vai(120);
      setTimeout(() => cambia({ tessuto: tes.dataset.tessuto }), RIDOTTO ? 0 : 1100);
    } else cambia({ tessuto: tes.dataset.tessuto });
    return;
  }
  const co = e.target.closest('[data-collo]');
  if (co && co.closest('.binario')) { cambia({ collo: co.dataset.collo }); return; }
  if (e.target.closest('[data-lab]')) { apriLab(); return; }
  const pr = e.target.closest('[data-prenota]');
  if (pr) { apriPrenota({ servizio: pr.dataset.prenota || 'misure' }); return; }
  if (e.target.closest('#apriCarrello')) apriCarrello();
});

// --- Lente sui campioni ----------------------------------------------------------------------
if (FINE) {
  const lente = $('#lente');
  let su = null;
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest?.('.c-img[data-zoom], .sw-img[data-zoom]');
    if (c !== su) {
      su = c;
      lente.classList.toggle('on', !!c);
      if (c) lente.style.backgroundImage = `url(${c.dataset.zoom})`;
    }
    if (!c) return;
    const r = c.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    lente.style.transform = `translate3d(${e.clientX - 90}px, ${e.clientY - 200}px, 0)`;
    lente.style.backgroundPosition = `${px * 100}% ${py * 100}%`;
  }, { passive: true });
}

// Con il Tab (o un lettore di schermo) il fuoco può finire su un elemento fuori schermo:
// il browser scorrerebbe il tavolo per conto suo. Lo rimettiamo a zero e facciamo scorrere il metro.
const tavolo = $('#tavolo');
tavolo.addEventListener('scroll', () => { tavolo.scrollLeft = 0; tavolo.scrollTop = 0; });
binario.addEventListener('focusin', (e) => {
  const r = e.target.getBoundingClientRect();
  if (r.left >= 0 && r.right <= innerWidth) return;
  const dentro = r.left + lenis.scroll - pad - innerWidth * 0.3;
  lenis.scrollTo(Math.max(0, dentro), { immediate: RIDOTTO, duration: 0.6 });
});

// --- Avvio -----------------------------------------------------------------------------------
function rifai() {
  const cm = (lenis.scroll || 0) / u;
  misura();
  cuciture();
  lenis.resize();
  ultimoS = -1;
  lenis.scrollTo(cm * u, { immediate: true, force: true });
  disegna(lenis.scroll);
}
misura();
requestAnimationFrame(() => {
  cuciture();
  $$('.cuciture').forEach((s) => ioCuc.observe(s));
  disegna(lenis.scroll);
});
history.scrollRestoration = 'manual';
const hashIniziale = location.hash.slice(1);
function alHash() {
  lenis.resize();
  const t = TAPPE.find((x) => x.id === hashIniziale);
  if (t && t.cm) vai(t.cm, true);
}
let tRes;
addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(rifai, 120); });
addEventListener('load', () => { cuciture(); setTimeout(alHash, 30); });

contaCarrello();
avviaAgo();
gsap.config({ nullTargetWarn: false });
