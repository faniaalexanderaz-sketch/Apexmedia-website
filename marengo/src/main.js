/* Autoscuola Marengo · demo Apex Media
   "Si guida": lo scroll fa avanzare l'auto su una strada 3D, i cartelli sono le sezioni. */
import { gsap } from 'gsap';
import { STOPS, DOMANDE, statoSegreteria } from './data.js';
import { C } from './content.js';
import { signURL } from './signs.js';
import { createQuiz, boardHTML } from './quiz.js';
import { initIscrizione, openIscrizione, isIscrizioneOpen } from './iscrizione.js';
import { buildLibretto } from './libretto.js';
import { Sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const MOBILE = matchMedia('(max-width: 760px)').matches || (matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 820);
const FINE = matchMedia('(pointer: fine)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}
const STATIC = RM || params.has('statico') || !hasWebGL();

const fontsReady = Promise.race([
  Promise.all(['900 40px Overpass', '800 40px Overpass', '700 40px Overpass', '600 40px Overpass', '700 40px "Overpass Mono"', '600 40px "Overpass Mono"'].map(f => document.fonts?.load(f))),
  new Promise(r => setTimeout(r, 1800))
]);

/* ------------------------------------------------------------------ */
/* Versione statica: il libretto è la pagina                           */
/* ------------------------------------------------------------------ */
async function bootStatic() {
  document.documentElement.classList.add('is-static');
  $('#loader')?.remove();
  await fontsReady;
  const lb = $('#libretto');
  lb.removeAttribute('role'); lb.removeAttribute('aria-modal'); lb.hidden = false;
  buildLibretto(lb, { road: false, onIscriviti: () => openIscrizione() });
  initIscrizione({ reduced: RM });
  if (location.hash) $(location.hash)?.scrollIntoView();
}

/* ------------------------------------------------------------------ */
/* Loader: il quadro si accende (solo alla prima visita)               */
/* ------------------------------------------------------------------ */
function loader(ready) {
  const L = $('#loader');
  let seen = false; try { seen = localStorage.getItem('marengo:visto') === '1'; localStorage.setItem('marengo:visto', '1'); } catch (e) {}
  const out = () => new Promise(res => gsap.to(L, { clipPath: 'inset(0 0 100% 0)', duration: 0.55, ease: 'power3.inOut', onComplete: () => { L.remove(); res(); } }));
  if (seen) { L.classList.add('quick'); return ready.then(out); }
  const tl = gsap.timeline();
  tl.to('.ld-key', { rotation: 70, duration: 0.3, ease: 'back.out(2)', transformOrigin: '50% 50%' })
    .to('.ld-spie i', { opacity: 1, duration: 0.05, stagger: 0.03 }, 0.3)
    .fromTo('.ld-needle', { rotation: -120 }, { rotation: 120, duration: 0.45, ease: 'power2.out', svgOrigin: '60 60' }, 0.35)
    .to('.ld-needle', { rotation: -100, duration: 0.4, ease: 'power2.inOut', svgOrigin: '60 60' }, 0.85)
    .to('.ld-spie i:not(.keep)', { opacity: 0.12, duration: 0.05, stagger: 0.02 }, 0.95)
    .fromTo('.ld-word', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 0.5);
  return Promise.all([ready, new Promise(r => setTimeout(r, 1300))]).then(out);
}

/* ------------------------------------------------------------------ */
/* Esperienza su strada                                                */
/* ------------------------------------------------------------------ */
async function bootRoad() {
  const canvas = $('#gl');
  let resolveReady; const ready = new Promise(r => (resolveReady = r));
  const loaderDone = loader(ready);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  await fontsReady;
  let world;
  try {
    const mod = await import('./world.js');
    const tw = performance.now();
    world = mod.createWorld({ canvas, mobile: MOBILE });
    if (params.has('debug')) console.log('createWorld ms', Math.round(performance.now() - tw));
  } catch (e) {
    console.warn('WebGL non disponibile, passo al libretto', e);
    $('#loader')?.remove(); $('#road').remove(); canvas.remove();
    return bootStatic();
  }
  const W = () => innerWidth, H = () => innerHeight;
  world.resize(W(), H());
  world.update(0); world.render();

  initIscrizione({ reduced: false });
  const lbEl = $('#libretto');
  const lb = buildLibretto(lbEl, { road: true, goTo: id => { closeLibretto(); setTimeout(() => goToStop(id), 350); }, onIscriviti: () => openIscrizione() });

  /* ---------- stato di guida ---------- */
  const LEN = world.LEN;
  const MAXP = 0.978;
  const S = { target: 0, prog: 0, kmh: 0 };
  const stops = STOPS.map((s, i) => ({ ...s, i, magnet: s.id === 'arrivo' ? s.s - 0.0055 : s.s - 0.0105,
    win: [s.s - 0.033, s.id === 'arrivo' ? 1 : (s.until ? s.until + 0.004 : s.s - 0.0012)] }));
  const byId = Object.fromEntries(stops.map(s => [s.id, s]));
  let auto = null, manualAt = 0, magnetFree = true, touching = false, pedal = null;
  const dismissed = new Set();
  const modalOpen = () => isIscrizioneOpen() || !lbEl.hidden;
  const inQuiz = () => world.state.mode === 'quiz';

  function driveTo(p, durMax = 4.2) {
    auto?.kill();
    p = clamp(p, 0, MAXP);
    const d = Math.abs(p - S.target);
    return new Promise(res => {
      auto = gsap.to(S, { target: p, duration: clamp(0.7 + d * 16, 0.7, durMax), ease: 'power2.inOut', onComplete: () => { auto = null; res(); } });
    });
  }
  function nudge(dp) {
    if (inQuiz() || modalOpen()) return;
    auto?.kill(); auto = null;
    S.target = clamp(S.target + dp, 0, MAXP);
    manualAt = performance.now(); magnetFree = true;
  }
  const nextStop = dir => {
    const p = S.target + dir * 0.004;
    const list = dir > 0 ? stops.filter(s => s.magnet > p) : stops.filter(s => s.magnet < p - 0.002).reverse();
    if (list[0]) goToStop(list[0].id); else if (dir < 0) driveTo(0);
  };
  function goToStop(id, focus = true) {
    if (inQuiz()) return;
    const s = byId[id]; if (!s) return;
    dismissed.delete(id);
    if (focus) pendingFocus = id;
    driveTo(s.magnet);
  }

  /* ---------- input ---------- */
  const PX_FULL = MOBILE ? 22000 : 26000;
  addEventListener('wheel', e => {
    if (modalOpen() || inQuiz()) return;
    const sc = e.target.closest?.('.c-content');
    if (sc && sc.scrollHeight > sc.clientHeight + 2) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
    nudge(clamp(d, -240, 240) / PX_FULL);
  }, { passive: true });

  let ty = 0, tv = 0, tt = 0;
  addEventListener('touchstart', e => {
    if (modalOpen() || inQuiz() || e.target.closest('.cartello, .quizhud, button, a, input, dialog')) return;
    touching = true; ty = e.touches[0].clientY; tv = 0; tt = performance.now(); auto?.kill();
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!touching) return;
    const y = e.touches[0].clientY, now = performance.now();
    const dp = (ty - y) / innerHeight * 0.06;
    nudge(dp); tv = lerp(tv, dp / Math.max(1, now - tt) * 1000, 0.5); ty = y; tt = now;
  }, { passive: true });
  addEventListener('touchend', () => { if (!touching) return; touching = false; nudge(clamp(tv * 0.28, -0.05, 0.05)); });

  addEventListener('keydown', e => {
    if (isIscrizioneOpen()) return;
    if (e.key === 'Escape') {
      if (!lbEl.hidden) { closeLibretto(); return; }
      if (panel.cur) { dismiss(); return; }
      return;
    }
    if (modalOpen()) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (inQuiz()) {
      if (!rq.waiting) return;
      if (e.key === 'ArrowLeft' || e.key === 'v' || e.key === 'V') { e.preventDefault(); rq.answer(true); }
      if (e.key === 'ArrowRight' || e.key === 'f' || e.key === 'F') { e.preventDefault(); rq.answer(false); }
      return;
    }
    const inPanel = e.target.closest?.('.c-content');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (inPanel) return; e.preventDefault(); nudge((e.key === 'ArrowDown' ? 1 : -1) * 0.006); }
    else if (e.key === 'PageDown' || (e.key === ' ' && tag !== 'button' && tag !== 'a')) { e.preventDefault(); nextStop(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); nextStop(-1); }
    else if (e.key === 'Home') { e.preventDefault(); driveTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goToStop('arrivo'); }
  });

  /* pedale: tieni premuto per accelerare, tocco breve = prossimo cartello */
  const pedalBtn = $('#pedal');
  pedalBtn.addEventListener('pointerdown', e => { if (inQuiz()) return; pedal = { t: performance.now() }; pedalBtn.setPointerCapture(e.pointerId); pedalBtn.classList.add('down'); auto?.kill(); });
  const pedalUp = () => { if (!pedal) return; const short = performance.now() - pedal.t < 260; pedal = null; pedalBtn.classList.remove('down'); manualAt = performance.now(); magnetFree = true; if (short) nextStop(1); };
  pedalBtn.addEventListener('pointerup', pedalUp); pedalBtn.addEventListener('pointercancel', pedalUp);
  pedalBtn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nextStop(1); } });
  pedalBtn.addEventListener('click', e => { if (e.detail === 0) nextStop(1); });
  $('#brand').addEventListener('click', () => { if (!inQuiz()) driveTo(0); });

  /* ---------- pannello del cartello ---------- */
  const pEl = $('#cartello'), pFace = $('.c-face img', pEl), pSign = $('.c-sign', pEl), pBody = $('.c-body', pEl), pBg = $('.c-bg', pEl), pFaceBox = $('.c-face', pEl);
  const panel = { cur: null, phase: 'closed', K: { v: 0 }, F: null, from: null, last: null, tw: null };
  let pendingFocus = null;
  const TITLE = { patenti: 'Patenti', strada: 'La strada per la patente', orari: 'Orari della teoria', istruttori: 'Chi ti siede accanto', genitori: 'Per i genitori', dove: 'Dove siamo', quiz: 'Quiz all\'incrocio', arrivo: 'Arrivo', apex: 'Demo · Apex Media' };
  function fillPanel(id) {
    const s = byId[id];
    pEl.className = 'cartello c-' + id;
    const url = signURL(id === 'apex' ? 'apex' : s.sign);
    pFace.src = url; pSign.src = url;
    $('#cKick').textContent = s ? `Cartello ${s.i + 1} di ${stops.length}` : 'Cartellone a bordo strada';
    $('#cTitle').textContent = TITLE[id];
    const ct = $('#cContent');
    if (id === 'quiz') {
      ct.innerHTML = `<p class="lead">Dieci domande vero o falso, come all'esame. Ogni domanda è un bivio: <b>Vero a sinistra, Falso a destra</b>. Hai 4 minuti e puoi sbagliarne al massimo una.</p>
        <button type="button" class="btn btn-blu btn-big" id="quizGo">Prendi l'incrocio <small>Inizia la simulazione</small></button>
        <p class="fine">Simulazione dimostrativa, non sostituisce i quiz ministeriali.</p>
        <h4 class="board-t">Classifica di oggi</h4>${boardHTML()}`;
      $('#quizGo').addEventListener('click', startRoadQuiz);
    } else ct.innerHTML = C[id]();
    ct.scrollTop = 0;
    const prev = $('#cPrev'), next = $('#cNext');
    prev.hidden = !s || s.i === 0; next.hidden = !s || s.i === stops.length - 1;
    if (s && s.i > 0) prev.querySelector('span').textContent = stops[s.i - 1].t;
    if (s && s.i < stops.length - 1) next.querySelector('span').textContent = stops[s.i + 1].t;
    tappaAttiva = -2;
  }
  function openPanel(id, fromRect) {
    panel.cur = id; panel.phase = 'opening'; panel.from = fromRect || null;
    fillPanel(id);
    pEl.hidden = false; pEl.style.transform = 'none';
    panel.F = pEl.getBoundingClientRect();
    $('#cContent').scrollTop = 0;
    document.documentElement.classList.add('panel-open');
    panel.tw?.kill();
    panel.tw = gsap.to(panel.K, { v: 1, duration: 0.85, ease: 'power3.out', onComplete: () => { panel.phase = 'open'; } });
    $('#live').textContent = 'Cartello aperto: ' + TITLE[id];
    if (pendingFocus === id || fromRect) { pendingFocus = null; setTimeout(() => $('#cTitle').focus({ preventScroll: true }), 300); }
    Sound.ding();
  }
  function closePanel() {
    if (panel.phase === 'closing' || panel.phase === 'closed') return;
    panel.phase = 'closing';
    const hadFocus = pEl.contains(document.activeElement);
    panel.tw?.kill();
    panel.tw = gsap.to(panel.K, { v: 0, duration: 0.5, ease: 'power2.in', onComplete: () => {
      panel.phase = 'closed'; panel.cur = null; pEl.hidden = true;
      document.documentElement.classList.remove('panel-open');
      if (hadFocus) $('#road').focus({ preventScroll: true });
    } });
  }
  function dismiss() { if (panel.cur) dismissed.add(panel.cur); closePanel(); }
  $('.c-x', pEl).addEventListener('click', dismiss);
  $('#cPrev').addEventListener('click', () => { pendingFocus = 'x'; nextStop(-1); });
  $('#cNext').addEventListener('click', () => nextStop(1));
  function wantPanel() {
    if (inQuiz() || modalOpen()) return null;
    if (panel.cur === 'apex') return Math.abs(S.prog - apexAt) < 0.012 ? 'apex' : null;
    const p = S.prog, dest = auto ? auto.vars.target : S.target;
    for (const s of stops) if (p >= s.win[0] && p <= s.win[1]) {
      if (dismissed.has(s.id)) return null;
      // di passaggio a tutta velocità verso un altro cartello: non aprire
      if (s.id !== panel.cur && S.kmh > 45 && (dest < s.win[0] || dest > s.win[1])) return null;
      return s.id;
    }
    return null;
  }
  function syncPanel() {
    stops.forEach(s => { if (dismissed.has(s.id) && (S.prog < s.win[0] - 0.002 || S.prog > s.win[1] + 0.002)) dismissed.delete(s.id); });
    const want = wantPanel();
    if (panel.phase === 'closed') { if (want) openPanel(want); }
    else if (panel.phase !== 'closing' && want !== panel.cur) closePanel();
  }
  let apexAt = 0;
  function openApex(x, y) {
    if (panel.phase !== 'closed') { closePanel(); setTimeout(() => openApex(x, y), 520); return; }
    apexAt = S.prog; openPanel('apex', { x: x - 30, y: y - 18, w: 60, h: 36 });
  }
  /* trasformazione continua: il pannello cresce dal cartello proiettato */
  function layoutPanel() {
    if (!panel.cur || pEl.hidden) return;
    const k = panel.K.v, F = panel.F;
    let R = panel.cur === 'apex' ? panel.from : world.project(panel.cur, W(), H());
    if (R) panel.last = R;
    else R = panel.last ? { x: W() + 40, y: panel.last.y, w: panel.last.w, h: panel.last.h } : { x: W() * 0.7, y: H() * 0.4, w: 40, h: 40 };
    const sx = lerp(R.w / F.width, 1, k), sy = lerp(R.h / F.height, 1, k);
    const tx = lerp(R.x - F.left, 0, k), ty = lerp(R.y - F.top, 0, k);
    pEl.style.transform = k >= 0.999 ? 'none' : `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`;
    pFaceBox.style.opacity = 1 - sstep(0.35, 0.78, k);
    pBg.style.opacity = sstep(0.12, 0.55, k);
    pBody.style.opacity = sstep(0.55, 0.95, k);
    pBody.style.visibility = k < 0.5 ? 'hidden' : 'visible';
  }
  /* tappe della strada per la patente: si accendono passando i cippi */
  let tappaAttiva = -2;
  function syncTappe() {
    if (panel.cur !== 'strada') return;
    const n = world.cippi.filter(u => S.prog > u - 0.0035).length - 1;
    if (n === tappaAttiva) return;
    tappaAttiva = n;
    $$('#cContent .tappe li').forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); });
    const li = $(`#cContent .tappe li[data-i="${n}"]`);
    if (li) { const ct = $('#cContent'); ct.scrollTo({ top: li.offsetTop - ct.clientHeight * 0.3, behavior: 'smooth' }); }
  }

  /* ---------- quiz all'incrocio ---------- */
  const qhud = $('#quizHud');
  const QLEN = world.QLEN, approach = i => world.forks[i].a - 17 / QLEN;
  const tweenQ = (u, dur, ease = 'power1.inOut') => new Promise(res => gsap.to(world.state, { qu: u, duration: dur, ease, onComplete: res }));
  const rq = createQuiz(qhud, {
    road: true,
    drive: async (i, val) => {
      Sound.blinker(false);
      world.sides[i] = val ? -1 : 1;
      world.forkHighlight(i, val);
      await tweenQ(world.forks[i].b + 6 / QLEN, 2.3);
      world.forkHighlight(-1);
      const right = val === DOMANDE[i].a;
      right ? Sound.ding() : Sound.buzz();
    },
    toNext: async i => { await tweenQ(approach(i), 1.4, 'power2.inOut'); },
    onExit: exitRoadQuiz,
    onAgain: async () => { await exitRoadQuiz(); goToStop('quiz'); },
    onIscriviti: () => openIscrizione(),
    onHover: v => { if (rq.waiting) world.forkHighlight(rq.index, v); },
    onState: s => { if (s.phase === 'ask') Sound.blinker(true); else Sound.blinker(false); }
  });
  async function startRoadQuiz() {
    if (inQuiz()) return;
    closePanel();
    await driveTo(world.Q0, 2);
    S.prog = S.target = world.Q0;
    world.sides.fill(1);
    world.state.qu = 0; world.state.mode = 'quiz';
    document.documentElement.classList.add('quiz-on');
    qhud.hidden = false; qhud.classList.add('is-moving');
    rq.reset();
    await tweenQ(approach(0), 2.2, 'power2.inOut');
    qhud.classList.remove('is-moving');
    rq.start();
    gsap.fromTo($('.qz-card', qhud), { clipPath: 'inset(0 0 100% 0 round 18px)' }, { clipPath: 'inset(0 0 0% 0 round 18px)', duration: 0.6, ease: 'power3.out', clearProps: 'clipPath' });
  }
  let exiting = false;
  async function exitRoadQuiz() {
    if (!inQuiz() || exiting) return;
    exiting = true; rq.stop(); Sound.blinker(false);
    gsap.to(qhud, { opacity: 0, duration: 0.3, onComplete: () => { qhud.hidden = true; qhud.style.opacity = ''; } });
    const rest = 1 - world.state.qu;
    await tweenQ(1, clamp(rest * 7, 1.2, 4), 'power2.inOut');
    world.state.mode = 'drive';
    S.prog = S.target = world.Q1;
    document.documentElement.classList.remove('quiz-on');
    exiting = false;
    $('#road').focus({ preventScroll: true });
  }

  /* ---------- libretto ---------- */
  const skipBtns = $$('[data-libretto]');
  function openLibretto(e) {
    e?.preventDefault();
    if (!lbEl.hidden) return;
    lbEl.hidden = false; document.documentElement.classList.add('modal-open');
    skipBtns.forEach(b => b.setAttribute('aria-expanded', 'true'));
    const b = $('#skipBtn').getBoundingClientRect();
    gsap.fromTo(lbEl, { clipPath: `circle(0px at ${b.left + b.width / 2}px ${b.top + b.height / 2}px)` }, { clipPath: `circle(${Math.hypot(W(), H()) * 1.05}px at ${b.left + b.width / 2}px ${b.top + b.height / 2}px)`, duration: 0.8, ease: 'power3.inOut', clearProps: 'clipPath' });
    lbEl.scrollTop = 0;
    setTimeout(() => $('#lbT', lbEl).focus({ preventScroll: true }), 50);
  }
  function closeLibretto() {
    if (lbEl.hidden) return;
    const b = $('#skipBtn').getBoundingClientRect();
    gsap.to(lbEl, { clipPath: `circle(0px at ${b.left + b.width / 2}px ${b.top + b.height / 2}px)`, duration: 0.6, ease: 'power3.inOut', onComplete: () => {
      lbEl.hidden = true; gsap.set(lbEl, { clearProps: 'clipPath' }); document.documentElement.classList.remove('modal-open');
      skipBtns.forEach(x => x.setAttribute('aria-expanded', 'false')); $('#skipBtn').focus({ preventScroll: true });
    } });
  }
  skipBtns.forEach(b => b.addEventListener('click', openLibretto));
  $('#lbT', lbEl).tabIndex = -1;
  $('.lb-close', lbEl)?.addEventListener('click', closeLibretto);

  /* ---------- suono ---------- */
  $('#soundBtn').addEventListener('click', e => {
    const on = Sound.toggle(); e.currentTarget.setAttribute('aria-pressed', String(on));
    $('span', e.currentTarget).textContent = on ? 'acceso' : 'spento';
  });

  /* ---------- navigatore (mappa) e barra delle tappe (mobile) ---------- */
  const md = world.mapData();
  const NW = 240, NH = 132, pad = 12;
  const toMap = ([x, z]) => [-z, x];
  const all = md.main.concat(md.quiz).map(toMap);
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const mx0 = Math.min(...xs), mx1 = Math.max(...xs), my0 = Math.min(...ys), my1 = Math.max(...ys);
  const sc = Math.min((NW - pad * 2) / (mx1 - mx0), (NH - pad * 2) / (my1 - my0));
  const ox = (NW - (mx1 - mx0) * sc) / 2, oy = (NH - (my1 - my0) * sc) / 2;
  const mp = p => { const [a, b] = toMap(p); return [ox + (a - mx0) * sc, oy + (b - my0) * sc]; };
  const path = arr => arr.map((p, i) => (i ? 'L' : 'M') + mp(p).map(v => v.toFixed(1)).join(' ')).join('');
  $('#naviMap').innerHTML = `<path d="${path(md.quiz)}" class="nv-q"/><path d="${path(md.main)}" class="nv-road"/><path d="${path(md.main)}" class="nv-done" id="nvDone"/>`;
  const doneEl = $('#nvDone'); const doneLen = doneEl.getTotalLength(); doneEl.style.strokeDasharray = doneLen;
  $('#naviBtns').innerHTML = stops.map(s => { const [x, y] = mp(md.at(s.s)); return `<button type="button" class="nv-stop" data-go="${s.id}" style="left:${x / NW * 100}%;top:${y / NH * 100}%" aria-label="Vai al cartello ${s.i + 1}: ${s.t}"><span>${s.i + 1}</span></button>`; }).join('') + '<i class="nv-car" id="nvCar" aria-hidden="true"></i>';
  $('#route').innerHTML = `<div class="rt-line"><i id="rtFill"></i></div>` + stops.map(s => `<button type="button" class="rt-stop" data-go="${s.id}" aria-label="Vai al cartello ${s.i + 1}: ${s.t}"><span>${s.i + 1}</span></button>`).join('');
  $$('[data-go]', $('#hud')).forEach(b => b.addEventListener('click', () => { if (inQuiz()) return; goToStop(b.dataset.go); }));
  const nvCar = $('#nvCar'), rtFill = $('#rtFill');

  /* ---------- click e hover sulla scena ---------- */
  const cursor = $('#cursor');
  let hoverXY = null, pickHit = null;
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hoverXY = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerleave', () => { hoverXY = null; pickHit = null; });
  canvas.addEventListener('click', e => {
    const d = world.pick(e.clientX, e.clientY, W(), H()); if (!d) return;
    if (d.kind === 'stop') { if (!inQuiz()) goToStop(d.id); }
    else if (d.kind === 'home') { if (!inQuiz()) driveTo(0); }
    else if (d.kind === 'apex') { if (!inQuiz()) openApex(e.clientX, e.clientY); }
    else if (d.kind === 'answer' && inQuiz() && rq.waiting && rq.index === d.i) rq.answer(d.v);
  });
  if (FINE) {
    document.documentElement.classList.add('has-cursor');
    const qx = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3' }), qy = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3' });
    addEventListener('pointermove', e => {
      qx(e.clientX); qy(e.clientY);
      const t = e.target;
      const link = t.closest?.('a, button, label, summary, [role=radio], input[type=checkbox], input[type=radio]');
      cursor.classList.toggle('is-link', !!link || (t === canvas && !!pickHit));
    });
    document.addEventListener('pointerleave', () => cursor.classList.add('off'));
    document.addEventListener('pointerenter', () => cursor.classList.remove('off'));
  }

  /* ---------- HUD ---------- */
  const wheel = $('#wheel'), needle = $('#needle'), kmhEl = $('#kmh'), nextEl = $('#nextSign'), naviSt = $('#naviSt'), intro = $('#intro');
  const st = statoSegreteria(); naviSt.textContent = st.t; naviSt.classList.toggle('on', st.aperta);
  let lastTxt = 0, introOn = true;
  function hud(dt) {
    wheel.style.transform = `rotate(${(world.steer * 110).toFixed(1)}deg)`;
    needle.style.transform = `rotate(${(-120 + clamp(S.kmh / 140, 0, 1) * 240).toFixed(1)}deg)`;
    const now = performance.now();
    if (now - lastTxt > 120) {
      lastTxt = now;
      kmhEl.textContent = Math.round(S.kmh);
      if (inQuiz()) nextEl.innerHTML = '<b>Incrocio del quiz</b><span>Vero a sinistra, Falso a destra</span>';
      else {
        const nx = stops.find(s => s.s > S.prog + 0.001);
        nextEl.innerHTML = nx ? `<b>${nx.t}</b><span>${Math.max(0, Math.round((nx.s - S.prog) * LEN / 10) * 10)} m</span>` : '<b>Sei arrivato</b><span>Iscriviti al cartello</span>';
      }
    }
    let pos;
    if (inQuiz()) pos = mp(md.qat(world.state.qu)); else pos = mp(md.at(S.prog));
    nvCar.style.left = pos[0] / NW * 100 + '%'; nvCar.style.top = pos[1] / NH * 100 + '%';
    doneEl.style.strokeDashoffset = doneLen * (1 - (inQuiz() ? world.Q0 : S.prog));
    const f = clamp((S.prog - stops[0].s) / (stops[stops.length - 1].s - stops[0].s), 0, 1);
    rtFill.style.transform = `scaleX(${f})`;
    $$('.nv-stop, .rt-stop').forEach(b => { const s = byId[b.dataset.go]; b.classList.toggle('passed', S.prog >= s.magnet - 0.002); b.classList.toggle('cur', panel.cur === s.id); });
    const io = S.prog < 0.006 && !inQuiz();
    if (io !== introOn) { introOn = io; gsap.to(intro, { autoAlpha: io ? 1 : 0, y: io ? 0 : -24, duration: 0.5, ease: 'power2.out' }); }
  }

  /* ---------- ciclo ---------- */
  let last = performance.now(), prevProg = 0, hoverT = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!lbEl.hidden && lbEl.style.clipPath === '') { requestAnimationFrame(frame); return; } // libretto aperto: la strada si ferma
    if (pedal && now - pedal.t > 200) S.target = clamp(S.target + dt * 0.022, 0, MAXP);
    if (!inQuiz()) {
      // calamita: da fermo, vicino a un cartello, l'auto si accosta
      if (!auto && !touching && !pedal && magnetFree && now - manualAt > 650) {
        magnetFree = false;
        const m = stops.find(s => Math.abs(S.target - s.magnet) < 0.016 && Math.abs(S.target - s.magnet) > 0.0004);
        if (m) driveTo(m.magnet, 1.1);
      }
      S.prog += (S.target - S.prog) * (1 - Math.exp(-dt * 2.8));
      world.state.p = S.prog;
    }
    const v = inQuiz() ? 0 : Math.abs(S.prog - prevProg) / Math.max(dt, 1e-3) * LEN; prevProg = S.prog;
    const qv = inQuiz() ? (world._qv || 0) : 0;
    S.kmh = lerp(S.kmh, Math.min(140, (v + qv) * 0.5), 1 - Math.exp(-dt * 5));
    world.update(S.kmh / 100);
    world.render();
    if (hoverXY && now - hoverT > 90) { hoverT = now; pickHit = world.pick(hoverXY[0], hoverXY[1], W(), H()); if (!FINE) canvas.style.cursor = pickHit ? 'pointer' : ''; cursor.classList.toggle('is-link', !!pickHit); }
    syncPanel(); layoutPanel(); syncTappe(); hud(dt);
    Sound.speed(S.kmh / 110);
    requestAnimationFrame(frame);
  }
  /* velocità nel quiz: dalla variazione di qu */
  let prevQu = 0;
  gsap.ticker.add(() => { const dq = Math.abs(world.state.qu - prevQu); prevQu = world.state.qu; world._qv = dq * QLEN * 60; });

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { world.resize(W(), H()); if (panel.cur) { pEl.style.transform = 'none'; panel.F = pEl.getBoundingClientRect(); } }, 120);
  });

  /* deep link: #patenti, #quiz, #arrivo ... */
  const hash = location.hash.slice(1);
  if (byId[hash]) { S.prog = S.target = byId[hash].magnet - 0.02; setTimeout(() => goToStop(hash, false), 600); }
  if (hash === 'libretto') setTimeout(openLibretto, 200);

  requestAnimationFrame(frame);
  resolveReady();
  await loaderDone;
  document.documentElement.classList.add('ready');
  if (!byId[hash]) gsap.from('.intro > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
  gsap.from('.hud-top > *, .dash', { y: (i, el) => el.classList.contains('dash') ? 80 : -30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', delay: 0.1, clearProps: 'transform,opacity' });
}

if (STATIC) bootStatic(); else bootRoad();
