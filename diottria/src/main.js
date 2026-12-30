import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LENTI, OPEN, DAYN, esc, hm } from './data.js';
import { initPrenota, apriPrenota, ultimaPrenotazione, lungaData } from './prenota.js';
import { initProva } from './prova.js';
import { initGioco } from './gioco.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ------------------------------------------------------------------ */
/* 1. Testata: dopo l'apertura "Prenota" diventa il bottone pieno       */
/* ------------------------------------------------------------------ */
const testata = $('#testata'), apertura = $('#apertura');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => testata.classList.toggle('oltre', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(apertura);
}

/* ------------------------------------------------------------------ */
/* 2. La lente di prova: due immagini e transform, niente WebGL         */
/*    Sotto c'è la copia morbida del volto (un WebP piccolo, già        */
/*    sfocato); nel cerchio la stessa foto nitida, contro-traslata.     */
/* ------------------------------------------------------------------ */
function avviaLente() {
  const fig = $('#volto'); if (!fig) return;
  const tela = $('.volto-tela', fig), nitida = $('.volto-nitido', tela);
  const [ox, oy] = fig.dataset.occhi.split(',').map(Number);
  const lente = document.createElement('div');
  lente.className = 'lente';
  lente.innerHTML = `<div class="lente-vetro"><div class="lente-scala"><img class="lente-img" src="${nitida.getAttribute('src')}" alt="" draggable="false"></div></div><span class="lente-manico" aria-hidden="true"></span>`;
  const dentro = $('.lente-img', lente);
  tela.append(lente);

  /* misure: lette una volta e a ogni ridimensionamento, mai mentre la lente si muove */
  let fw = 0, fh = 0, D = 0, rect = null, sporco = true;
  const pos = { x: 0, y: 0 };
  const sugliOcchi = () => ({ x: ox * fw - D / 2, y: oy * fh - D / 2 });
  let lx, ly, ix, iy;
  const vai = (x, y, subito) => {
    pos.x = Math.max(-D * 0.35, Math.min(fw - D * 0.65, x));
    pos.y = Math.max(-D * 0.2, Math.min(fh - D * 0.8, y));
    if (subito || !lx) { gsap.set(lente, { x: pos.x, y: pos.y }); gsap.set(dentro, { x: -pos.x, y: -pos.y }); return; }
    lx(pos.x); ly(pos.y); ix(-pos.x); iy(-pos.y);
  };
  function misura() {
    const w = nitida.clientWidth, h = nitida.clientHeight, d = lente.offsetWidth;   // letture
    if (!w || !h) return;
    const primo = !fw;
    fw = w; fh = h; D = d; sporco = true;
    dentro.style.width = w + 'px'; dentro.style.height = h + 'px';                  // scritture
    const o = sugliOcchi(); vai(o.x, o.y, true);
    if (primo) fig.classList.add('lente-pronta');
  }
  if (nitida.complete) misura(); else nitida.addEventListener('load', misura, { once: true });
  new ResizeObserver(misura).observe(tela);

  if (RM) return;   // movimento ridotto: foto nitida, lente ferma sugli occhi

  /* la copia morbida si carica dopo: finché non c'è, il volto resta nitido */
  const morbida = new Image();
  morbida.className = 'volto-morbido'; morbida.alt = ''; morbida.decoding = 'async'; morbida.draggable = false;
  morbida.addEventListener('load', () => { tela.insertBefore(morbida, lente); fig.classList.add('lente-on'); }, { once: true });
  morbida.src = 'assets/img/volto-morbido.webp';

  const opt = { duration: FINE ? 0.45 : 0.18, ease: 'power3.out' };
  lx = gsap.quickTo(lente, 'x', opt); ly = gsap.quickTo(lente, 'y', opt);
  ix = gsap.quickTo(dentro, 'x', opt); iy = gsap.quickTo(dentro, 'y', opt);

  const sporca = () => { sporco = true; };
  addEventListener('scroll', sporca, { passive: true });
  addEventListener('resize', sporca, { passive: true });
  const segui = e => {
    if (sporco) { rect = tela.getBoundingClientRect(); sporco = false; }   // una lettura, prima di ogni scrittura
    vai(e.clientX - rect.left - D / 2, e.clientY - rect.top - D / 2);
  };
  if (FINE) {
    /* con il mouse la lente segue il puntatore su tutta l'apertura e torna sugli occhi quando esce */
    apertura.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') segui(e); }, { passive: true });
    apertura.addEventListener('pointerleave', () => { const o = sugliOcchi(); vai(o.x, o.y); });
  }
  /* con il dito (e anche col mouse) si trascina */
  let presa = false;
  lente.addEventListener('pointerdown', e => { presa = true; try { lente.setPointerCapture(e.pointerId); } catch { /* puntatore già rilasciato */ } lente.classList.add('presa'); fig.classList.add('toccata'); segui(e); });
  lente.addEventListener('pointermove', e => { if (presa) segui(e); });
  const molla = () => { presa = false; lente.classList.remove('presa'); };
  lente.addEventListener('pointerup', molla); lente.addEventListener('pointercancel', molla);
}
avviaLente();

/* ------------------------------------------------------------------ */
/* 3. Prenotazione, prova montature, gioco                              */
/* ------------------------------------------------------------------ */
document.addEventListener('click', e => {
  const p = e.target.closest('[data-prenota]');
  if (p) { e.preventDefault(); apriPrenota({ tipo: p.dataset.prenota }); return; }
  /* le voci della testata e del piede scorrono con dolcezza (solo qui: niente scroll-behavior globale) */
  const a = e.target.closest('a[href^="#"]'), meta = a && document.getElementById(a.getAttribute('href').slice(1));
  if (meta) { e.preventDefault(); meta.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', a.getAttribute('href')); }
});
initPrenota({ onConferma: ultima });
initProva({ onPrenota: note => apriPrenota({ tipo: 'prova', note }) });
initGioco({ onPrenota: () => apriPrenota({ tipo: 'esame' }) });

/* ------------------------------------------------------------------ */
/* 4. Lenti spiegate: schede                                            */
/* ------------------------------------------------------------------ */
let lenteSel = 'prog';
function scegliLente(id, anima) {
  lenteSel = id;
  $$('[data-lente]').forEach(b => { const on = b.dataset.lente === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  $$('.lente-pan').forEach(p => p.classList.toggle('on', p.id === 'pan-' + id));
  if (anima && !RM) {
    const pan = $('#pan-' + id);
    gsap.fromTo($('.schema', pan), { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity,visibility' });
    gsap.fromTo($$('.lente-t > *', pan), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
  }
}
const voci = $('.voci');
voci.addEventListener('click', e => { const b = e.target.closest('[data-lente]'); if (b) scegliLente(b.dataset.lente, true); });
voci.addEventListener('keydown', e => {
  const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!k) return;
  e.preventDefault();
  const i = LENTI.findIndex(l => l.id === lenteSel);
  scegliLente(LENTI[(i + k + LENTI.length) % LENTI.length].id, true);
  $(`#tab-${lenteSel}`).focus();
});
scegliLente('prog', false);

/* ------------------------------------------------------------------ */
/* 5. Orari: oggi e "aperto adesso"                                     */
/* ------------------------------------------------------------------ */
const ora = new Date();
$(`#orari [data-g="${ora.getDay()}"]`)?.classList.add('oggi');
(function stato() {
  const d = ora.getDay(), m = ora.getHours() * 60 + ora.getMinutes(), el = $('#stato');
  const inM = m >= 540 && m < 750, inP = m >= 930 && m < 1170;
  if (OPEN(d) && (inM || inP)) { el.classList.add('aperto'); el.innerHTML = `<i></i>Aperto adesso, chiude alle ${inM ? '12:30' : '19:30'}`; return; }
  let msg = 'Chiuso adesso. ';
  if (OPEN(d) && m < 540) msg += 'Apre oggi alle 9:00';
  else if (OPEN(d) && m >= 750 && m < 930) msg += 'Riapre alle 15:30';
  else { let k = 1; while (!OPEN((d + k) % 7)) k++; msg += `Riapre ${k === 1 ? 'domani' : DAYN[(d + k) % 7].toLowerCase()} alle 9:00`; }
  el.innerHTML = `<i></i>${msg}`;
})();

/* ultima prenotazione nella sezione Prenota */
function ultima() {
  const u = ultimaPrenotazione(), el = $('#ultima');
  el.innerHTML = u ? `<p class="u-k">La tua prenotazione</p><p class="u-c">${esc(u.code)}</p><p>${esc(u.tipo)}, ${lungaData(u.date)} alle ${hm(u.time)}.</p>` : '';
  el.hidden = !u;
}
ultima();

/* ------------------------------------------------------------------ */
/* 6. Movimento: solo transform e opacity, e solo se è gradito          */
/* ------------------------------------------------------------------ */
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  /* entrata dell'apertura: il titolo sale, il volto spunta da dietro il banco */
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.apertura h1 .riga', { yPercent: 55, autoAlpha: 0, duration: 0.9, stagger: 0.09 }, 0)
    .from('.ap-volto', { yPercent: 9, autoAlpha: 0, duration: 1.1 }, 0.1)
    .from('.ap-lede', { y: 16, autoAlpha: 0, duration: 0.7 }, 0.3)
    .from('.banco-in', { y: 18, autoAlpha: 0, duration: 0.6 }, 0.35);   // il contenitore, non il bottone: il bottone ha già la sua transizione

  /* le montature delle collezioni scivolano sul banco mentre si scorre */
  $$('.fascia .occhiale').forEach((img, i) => {
    const verso = i % 2 ? -1 : 1;
    gsap.fromTo(img, { xPercent: 7 * verso, rotation: 3.5 * verso }, {
      xPercent: -4 * verso, rotation: -2 * verso, ease: 'none',
      scrollTrigger: { trigger: img.closest('.fascia'), start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  });
});
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());

window.__diottria = { apriPrenota };
