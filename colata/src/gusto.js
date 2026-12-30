/* Il gusto in primo piano. Lo schermo prende il colore del gelato (piatto), la vaschetta vola dalla fila
   al centro (si misura dove sta e dove deve andare e si anima una copia, solo con transform) e per i gusti
   che hanno la pallina fotografata la pallina "esce" dalla vaschetta. */
import { gsap } from 'gsap';
import { F, FM, TAGN, esc } from './data.js';
import { hasPhoto } from './palline.js';
import { Sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx = null;
const el = () => $('#gusto');
let cur = null, srcEl = null, busy = false;

/* testo cioccolato sui gusti chiari, latte su quelli scuri (contrasto sempre sopra 4,5:1) */
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export const inkOf = f => lum(f.c) < 0.21 ? '#FFFBF3' : '#2E1B14';

function allergeni(f) {
  if (!f.a.length) return 'Nessuno dei 14 allergeni principali.';
  const s = f.a.join(', ');
  return s[0].toUpperCase() + s.slice(1) + '.';
}

function fill(f) {
  const i = F.indexOf(f);
  const tags = f.tg.map(t => `<li>${TAGN[t]}</li>`).join('');
  $('#gCard').innerHTML = `
    <p class="g-k">Gusto ${i + 1} di ${F.length}</p>
    <h2 id="gTitle" tabindex="-1">${esc(f.n)}</h2>
    <p class="g-d">${esc(f.d)}</p>
    ${tags ? `<ul class="g-tags">${tags}</ul>` : ''}
    <p class="g-all"><b>Allergeni</b> ${allergeni(f)}</p>
    <p class="g-act"><button class="btn" type="button" id="gAdd">Mettilo nella coppetta</button></p>
    <p class="g-note">Nel laboratorio passano latte, uova, glutine e frutta a guscio: se hai un'allergia grave, dillo al bancone.</p>`;
  $('#gAdd').addEventListener('click', () => { const id = cur.id; close(true); ctx.openBanco(id); });
  const photo = hasPhoto(f.id);
  $('#gStage').innerHTML = `
    <div class="g-plate">
      <img class="g-tub" src="assets/img/v-${f.id}-l.webp" alt="${esc(f.n)} nella vaschetta d'acciaio" draggable="false">
      ${photo ? `<img class="g-ball" src="assets/img/p-${f.id}-l.webp" alt="" draggable="false">` : ''}
    </div>`;
  const g = el();
  g.classList.toggle('has-ball', photo);
  g.style.setProperty('--gc', f.c);
  g.style.setProperty('--gi', inkOf(f));
  g.classList.toggle('scuro', inkOf(f) !== '#2E1B14');
}

function ballIn() {
  const b = $('.g-ball'); if (!b || RM) return;
  gsap.fromTo(b, { y: 60, scale: 0.6 }, { y: 0, scale: 1, duration: 0.9, ease: 'elastic.out(1,.6)', onStart: () => Sound.plop(0.6) });
}

export function openGusto(id, from) {
  if (busy) return;
  const f = FM[id]; if (!f) return;
  cur = f; srcEl = from;
  const g = el();
  fill(f);
  g.hidden = false; g.scrollTop = 0;
  ctx.dialogs.open(g, (instant) => close(instant));
  const tub = $('.g-tub', g);
  const fromImg = from && from.querySelector('.tub-img');
  if (RM || !fromImg) { $('#gTitle').focus(); return; }
  busy = true;
  const a = fromImg.getBoundingClientRect();
  gsap.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' });
  const show = () => {
    const b = tub.getBoundingClientRect();
    const clone = tub.cloneNode(); clone.className = 'fly'; clone.alt = '';
    Object.assign(clone.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
    document.body.appendChild(clone);
    tub.style.opacity = 0;
    const tl = gsap.timeline({ onComplete: () => { tub.style.opacity = ''; clone.remove(); busy = false; ballIn(); } });
    tl.fromTo(clone, { x: a.left - b.left, y: a.top - b.top, scaleX: a.width / b.width, scaleY: a.height / b.height, transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: 'power3.inOut' }, 0)
      .from('#gCard > *', { y: 24, opacity: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04, clearProps: 'transform,opacity' }, 0.2);
    $('#gTitle').focus({ preventScroll: true });
  };
  tub.complete ? requestAnimationFrame(show) : tub.addEventListener('load', show, { once: true });
}

function close(instant) {
  const g = el(); if (g.hidden) return;
  const done = () => { g.hidden = true; gsap.set(g, { clearProps: 'opacity' }); ctx.dialogs.close(g); busy = false; };
  if (srcEl && document.contains(srcEl)) ctx.reveal(srcEl);
  if (RM || instant) { done(); return; }
  busy = true;
  gsap.to(g, { opacity: 0, duration: 0.22, ease: 'power1.in', onComplete: done });
}

function step(d) {
  if (busy || !cur) return;
  let i = F.indexOf(cur), f, next, giri = 0;
  do { i = (i + d + F.length) % F.length; f = F[i]; next = document.querySelector(`.tub[data-id="${f.id}"]`); giri++; }
  while (giri < F.length && next && next.closest('.tub-li').hidden);   // i gusti tolti dai filtri si saltano
  Sound.tick();
  if (RM) { cur = f; srcEl = next; fill(f); $('#gTitle').focus(); return; }
  busy = true;
  gsap.timeline()
    .to(['.g-plate', '#gCard'], { x: -40 * d, opacity: 0, duration: 0.2, ease: 'power2.in' })
    .add(() => { cur = f; srcEl = next; fill(f); })
    .fromTo('.g-plate', { x: 60 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' })
    .fromTo('#gCard', { x: 40 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out', onComplete: () => { busy = false; ballIn(); $('#gTitle').focus({ preventScroll: true }); } }, '<0.05');
}

export function initGusto(c) {
  ctx = c;
  $('#gPrev').addEventListener('click', () => step(-1));
  $('#gNext').addEventListener('click', () => step(1));
  el().addEventListener('click', e => { if (e.target.closest('[data-close-gusto]')) close(); });
  el().addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
}
