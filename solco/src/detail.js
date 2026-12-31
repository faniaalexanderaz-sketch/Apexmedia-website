/* "Tirare fuori" un disco: la copertina vola in primo piano, il vinile esce
   dalla busta e gira sul giradischi; la puntina si appoggia quando ascolti. */
import { gsap } from 'gsap';
import { GOLDMINE, SPEDIZIONE, genere, esc, euro, rng } from './data.js';
import { coverURL, drawLabel } from './covers.js';
import * as A from './audio.js';
import { needle, slide } from './sfx.js';
import * as St from './store.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);

const D = { d: null, list: [], i: 0, from: null, spin: null, open: false, raf: 0, armT: null, busy: false };
let el, sleeve, vinyl, platter, arm, info, wave, wctx, onClose = () => {}, getFromEl = () => null;
const bins = new Uint8Array(128);

export function initDetail(opts) {
  onClose = opts.onClose; getFromEl = opts.getFromEl;
  el = $('#disco'); sleeve = $('#dSleeve'); vinyl = $('#dVinyl'); platter = $('#platter'); arm = $('#arm'); info = $('#dInfo');
  gsap.set(arm, { transformOrigin: '46% 21.2%' });
  addEventListener('resize', () => { if (D.open && !D.busy) posa(); });
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act;
    if (a === 'close') close();
    if (a === 'prev') swap(-1);
    if (a === 'next') swap(1);
    if (a === 'play') toggle();
    if (a === 'cart') { St.addCart(D.d.id); renderInfo(); opts.toast(`“${D.d.titolo}” è nel carrello`, 'carrello'); }
    if (a === 'wish') { const on = St.toggleWish(D.d.id); renderInfo(); opts.toast(on ? 'Aggiunto alla lista dei desideri' : 'Tolto dalla lista dei desideri'); }
    if (a === 'opencart') { close(); opts.openCart(); }
  });
  el.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, em = f.querySelector('input[type=email]');
    if (!em.checkValidity() || !em.value) { em.focus(); f.querySelector('.err').textContent = 'Scrivi un indirizzo email valido.'; return; }
    St.avvisami(D.d.id, em.value.trim()); renderInfo();
    opts.toast('Fatto: ti scriviamo quando arriva una copia');
  });
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.target.matches('input')) return;
    if (e.key === 'ArrowRight') swap(1);
    if (e.key === 'ArrowLeft') swap(-1);
  });
  // la forma d'onda si può toccare per spostarsi... qui fa partire l'ascolto
  wave = $('#dWave', el) || null;
}

/* la busta e il vinile stanno già al loro posto finale: il volo è tutto in transform */
function posa() {
  const g = deckGeo();
  gsap.set(sleeve, { left: g.sx, top: g.sy, width: g.ss, height: g.ss });
  gsap.set(vinyl, { left: g.px - g.vs / 2, top: g.py - g.vs / 2, width: g.vs, height: g.vs });
  return g;
}
const inBusta = g => ({ x: g.sx + g.ss / 2 - g.px, y: g.sy + g.ss / 2 - g.py });
const versoCassetta = (g, r) => ({ x: r.left + r.width / 2 - (g.sx + g.ss / 2), y: r.top + r.height / 2 - (g.sy + g.ss / 2), scaleX: r.width / g.ss, scaleY: r.height / g.ss });

export const isOpen = () => D.open;

export async function openDisco(d, list, fromEl) {
  if (D.busy) return;
  D.d = d; D.list = list; D.i = list.indexOf(d); D.open = true; D.busy = true;
  el.hidden = false; document.documentElement.classList.add('modal');
  renderInfo();
  setArt(d);
  gsap.set([sleeve, vinyl], { clearProps: 'transform' });
  const geo = posa();
  const fr = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2 - 100, top: innerHeight, width: 200, height: 200 };
  D.from = fromEl;
  if (fromEl) fromEl.style.visibility = 'hidden';
  gsap.set(el, { autoAlpha: 1 });
  gsap.set(sleeve, { ...versoCassetta(geo, fr), rotation: 0, autoAlpha: 1 });
  gsap.set(vinyl, { ...inBusta(geo), rotation: 0, autoAlpha: 0 });
  gsap.set(arm, { rotation: 0 });
  const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { D.busy = false; if (D.pendingClose) return close(); $('[data-act="play"]', info)?.focus({ preventScroll: true }); } });
  const dur = RM ? 0 : 1;
  tl.fromTo('.d-bg', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 * dur, ease: 'none' }, 0)
    .fromTo('.d-deck .tt', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 * dur, ease: 'power2.out' }, 0.1 * dur)
    .to(sleeve, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: -3, duration: 0.75 * dur }, 0)
    .fromTo(info, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.6 * dur, ease: 'power2.out', clearProps: 'transform' }, 0.35 * dur)
    .set(vinyl, { autoAlpha: 1 }, 0.7 * dur)
    .add(() => slide(), 0.75 * dur)
    // il vinile esce dalla busta e scivola sul piatto
    .to(vinyl, { x: 0, y: 0, duration: 0.9 * dur, ease: 'power2.inOut' }, 0.78 * dur)
    .add(() => { vinyl.classList.add('on-platter'); spin(true); }, 1.5 * dur);
  await tl;
}

function setArt(d) {
  sleeve.querySelector('img').src = coverURL(d);
  const cv = drawLabel(d, 560);
  vinyl.innerHTML = '<img src="assets/img/vinile.webp" alt="">'; vinyl.appendChild(cv);
}

/* geometria del giradischi a schermo, per sapere dove volare */
function deckGeo() {
  const r = platter.getBoundingClientRect();
  const px = r.left + r.width / 2, py = r.top + r.height / 2;
  const vs = r.width * 0.97;
  const mob = innerWidth < 760;
  const ss = vs * (mob ? 0.86 : 1.02);
  const sx = px - vs / 2 - ss * (mob ? 0.62 : 0.78), sy = py - ss / 2 + (mob ? ss * 0.06 : ss * 0.04);
  return { px, py, vs, ss, sx: Math.max(mob ? -ss * 0.35 : 24, sx), sy };
}

function spin(on) {
  if (on) {
    if (D.spin) return;
    D.spin = gsap.to(vinyl.lastElementChild, { rotation: '+=360', duration: 1.8, ease: 'none', repeat: -1 });
    if (!RM) gsap.fromTo(D.spin, { timeScale: 0 }, { timeScale: 1, duration: 1.4, ease: 'power1.in' });
  } else if (D.spin) {
    const s = D.spin; D.spin = null;
    gsap.to(s, { timeScale: 0, duration: 0.9, ease: 'power2.out', onComplete: () => s.kill() });
  }
}

async function toggle() {
  if (A.playing() === D.d.id) return stopPlay();
  const btn = $('[data-act="play"]', info);
  btn.classList.add('is-loading'); btn.querySelector('.pl-t').textContent = 'Preparo il disco…';
  spin(true);
  // la puntina si sposta sul primo solco e si appoggia
  gsap.killTweensOf(arm);
  await gsap.to(arm, { rotation: 42, duration: RM ? 0 : 0.9, ease: 'power2.inOut' });
  gsap.fromTo(arm, { scale: 1.03 }, { scale: 1, duration: RM ? 0 : 0.3, ease: 'power2.in' });
  needle();
  const len = await A.play(D.d); D.len = len;
  btn.classList.remove('is-loading');
  if (!len) { btn.querySelector('.pl-t').textContent = 'Audio non disponibile'; return; }
  renderPlay();
  D.armT = gsap.to(arm, { rotation: 48, duration: len, ease: 'none', repeat: -1 });
  loop();
}
function stopPlay() {
  A.stop();
  cancelAnimationFrame(D.raf);
  D.armT?.kill(); D.armT = null;
  gsap.to(arm, { rotation: 0, duration: RM ? 0 : 0.8, ease: 'power2.inOut' });
  renderPlay(); drawWave(0, null);
}

function loop() {
  cancelAnimationFrame(D.raf);
  const tick = () => {
    if (!A.playing()) return;
    drawWave(A.progress(), A.levels(bins));
    const s = $('#dTime', info); if (s) s.textContent = fmt(A.progress() * (D.len || 8));
    D.raf = requestAnimationFrame(tick);
  };
  tick();
}

/* la forma d'onda: picchi veri del loop generato, che si muovono col suono */
async function drawWave(p, lv) {
  const cv = $('#dWave', info); if (!cv) return;
  const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  let peaks = D.peaks;
  if (!peaks || D.peaksFor !== D.d.id) {
    // prima di generare il suono: una forma d'onda deterministica dal seme
    const r = rng(D.d.seed); peaks = Array.from({ length: 120 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.31 + r() * 2)) * (0.6 + r() * 0.4));
  }
  const n = 72, bw = w / n;
  for (let i = 0; i < n; i++) {
    const pk = peaks[Math.floor((i / n) * peaks.length)];
    let a = pk;
    if (lv) a = Math.min(1, pk * 0.55 + (lv[(i * 3) % 60] / 255) * 0.75);
    const bh = Math.max(2, a * h * 0.9);
    c.fillStyle = i / n <= p && lv ? '#D9622B' : 'rgba(17,17,16,.38)';
    c.fillRect(i * bw + 1, (h - bh) / 2, Math.max(1, bw - 2), bh);
  }
}

async function swap(dir) {
  if (D.busy) return;
  const j = D.i + dir; if (j < 0 || j >= D.list.length) return;
  D.busy = true;
  if (A.playing()) stopPlay();
  spin(false);
  const geo = deckGeo(), dur = RM ? 0 : 1;
  vinyl.classList.remove('on-platter');
  await gsap.timeline()
    .to(vinyl, { ...inBusta(geo), duration: 0.45 * dur, ease: 'power2.in' })
    .set(vinyl, { autoAlpha: 0 })
    .to(sleeve, { x: -dir * innerWidth * 0.6, autoAlpha: 0, rotation: -dir * 12, duration: 0.45 * dur, ease: 'power2.in' })
    .to(info, { autoAlpha: 0, duration: 0.2 * dur }, '<');
  D.i = j; D.d = D.list[j]; D.peaks = null;
  setArt(D.d); renderInfo();
  gsap.set(vinyl, { rotation: 0 });
  await gsap.timeline()
    .fromTo(sleeve, { x: dir * innerWidth * 0.6, rotation: dir * 10, autoAlpha: 1 }, { x: 0, rotation: -3, duration: 0.6 * dur, ease: 'back.out(1.2)' })
    .to(info, { autoAlpha: 1, duration: 0.3 * dur }, '<0.2')
    .set(vinyl, { autoAlpha: 1 })
    .add(() => slide())
    .to(vinyl, { x: 0, y: 0, duration: 0.7 * dur, ease: 'power2.inOut' });
  vinyl.classList.add('on-platter');
  spin(true);
  D.busy = false;
  D.onSwap?.(D.d);
  if (D.pendingClose) close();
}
export const onSwap = f => (D.onSwap = f);

export async function close() {
  if (!D.open) return;
  if (D.busy) { D.pendingClose = true; return; }
  D.pendingClose = false;
  D.busy = true;
  if (A.playing()) stopPlay();
  spin(false);
  const geo = deckGeo(), dur = RM ? 0 : 1;
  vinyl.classList.remove('on-platter');
  const back = getFromEl(D.d) || D.from;
  const tl = gsap.timeline();
  tl.to(vinyl, { ...inBusta(geo), duration: 0.5 * dur, ease: 'power2.in' })
    .set(vinyl, { autoAlpha: 0 })
    .to(info, { autoAlpha: 0, duration: 0.3 * dur }, 0);
  if (back) {
    const r = back.getBoundingClientRect();
    tl.to(sleeve, { ...versoCassetta(geo, r), rotation: 0, duration: 0.65 * dur, ease: 'power3.inOut' });
  } else tl.to(sleeve, { autoAlpha: 0, y: 60, duration: 0.4 * dur });
  tl.to('.d-deck .tt', { autoAlpha: 0, duration: 0.35 * dur }, '<').to('.d-bg', { autoAlpha: 0, duration: 0.35 * dur }, '<0.15');
  await tl;
  if (D.from) D.from.style.visibility = '';
  if (back) back.style.visibility = '';
  el.hidden = true; document.documentElement.classList.remove('modal');
  D.open = false; D.busy = false;
  onClose(D.d);
}

/* ---------------- la scheda ---------------- */
function gradeRow(lbl, g) {
  const i = GOLDMINE.findIndex(x => x[0] === g);
  return `<div class="gr"><dt>${lbl}</dt><dd><b>${g}</b> <span>${GOLDMINE[i][1]}</span>
    <ol class="gr-scale" aria-hidden="true">${GOLDMINE.map((x, j) => `<li class="${j === i ? 'on' : ''}">${x[0]}</li>`).join('')}</ol>
    <small>${GOLDMINE[i][2]}</small></dd></div>`;
}

function renderPlay() {
  const b = $('[data-act="play"]', info); if (!b) return;
  const on = A.playing() === D.d.id;
  b.setAttribute('aria-pressed', on); b.classList.toggle('is-on', on);
  b.querySelector('.pl-t').textContent = on ? 'Ferma l’ascolto' : 'Ascolta un estratto';
}

export function renderInfo() {
  const d = D.d; if (!d) return;
  const g = genere(d.genere), sold = St.venduto(d), inC = St.inCart(d.id), w = St.inWish(d.id), av = St.haAvviso(d.id);
  const t = St.totals();
  const manca = t.sub >= SPEDIZIONE.sogliaGratis ? 0 : SPEDIZIONE.sogliaGratis - t.sub - (inC ? 0 : d.prezzo);
  info.innerHTML = `
    <div class="d-top">
      <p class="d-k">${esc(g.nome)}, ${d.anno} <span class="mono">${d.id}</span></p>
      <div class="d-nav">
        <button class="ui-btn sq" type="button" data-act="prev" ${D.i <= 0 ? 'disabled' : ''} aria-label="Disco precedente"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button class="ui-btn sq" type="button" data-act="next" ${D.i >= D.list.length - 1 ? 'disabled' : ''} aria-label="Disco successivo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
        <button class="ui-btn" type="button" data-act="close">Rimetti nella cassetta</button>
      </div>
    </div>
    <h2 class="d-artist" id="dTitle">${esc(d.artista)}</h2>
    <p class="d-title">${esc(d.titolo)}${d.stato === 'n' && !sold ? ' <em class="tag">appena arrivato</em>' : ''}</p>

    <div class="player">
      <button class="pl-btn" type="button" data-act="play" aria-pressed="false"><span class="pl-ico" aria-hidden="true"></span><span class="pl-t">Ascolta un estratto</span></button>
      <canvas id="dWave" class="pl-wave" aria-hidden="true"></canvas>
      <span class="pl-time" id="dTime">0:00</span>
    </div>
    <p class="pl-note">Estratto dimostrativo generato dal sito: un loop di pochi secondi, non la musica del disco.</p>

    <div class="buy">
      <p class="price">${sold ? `<s>${euro(d.prezzo)}</s> <small>copia unica, venduta</small>` : `${euro(d.prezzo)} <small>copia unica</small>`}</p>
      ${sold ? `
        <p class="sold">Venduto. Ne arriva un’altra copia? Ti avvisiamo noi.</p>
        ${av ? `<p class="ok">Avviso attivo per ${esc(av.email)}. Ti scriviamo appena entra in negozio.</p>` : `
        <form class="notify" novalidate>
          <label for="nEmail">La tua email</label>
          <div class="notify-row"><input id="nEmail" type="email" inputmode="email" autocomplete="email" placeholder="nome@email.it" required>
          <button class="btn btn-or" type="submit">Avvisami quando arriva</button></div>
          <p class="err" aria-live="polite"></p>
        </form>`}` : `
        <div class="buy-row">
          ${inC ? '<button class="btn btn-or" type="button" data-act="opencart">È nel carrello: vai alla cassa</button>'
                : `<button class="btn btn-or" type="button" data-act="cart">Metti nel carrello, ${euro(d.prezzo)}</button>`}
          <button class="btn btn-ghost sq-w ${w ? 'is-on' : ''}" type="button" data-act="wish" aria-pressed="${w}" aria-label="${w ? 'Togli dalla' : 'Aggiungi alla'} lista dei desideri">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
        </div>`}
      ${sold ? '' : `<p class="ship">${manca > 0 ? `Spedizione 8 € in scatola rinforzata. Ti mancano <b>${euro(manca)}</b> per averla gratis.` : 'Spedizione gratis in scatola rinforzata.'} Oppure ritiro in negozio, gratis.</p>`}
    </div>
    <dl class="grades">${gradeRow('Vinile', d.vinile)}${gradeRow('Copertina', d.copertina)}
      <div class="gr"><dt>Stampa</dt><dd>${esc(d.stampa)}, etichetta ${esc(d.etichetta)}</dd></div>
    </dl>

`;
  if (D.peaksFor !== d.id) {
    A.render(d).then(r => { if (D.d === d) { D.peaks = r.peaks; D.peaksFor = d.id; if (!A.playing()) drawWave(0, null); } });
  }
  requestAnimationFrame(() => drawWave(0, null));
  renderPlay();
}

const fmt = s => `0:${String(Math.floor(s)).padStart(2, '0')}`;
