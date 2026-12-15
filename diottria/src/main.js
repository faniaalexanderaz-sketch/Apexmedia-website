import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { CAPITOLI, LENTI, INFO, DAYN, OPEN, ORARIO, esc, hm } from './data.js';
import { costruisciRivista } from './pagine.js';
import { initPrenota, apriPrenota, chiudiPrenota, ultimaPrenotazione, lungaData } from './prenota.js';
import { initProva } from './prova.js';
import { initGioco } from './gioco.js';
import { Suono } from './suono.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* niente */ } }
};

/* ------------------------------------------------------------------ */
/* 1. La rivista                                                        */
/* ------------------------------------------------------------------ */
const track = $('#track'), rivista = $('#rivista');
track.innerHTML = costruisciRivista();
const spreads = $$('.spread', track);

/* Su schermi bassi (portatili 1280x720) le colonne piu lunghe si rimpiccioliscono un poco invece di uscire dalla pagina. */
function adatta() {
  $$('.pg > .col, .pg > .prova-a', track).forEach(c => { c.style.zoom = ''; c.style.height = ''; });
  if (RM || innerWidth < 900) return;
  $$('.pg > .col, .pg > .prova-a', track).forEach(c => {
    const pg = c.parentElement, cs = getComputedStyle(pg);
    const avail = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    c.style.height = 'auto';
    const h = c.scrollHeight;
    c.style.height = '';
    if (h > avail + 1) { const z = Math.max(0.74, avail / h); c.style.zoom = z.toFixed(3); c.style.height = (avail / z) + 'px'; }
  });
}
adatta();

/* ------------------------------------------------------------------ */
/* 2. Scroll: verticale → orizzontale (Lenis + ScrollTrigger)           */
/* ------------------------------------------------------------------ */
let lenis = null, st = null, hTween = null;
if (!RM) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  hTween = gsap.to(track, { x: () => -dist(), ease: 'none' });
  st = ScrollTrigger.create({
    trigger: rivista, pin: true, start: 'top top', end: () => '+=' + dist(),
    scrub: true, animation: hTween, invalidateOnRefresh: true, anticipatePin: 1
  });
}
const pageW = () => (innerWidth >= 900 ? innerWidth / 2 : innerWidth);
const xNow = () => (st ? Math.max(0, Math.min(st.end - st.start, scrollY - st.start)) : 0);

function vai(id, { subito = false } = {}) {
  const el = typeof id === 'string' ? document.getElementById(id) : id;
  if (!el) return;
  if (!st) { el.scrollIntoView({ behavior: 'auto', block: 'start' }); return; }
  const sp = el.closest('.spread') || el;
  const y = st.start + Math.min(sp.offsetLeft, st.end - st.start);
  if (lenis) lenis.scrollTo(y, { duration: subito ? 0 : Math.min(2.2, 0.9 + Math.abs(y - scrollY) / 6000), immediate: subito, easing: t => 1 - Math.pow(1 - t, 4), force: true });
  else scrollTo(0, y);
}

/* aggancio dolce alla pagina più vicina quando lo scroll si ferma */
if (st) {
  let timer = 0, dito = false;
  addEventListener('touchstart', () => { dito = true; clearTimeout(timer); }, { passive: true });
  addEventListener('touchend', () => { dito = false; programma(); }, { passive: true });
  const programma = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (dito || root.classList.contains('modale') || !st.isActive) return;
      if (lenis.isScrolling === 'smooth' && Math.abs(lenis.velocity) > 0.2) return programma();
      const a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return;
      const pw = pageW(), x = xNow(), max = st.end - st.start;
      const t = Math.min(max, Math.round(x / pw) * pw), d = Math.abs(t - x);
      if (d > 2 && d < pw * 0.5) lenis.scrollTo(st.start + t, { duration: 0.7, easing: t => 1 - Math.pow(1 - t, 3) });
    }, 220);
  };
  lenis.on('scroll', () => { if (!dito) programma(); });
}

/* ------------------------------------------------------------------ */
/* 3. Capitolo corrente: testata, fruscio di pagina                      */
/* ------------------------------------------------------------------ */
let capCorrente = -1;
function aggiornaPosizione() {
  let i = 0;
  if (st) { const x = xNow() + innerWidth * 0.5; spreads.forEach((s, k) => { if (s.offsetLeft <= x) i = k; }); }
  else { spreads.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) i = k; }); }
  if (i !== capCorrente) {
    const verso = i > capCorrente ? 1 : -1;
    if (capCorrente >= 0) Suono.pagina(verso);
    capCorrente = i;
    const c = CAPITOLI[i];
    $('#posN').textContent = `${String(i + 1).padStart(2, '0')}/${String(CAPITOLI.length).padStart(2, '0')}`;
    $('#posT').textContent = c.titolo;
    $$('#tavola a').forEach((a, k) => a.toggleAttribute('aria-current', k === i));
  }
  const p = st ? xNow() / Math.max(1, st.end - st.start) : Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
  $('#posBar').style.transform = `scaleX(${p.toFixed(4)})`;
}
if (lenis) lenis.on('scroll', aggiornaPosizione); else addEventListener('scroll', aggiornaPosizione, { passive: true });

/* frecce e pagina su/giù: capitolo precedente e successivo */
addEventListener('keydown', e => {
  if (root.classList.contains('modale') || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  if (t.closest && t.closest('input, textarea, select, [role="tablist"], #fr')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const i = Math.max(0, Math.min(spreads.length - 1, capCorrente + (e.key === 'ArrowRight' ? 1 : -1)));
    vai(spreads[i]);
  }
});

/* con il Tab il fuoco può finire su una pagina fuori schermo: sfogliamo fin lì */
rivista.addEventListener('focusin', e => {
  rivista.scrollLeft = 0; rivista.scrollTop = 0;
  if (!st) return;
  const pg = e.target.closest('.pg'); if (!pg) return;
  const r = pg.getBoundingClientRect();
  if (r.left >= -2 && r.right <= innerWidth + 2) return;
  const pw = pageW();
  let x = xNow() + r.left;
  if (r.left > 0) x = xNow() + r.right - innerWidth;
  x = Math.round(x / pw) * pw;
  lenis.scrollTo(st.start + Math.max(0, Math.min(st.end - st.start, x)), { duration: 0.6, force: true });
});
rivista.addEventListener('scroll', () => { rivista.scrollLeft = 0; });

/* ------------------------------------------------------------------ */
/* 4. Animazioni di pagina: i titoli vanno a fuoco, le foto scorrono      */
/* ------------------------------------------------------------------ */
if (!RM && st) {
  $$('.fuoco', track).forEach(el => {
    if (el.closest('#copertina')) return;
    gsap.fromTo(el, { filter: 'blur(14px)', opacity: 0.15, scale: 1.04 }, {
      filter: 'blur(0px)', opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: el, containerAnimation: hTween, start: 'left 92%', toggleActions: 'play none none none' }
    });
  });
  $$('.ph-full img', track).forEach(img => {
    if (img.closest('#copertina')) return;
    gsap.fromTo(img, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: img.closest('.pg'), containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
  });
  $$('.listino li, .tappe li, .fatti > div, .tipi li', track).forEach(el => {
    gsap.from(el, { opacity: 0, x: 40, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, containerAnimation: hTween, start: 'left 96%', toggleActions: 'play none none none' } });
  });
}

/* ------------------------------------------------------------------ */
/* 5. La lente di prova                                                  */
/* ------------------------------------------------------------------ */
const anello = $('#anello'), lenteBtn = $('#lenteBtn');
const lens = { x: innerWidth / 2, y: innerHeight / 2, r: 100, tx: innerWidth / 2, ty: innerHeight / 2 };
let gl = null, lenteOn = store.get('diottria:lente', true), mixLente = { v: 0 };
const raggio = () => (innerWidth < 900 ? Math.min(innerWidth * 0.3, 128) : Math.max(140, Math.min(innerWidth, innerHeight) * 0.21));
const centro = () => ({ x: innerWidth / 2, y: innerWidth < 900 ? innerHeight * 0.48 : innerHeight / 2 });

function disegnaAnello() {
  // tacche come sul porta-lenti da prova: scala TABO da 0 a 180 gradi sulla metà alta, più fitte ogni 5
  let s = '<circle r="104" class="a-ext"/><circle r="99.5" class="a-int"/>';
  for (let g = 0; g <= 180; g += 5) {
    const a = Math.PI + (g / 180) * Math.PI, lungo = g % 30 === 0, l = lungo ? 9 : g % 15 === 0 ? 6 : 3.5;
    const c = Math.cos(a), si = Math.sin(a);
    s += `<line x1="${(104 * c).toFixed(2)}" y1="${(104 * si).toFixed(2)}" x2="${((104 - l) * c).toFixed(2)}" y2="${((104 - l) * si).toFixed(2)}"/>`;
    if (g % 90 === 0) s += `<text x="${(91 * c).toFixed(2)}" y="${(91 * si + 2.5).toFixed(2)}">${180 - g}</text>`;
  }
  s += '<line x1="-6" y1="0" x2="6" y2="0" class="a-c"/><line x1="0" y1="-6" x2="0" y2="6" class="a-c"/>';
  s += '<text x="0" y="86" class="a-d" id="anelloD">+0,00</text>';
  $('#anelloSvg').innerHTML = s;
}

async function avviaLente() {
  if (RM) return;
  const canvas = $('#gl');
  const { creaLente } = await import('./lente.js');
  gl = creaLente(canvas);
  if (!gl) { root.classList.add('no-gl'); return; }
  root.classList.add('gl-on');
  disegnaAnello();
  $$('img[data-lens]', track).forEach(img => gl.aggiungi(img));
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; root.classList.remove('gl-on'); root.classList.add('no-gl'); });
  applicaLente(false);
  gsap.ticker.add(tickLente);
  addEventListener('resize', () => { gl?.resize(); lens.r = raggio(); if (!FINE) Object.assign(lens, { tx: centro().x, ty: centro().y }); });
  lens.r = raggio();
  Object.assign(lens, centro(), { tx: centro().x, ty: centro().y });
}
function applicaLente(anima = true) {
  root.classList.toggle('senza-lente', !lenteOn);
  lenteBtn.setAttribute('aria-pressed', String(lenteOn));
  lenteBtn.setAttribute('aria-label', lenteOn ? 'Togli la lente: tutte le foto nitide' : 'Rimetti la lente di prova');
  lenteBtn.title = lenteOn ? 'Togli la lente' : 'Rimetti la lente';
  gsap.to(mixLente, { v: lenteOn ? 1 : 0, duration: anima ? 0.8 : 0, ease: 'power2.inOut' });
  gsap.to(anello, { autoAlpha: lenteOn ? 1 : 0, scale: lenteOn ? 1 : 1.3, duration: anima ? 0.6 : 0, ease: 'power2.out' });
}
lenteBtn.addEventListener('click', () => { lenteOn = !lenteOn; store.set('diottria:lente', lenteOn); applicaLente(); Suono.clic(); });

/* la lente segue il cursore con ritardo; ferma da 3,5 s torna al centro */
let idle = 0, intro = true, lenteSuFoto = null, anelloD = null;
if (FINE) {
  addEventListener('pointermove', e => {
    if (intro) intro = false;
    lens.tx = e.clientX; lens.ty = e.clientY; idle = performance.now();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { idle = 0; });
}
let pausa = false;
function tickLente() {
  if (!gl) return;
  // lente tolta: niente WebGL, le foto tornano normali nel DOM (zero costo durante lo scroll)
  const ferma = !lenteOn && mixLente.v < 0.01;
  if (ferma !== pausa) { pausa = ferma; root.classList.toggle('gl-pausa', ferma); gl.segna(); }
  if (ferma) return;
  const now = performance.now();
  if (FINE && !intro && now - idle > 3500) { const c = centro(); lens.tx = c.x; lens.ty = c.y; }
  const k = FINE ? 0.085 : 0.2;
  lens.x += (lens.tx - lens.x) * k; lens.y += (lens.ty - lens.y) * k;
  const r = lens.r;
  const hit = gl.disegna(lens, mixLente.v); // prima le letture (posizioni), poi le scritture: niente ricalcoli forzati
  anello.style.transform = `translate3d(${(lens.x - r).toFixed(1)}px, ${(lens.y - r).toFixed(1)}px, 0)`;
  const wr = (2 * r) + 'px'; if (anello.style.width !== wr) anello.style.width = anello.style.height = wr;
  if (hit !== lenteSuFoto) { lenteSuFoto = hit; anello.classList.toggle('vuoto', !hit); }
  // la "diottria" sul bordo cambia con la velocità: un dettaglio da porta-lenti
  const v = Math.hypot(lens.tx - lens.x, lens.ty - lens.y);
  const d = anelloD || (anelloD = $('#anelloD')); if (d) { const val = Math.min(4, v / 60).toFixed(2).replace('.', ','); if (d.textContent !== '+' + val) d.textContent = '+' + val; }
}
/* intro: la lente va sugli occhi della copertina e poi aspetta il cursore */
function introLente() {
  if (!FINE || !gl) return;
  const f = $('#copertina [data-fuoco]'); if (!f) return;
  const r = f.getBoundingClientRect(), [fx, fy] = f.dataset.fuoco.split(',').map(Number);
  lens.tx = r.left + r.width * fx; lens.ty = r.top + r.height * fy;
  idle = performance.now() + 2500; intro = false;
}

/* ------------------------------------------------------------------ */
/* 6. Cursore: un piccolo mirino ottico (solo desktop)                   */
/* ------------------------------------------------------------------ */
if (FINE && !RM) {
  const m = $('#mirino');
  root.classList.add('cur-on');
  const sx = gsap.quickTo(m, 'x', { duration: 0.12, ease: 'power3.out' }), sy = gsap.quickTo(m, 'y', { duration: 0.12, ease: 'power3.out' });
  addEventListener('pointermove', e => { sx(e.clientX); sy(e.clientY); const c = e.target.closest?.('a, button, input, label, [role="tab"], #fr, select, textarea'); m.classList.toggle('su', !!c); m.classList.toggle('testo', !!e.target.closest?.('input[type="text"], input[type="tel"], input[type="email"], textarea')); }, { passive: true });
  addEventListener('pointerdown', () => m.classList.add('giu'));
  addEventListener('pointerup', () => m.classList.remove('giu'));
  document.addEventListener('pointerleave', () => m.classList.add('via'));
  document.addEventListener('pointerenter', () => m.classList.remove('via'));
}

/* ------------------------------------------------------------------ */
/* 7. Indice: la tavola ottotipica                                       */
/* ------------------------------------------------------------------ */
const indice = $('#indice');
$('#tavola').innerHTML = CAPITOLI.map((c, i) => `<li style="--k:${i}"><a href="#${c.id}" data-vai="${c.id}"><span class="tv-r">${esc(c.riga)}</span><span class="tv-a">${c.acuita}</span><span class="sr-only">: ${esc(c.titolo)}</span></a></li>`).join('');
function infoHtml() {
  return `<p class="ix-h">Dove siamo</p><p>${INFO.via}, ${INFO.cap}</p>
    <p class="ix-h">Orari</p><p>Martedì–sabato<br>${ORARIO}<br>Lunedì e domenica chiuso</p>
    <p class="ix-h">Telefono</p><p>${INFO.tel} <small>(${INFO.telNota})</small></p>
    <p class="ix-h">In breve</p><p>Esame della vista in 30 minuti: gratuito se scegli gli occhiali da noi, altrimenti 30 € con prescrizione scritta. Occhiali pronti in 3 giorni, 7 per le progressive.</p>`;
}
$('#ixInfo').innerHTML = infoHtml();
let focusPrima = null;
function trapIndice(e) {
  if (e.key === 'Escape') { e.preventDefault(); chiudiIndice(); return; }
  if (e.key !== 'Tab') return;
  const f = $$('a[href], button', indice).filter(x => x.offsetParent !== null);
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
}
function apriIndice() {
  if (!indice.hidden) return;
  focusPrima = document.activeElement;
  indice.hidden = false; root.classList.add('modale'); lenis?.stop();
  $('#indiceBtn').setAttribute('aria-expanded', 'true');
  if (!RM) {
    gsap.fromTo(indice, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.7, ease: 'power3.inOut', clearProps: 'clipPath' });
    gsap.fromTo('.tv-r', { filter: 'blur(12px)', opacity: 0 }, { filter: 'blur(0px)', opacity: 1, duration: 0.7, stagger: 0.06, delay: 0.25, ease: 'power2.out', clearProps: 'filter' });
  }
  document.addEventListener('keydown', trapIndice);
  setTimeout(() => $('#tavola a').focus({ preventScroll: true }), 50);
}
function chiudiIndice(dopo) {
  if (indice.hidden) { dopo?.(); return; }
  document.removeEventListener('keydown', trapIndice);
  $('#indiceBtn').setAttribute('aria-expanded', 'false');
  const fine = () => { indice.hidden = true; root.classList.remove('modale'); lenis?.start(); if (dopo) dopo(); else focusPrima?.focus?.({ preventScroll: true }); };
  if (RM) return fine();
  gsap.to(indice, { clipPath: 'circle(0% at 50% 50%)', duration: 0.5, ease: 'power3.in', onComplete: () => { gsap.set(indice, { clearProps: 'clipPath' }); fine(); } });
}
$$('[data-chiudi-indice]').forEach(b => b.addEventListener('click', () => chiudiIndice()));

/* deleghe: apri indice, vai a capitolo, prenota */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-apri-indice]');
  if (a) { e.preventDefault(); apriIndice(); Suono.clic(); return; }
  const v = e.target.closest('[data-vai]');
  if (v) {
    e.preventDefault();
    const id = v.dataset.vai;
    chiudiIndice(() => { vai(id); setTimeout(() => { const s = document.getElementById(id); if (s) { s.tabIndex = -1; s.focus({ preventScroll: true }); } }, st ? 1200 : 50); });
    return;
  }
  const p = e.target.closest('[data-prenota]');
  if (p) { e.preventDefault(); const tipo = p.dataset.prenota; chiudiIndice(() => apriPrenota({ tipo })); }
});

/* ------------------------------------------------------------------ */
/* 8. Funzioni dentro le pagine                                          */
/* ------------------------------------------------------------------ */
initPrenota({ onApri: () => lenis?.stop(), onChiudi: () => lenis?.start(), onConferma: ultima });
initProva({ onPrenota: note => apriPrenota({ tipo: 'prova', note }), onClic: () => Suono.clic() });
initGioco({ onPrenota: () => apriPrenota({ tipo: 'esame' }) });

/* lenti spiegate: schede */
let lenteSel = 'prog';
function disegnaLenteTab(anima) {
  const L = LENTI.find(l => l.id === lenteSel);
  $$('[data-lente]').forEach(b => { const on = b.dataset.lente === lenteSel; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  const pan = $('#pannello-lente');
  pan.setAttribute('aria-labelledby', 'tab-' + L.id);
  pan.innerHTML = `<figure class="schema"><svg viewBox="0 0 400 300" role="img" aria-label="Schema della lente ${esc(L.tab)}" font-family="Atkinson Hyperlegible">${L.svg}</svg></figure>
    <h3>${L.titolo}</h3><p class="chi">${L.chi}</p><p>${L.testo}</p><p class="l-prezzo">${L.prezzo}</p>`;
  if (anima && !RM) {
    gsap.fromTo('.schema', { filter: 'blur(16px)', opacity: 0, scale: 0.94 }, { filter: 'blur(0px)', opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out', clearProps: 'filter' });
    gsap.fromTo('#pannello-lente > :not(.schema)', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' });
  }
}
$('.voci').addEventListener('click', e => { const b = e.target.closest('[data-lente]'); if (!b) return; lenteSel = b.dataset.lente; disegnaLenteTab(true); Suono.clic(); });
$('.voci').addEventListener('keydown', e => {
  const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!k) return;
  e.preventDefault();
  const i = LENTI.findIndex(l => l.id === lenteSel);
  lenteSel = LENTI[(i + k + LENTI.length) % LENTI.length].id;
  disegnaLenteTab(true); $(`#tab-${lenteSel}`).focus();
});
disegnaLenteTab(false);

/* orari e stato "aperto adesso" */
const ora = new Date();
$('#orari').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr${d === ora.getDay() ? ' class="oggi"' : ''}><th scope="row">${DAYN[d]}</th><td>${OPEN(d) ? ORARIO : 'Chiuso'}</td></tr>`).join('');
(function stato() {
  const d = ora.getDay(), m = ora.getHours() * 60 + ora.getMinutes();
  const inM = m >= 540 && m < 750, inP = m >= 930 && m < 1170, el = $('#stato');
  if (OPEN(d) && (inM || inP)) { el.className = 'stato aperto'; el.innerHTML = `<i></i>Aperto adesso, chiude alle ${inM ? '12:30' : '19:30'}`; return; }
  let msg = 'Chiuso adesso. ';
  if (OPEN(d) && m < 540) msg += 'Apre oggi alle 9:00';
  else if (OPEN(d) && m >= 750 && m < 930) msg += 'Riapre alle 15:30';
  else { let k = 1; while (!OPEN((d + k) % 7)) k++; msg += `Riapre ${k === 1 ? 'domani' : DAYN[(d + k) % 7].toLowerCase()} alle 9:00`; }
  el.className = 'stato'; el.innerHTML = `<i></i>${msg}`;
})();

/* ultima prenotazione nella pagina Prenota */
function ultima() {
  const u = ultimaPrenotazione(), el = $('#ultima');
  el.innerHTML = u ? `<p class="u-k">La tua prenotazione</p><p class="u-c">${esc(u.code)}</p><p>${esc(u.tipo)}, ${lungaData(u.date)} alle ${hm(u.time)}.</p>` : '';
  el.hidden = !u;
}
ultima();

/* suono */
$('#suonoBtn').addEventListener('click', e => {
  const on = Suono.toggle();
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.setAttribute('aria-label', `Suono delle pagine: ${on ? 'acceso' : 'spento'}`);
  if (on) Suono.pagina(1);
});

/* ------------------------------------------------------------------ */
/* 9. Loader: la parola DIOTTRIA va a fuoco (solo alla prima visita)     */
/* ------------------------------------------------------------------ */
function entrata() {
  if (RM) return;
  const pc = $('#copertina');
  gsap.from($$('.mast, .cover-k, .cover-lines li, .cover-foot', pc), { opacity: 0, y: 24, filter: 'blur(10px)', duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'filter' });
  gsap.from($$('.pg-edit .col > *', pc), { opacity: 0, x: 40, duration: 0.9, stagger: 0.05, delay: 0.2, ease: 'power3.out' });
  gsap.fromTo('.edit-q', { filter: 'blur(14px)' }, { filter: 'blur(0px)', duration: 1.2, delay: 0.3, ease: 'power3.out', clearProps: 'filter' });
  setTimeout(introLente, 500);
}
const loader = $('#loader');
if (root.classList.contains('prima') && !RM) {
  store.set('diottria:visto', 1);
  const d = { v: -2.5 };
  gsap.timeline({ onComplete: () => { loader.remove(); root.classList.remove('prima'); } })
    .fromTo('.loader-w', { filter: 'blur(22px)', scale: 1.12, opacity: 0.4 }, { filter: 'blur(0px)', scale: 1, opacity: 1, duration: 1.0, ease: 'power2.out' }, 0)
    .to(d, { v: 0, duration: 1.0, ease: 'power2.out', onUpdate: () => { $('#loaderD').textContent = (d.v <= -0.005 ? '−' : '') + Math.abs(d.v).toFixed(2).replace('.', ','); } }, 0)
    .to(loader, { clipPath: 'circle(0% at 50% 50%)', duration: 0.45, ease: 'power3.in' }, 1.0)
    .add(entrata, 1.05);
} else {
  loader.remove(); root.classList.remove('prima');
  if (RM) store.set('diottria:visto', 1);
  requestAnimationFrame(entrata);
}

/* avvio */
avviaLente();
aggiornaPosizione();
addEventListener('load', () => { adatta(); ScrollTrigger.refresh(); });
document.fonts?.ready.then(() => { adatta(); ScrollTrigger.refresh(); });
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { adatta(); ScrollTrigger.refresh(); }, 150); });
/* se si arriva con un #capitolo nell'indirizzo */
if (location.hash.length > 1 && document.getElementById(location.hash.slice(1))?.classList.contains('spread')) {
  setTimeout(() => vai(location.hash.slice(1), { subito: true }), 120);
}
window.__diottria = { vai, apriIndice, chiudiIndice, apriPrenota, chiudiPrenota };
