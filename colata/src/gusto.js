/* Il gusto in primo piano. La vaschetta vola dalla vetrina al centro (Flip fatto a mano: si misura dove sta
   e dove deve andare, si anima una copia), lo sfondo si apre a cerchio dal punto toccato, e per i gusti che
   hanno la pallina fotografata la pallina "esce" dalla vaschetta come presa con la paletta. */
import { gsap } from 'gsap';
import { F, FM, TAGN, esc } from './data.js';
import { hasPhoto } from './palline.js';
import { Sound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx = null;
const el = () => $('#gusto');
let cur = null, srcEl = null, busy = false;

function mix(hex, to, k) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const r = Math.round(((a >> 16) * (1 - k)) + ((b >> 16) * k)), g = Math.round((((a >> 8) & 255) * (1 - k)) + (((b >> 8) & 255) * k)), bl = Math.round(((a & 255) * (1 - k)) + ((b & 255) * k));
  return `rgb(${r},${g},${bl})`;
}
const bgOf = f => mix(f.c, '#2B1A14', 0.62);

function allergeni(f) {
  if (!f.a.length) return 'Nessuno dei 14 allergeni principali.';
  const s = f.a.join(', ');
  return s[0].toUpperCase() + s.slice(1) + '.';
}

function fill(f) {
  const i = F.indexOf(f);
  const tags = f.tg.map(t => `<li>${TAGN[t]}</li>`).join('');
  $('#gCard').innerHTML = `
    <p class="g-k">Gusto ${i + 1} di 18</p>
    <h2 id="gTitle" tabindex="-1">${esc(f.n)}</h2>
    <p class="g-d">${esc(f.d)}</p>
    ${tags ? `<ul class="g-tags">${tags}</ul>` : ''}
    <p class="g-all"><span>Allergeni</span> ${allergeni(f)}</p>
    <div class="g-act">
      <button class="btn btn-cream" type="button" id="gAdd">Mettilo nella coppetta</button>
    </div>
    <p class="g-note">Nel laboratorio passano latte, uova, glutine e frutta a guscio: se hai un'allergia grave, dillo al bancone.</p>`;
  $('#gAdd').addEventListener('click', () => { const id = cur.id; close(true); ctx.openBanco(id); });
  const photo = hasPhoto(f.id);
  $('#gStage').innerHTML = `
    <div class="g-plate">
      ${photo ? `<img class="g-ball" src="assets/img/p-${f.id}-l.webp" alt="" draggable="false">` : ''}
      <img class="g-tub" src="assets/img/v-${f.id}-l.webp" alt="${esc(f.n)} in vaschetta" draggable="false">
      <span class="g-shadow" aria-hidden="true"></span>
    </div>`;
  el().classList.toggle('has-ball', photo);
  el().style.setProperty('--gc', bgOf(f));
  el().style.setProperty('--fc', f.c);
}

function ballIn() {
  const b = $('.g-ball'); if (!b) return;
  if (RM) return;
  gsap.fromTo(b, { y: 90, scale: 0.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'elastic.out(1,.6)', delay: 0.05, onStart: () => Sound.plop(0.6) });
}

export function openGusto(id, from) {
  if (busy) return;
  const f = FM[id]; if (!f) return;
  cur = f; srcEl = from;
  const g = el();
  fill(f);
  g.hidden = false;
  ctx.dialogs.open(g, (instant) => close(instant));
  const tub = $('.g-tub', g);
  const fromImg = from && from.querySelector('.tub-img');
  if (RM || !fromImg) { $('#gTitle').focus(); return; }
  busy = true;
  const a = fromImg.getBoundingClientRect();
  const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
  const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
  const show = () => {
    const b = tub.getBoundingClientRect();
    const clone = fromImg.cloneNode(); clone.className = 'fly'; clone.removeAttribute('srcset'); clone.src = tub.src;
    Object.assign(clone.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(clone);
    tub.style.opacity = 0; fromImg.style.opacity = 0;
    const tl = gsap.timeline({ onComplete: () => { tub.style.opacity = 1; clone.remove(); busy = false; ballIn(); } });
    tl.fromTo('#gBg', { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${R}px at ${cx}px ${cy}px)`, duration: 0.7, ease: 'power3.inOut' }, 0)
      .to(clone, { left: b.left, top: b.top, width: b.width, height: b.height, duration: 0.75, ease: 'power3.inOut' }, 0)
      .to(clone, { rotate: -4, duration: 0.35, ease: 'sine.out', yoyo: true, repeat: 1 }, 0.05)
      .from('#gCard > *', { y: 30, opacity: 0, duration: 0.55, ease: 'power3.out', stagger: 0.05 }, 0.3)
      .from('.g-nav, .g-x', { opacity: 0, duration: 0.4 }, 0.45);
    $('#gTitle').focus({ preventScroll: true });
  };
  requestAnimationFrame(show);
}

function close(instant) {
  const g = el(); if (g.hidden) return;
  const fromImg = srcEl && srcEl.querySelector('.tub-img');
  const done = () => { g.hidden = true; if (fromImg) fromImg.style.opacity = ''; ctx.dialogs.close(g); busy = false; gsap.set('#gBg', { clearProps: 'clipPath' }); };
  if (RM || instant || !fromImg) { done(); return; }
  // la vaschetta torna al suo posto in vetrina
  ctx.reveal(srcEl);
  busy = true;
  requestAnimationFrame(() => {
    const a = fromImg.getBoundingClientRect(), tub = $('.g-tub', g), b = tub.getBoundingClientRect();
    const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
    const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    const clone = tub.cloneNode(); clone.className = 'fly';
    Object.assign(clone.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
    document.body.appendChild(clone); tub.style.opacity = 0;
    gsap.timeline({ onComplete: () => { clone.remove(); done(); } })
      .to(['#gCard', '.g-nav', '.g-x', '.g-ball'], { opacity: 0, duration: 0.2 }, 0)
      .to(clone, { left: a.left, top: a.top, width: a.width, height: a.height, duration: 0.6, ease: 'power3.inOut' }, 0.05)
      .to('#gBg', { clipPath: `circle(0px at ${cx}px ${cy}px)`, duration: 0.6, ease: 'power3.inOut' }, 0.05)
      .set(['#gCard', '.g-nav', '.g-x'], { clearProps: 'opacity' });
  });
}

function step(d) {
  if (busy || !cur) return;
  const i = (F.indexOf(cur) + d + F.length) % F.length, f = F[i];
  const next = document.querySelector(`.tub[data-id="${f.id}"]`);
  if (next && next.classList.contains('closed')) { cur = f; return step(d); }
  Sound.tick();
  const g = el();
  if (RM) { cur = f; srcEl = next; fill(f); $('#gTitle').focus(); return; }
  busy = true;
  gsap.timeline()
    .to(['.g-plate', '#gCard'], { x: -60 * d, opacity: 0, duration: 0.25, ease: 'power2.in' })
    .add(() => { cur = f; srcEl = next; fill(f); })
    .fromTo('.g-plate', { x: 80 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out' })
    .fromTo('#gCard', { x: 60 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out', onComplete: () => { busy = false; ballIn(); $('#gTitle').focus({ preventScroll: true }); } }, '<0.05');
}

export function initGusto(c) {
  ctx = c;
  $('#gPrev').addEventListener('click', () => step(-1));
  $('#gNext').addEventListener('click', () => step(1));
  el().addEventListener('click', e => { if (e.target.closest('[data-close-gusto]')) close(); });
  el().addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
}
