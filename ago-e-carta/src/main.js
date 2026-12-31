import { gsap } from 'gsap';
import { FLASH, byId, ARTISTS, LAVORI, STEPS_HOW, CURA, IGIENE, FAQ, INFO, WALL, esc, eur } from './data.js';
import { initInk } from './ink.js';
import { openSkin, initSkin } from './skin.js';
import { openBooking, initBooking } from './booking.js';
import { Sound } from './sound.js';

document.getElementById('statico')?.remove(); // il riassunto fisso serve solo se questo script non parte
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const img = (n, alt, sizes = '300px') => `<img src="assets/img/${n}-s.webp" srcset="assets/img/${n}-s.webp 800w, assets/img/${n}-l.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" draggable="false" decoding="async">`;
const flashSvg = f => `<svg viewBox="0 0 120 120" aria-hidden="true">${f.svg}</svg>`;

/* ------------------------------------------------------------------ */
/* 1. Gli oggetti appesi al muro                                       */
/* ------------------------------------------------------------------ */
const ITEMS = []; // {el, x, y, w, h, kind, id, label}
const world = $('#world'), viewport = $('#viewport');
world.style.backgroundImage = 'url(assets/img/muro-verde.webp)';
world.style.width = WALL.w + 'px'; world.style.height = WALL.h + 'px';

function put(html, x, y, w, rot = 0, mini = null) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const el = t.content.firstElementChild;
  Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
  el.style.setProperty('--r', rot + 'deg');
  world.appendChild(el);
  const it = { el, x, y, w, kind: el.dataset.k || 'deco', id: el.dataset.id, mini };
  ITEMS.push(it);
  return it;
}

/* ritaglio vero con la sua ombra: due immagini della stessa misura, l'ombra sotto */
const cut = (n, w, h, sizes, ws, wl) => `<img class="cut-sh" src="assets/img/${n}-ombra.webp" width="${w}" height="${h}" alt="" draggable="false" decoding="async"><img class="cut-im" src="assets/img/${n}-s.webp" srcset="assets/img/${n}-s.webp ${ws}w, assets/img/${n}-l.webp ${wl}w" sizes="${sizes}" width="${w}" height="${h}" alt="" draggable="false" decoding="async">`;
const BOB = { w: 616, h: 1000 }, BRA = { w: 1600, h: 605 }, BOC = { w: 1200, h: 635 };
const MESE = new Intl.DateTimeFormat('it-IT', { month: 'long', timeZone: 'Europe/Rome' }).format(new Date());
const DA = Math.min(...FLASH.map(f => f.price));
const [GIORNI, ORE] = INFO.orari[0];

/* insegna dipinta sul muro: il punto di partenza */
put(`<div class="sign" id="centro" data-k="sign">
  <h1 class="sign-t"><span>Ago</span><span><i>&amp;</i> Carta</span></h1>
  <p class="sign-l">Tatuaggi su appuntamento ad Alessandria.</p>
  <ul class="sign-f"><li>Flash da ${DA} €</li><li>${GIORNI.toLowerCase()}, ${ORE.replace(/:00/g, '')}</li><li class="via">${INFO.via}</li></ul>
</div>`, 1450, 590, 640, 0, '#F1E7D3');

/* macchinetta a bobine appesa a un chiodo, sopra il nome */
put(`<div class="cut hang bobine" data-k="deco" aria-hidden="true">
  <span class="nail"></span>
  <span class="sw"><span class="filo"></span>${cut('bobine', BOB.w, BOB.h, '172px', 320, 616)}</span>
</div>`, 1872, 596, 172, 0);

/* la mano del tatuatore: esce da sotto il foglio dei flash e punta il cartello */
put(`<div class="cut mano" data-k="deco" aria-hidden="true">${cut('mano', 1600, 618, '760px', 900, 1600)}</div>`, 1230, 1128, 760, 5);

/* cartello prenota: l'unico tasto rosso della prima schermata */
put(`<button class="it board" type="button" data-k="book" data-id="cartello" aria-label="Prenota una consulenza">
  <span class="nail" aria-hidden="true"></span>
  <span class="sw"><svg class="string" viewBox="0 0 336 70" aria-hidden="true"><path d="M168 4 L24 68 M168 4 L312 68" stroke="#0b0a09" stroke-width="2.5" fill="none"/></svg>
  <span class="board-in"><b>Prenota</b><span>una consulenza</span><small>Caparra 50 €, scalata dal prezzo. Ritocco gratis entro tre mesi.</small></span></span>
</button>`, 1744, 1432, 336, -3, '#C1272D');

/* invito a trascinare, scritto col pennarello sul muro */
put(`<p class="hand drag-h" data-k="deco" aria-hidden="true"><svg viewBox="0 0 120 30"><path d="M40 15 H4 m10 -9 l-10 9 l10 9 M80 15 h36 m-10 -9 l10 9 l-10 9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>${innerWidth >= 760 ? 'Trascina il muro: a sinistra i flash, a destra lavori e artisti.' : 'Trascina il muro con un dito'}</p>`, 1452, innerWidth >= 760 ? 1548 : 1420, 290, -2);

/* provalo sulla pelle: un braccio vero ritagliato, con il flash appoggiato sopra */
put(`<button class="it prova" type="button" data-k="skin" data-id="prova" aria-label="Provalo sulla pelle: scegli un flash e guardalo sul braccio o sulla schiena">
  <span class="cut">${cut('braccio', BRA.w, BRA.h, '640px', 800, 1600)}</span>
  <svg class="try-fl" viewBox="0 0 120 120" aria-hidden="true">${byId.rondine.svg}</svg>
  <span class="tag"><b>Provalo sulla pelle</b><em>braccio o schiena, misura e prezzo dal vivo</em></span>
</button>`, 800, 1740, 640, -4, '#F1E7D3');

/* adesivo Apex */
put(`<a class="it apex-st" href="https://infoapex.eu" target="_blank" rel="noopener" data-k="apex" data-id="apex" aria-label="Demo · Apex Media, apri infoapex.eu">
  <span>Demo</span><b>Apex Media</b><small>vuoi un sito così?</small></a>`, 1560, 1990, 150, -9, '#E0A526');

/* foto dello studio */
put(`<button class="it photo wide" type="button" data-k="studio" data-id="studio" aria-label="Lo studio, primo piano">
  <span class="tape t2" aria-hidden="true"></span>${img('studio-verde', 'Lo studio: muro verde con i flash appesi, lettino nero, credenza e finestra sul vicolo', '520px')}
  <span class="ph-cap">Lo studio, primo piano</span></button>`, 2150, 1470, 500, -1.5);

/* foglio dei flash */
const tabs = ['tutti', 'old school', 'fine line', 'blackwork'];
put(`<div class="sheet" data-k="sheet" data-id="foglio">
  <span class="pin p-l" aria-hidden="true"></span><span class="pin p-r" aria-hidden="true"></span>
  <div class="sheet-h"><h2>Il foglio di ${MESE}</h2><p>Sedici disegni pronti, ognuno fatto una volta sola per chi arriva prima. Il prezzo a matita vale per la misura indicata.</p>
  <div class="sheet-f" role="group" aria-label="Filtra per stile">${tabs.map((t, i) => `<button type="button" class="chip" data-f="${t}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></div>
  <ul class="sheet-g">${FLASH.map(f => `<li><button class="fl" type="button" data-k="flash" data-id="${f.id}" data-s="${f.style}" aria-label="${esc(f.name)}, ${f.style}, ${f.cm} centimetri, ${f.price} euro">${flashSvg(f)}<span class="fl-p">${f.price}</span><span class="fl-n">${esc(f.name)}</span></button></li>`).join('')}</ul>
  <p class="sheet-n">Disegni originali dello studio. Prezzi indicativi, il preventivo finale arriva dopo la consulenza.</p>
</div>`, 560, 640, 780, -1, '#F1E7D3');

/* mensola con le boccette di colore, a cavallo del bordo del foglio */
put(`<div class="cut mensola" data-k="deco" aria-hidden="true">${cut('boccette', BOC.w, BOC.h, '440px', 700, 1200)}<span class="asse"></span></div>`, 760, 408, 440, 0.6);

/* orari e indirizzo */
put(`<button class="it card-biz" type="button" data-k="info" data-id="orari" aria-label="Orari, indirizzo e telefono">
  <span class="tape t3" aria-hidden="true"></span>
  <span class="biz-t">Ago &amp; Carta</span>
  <span class="biz-r">${INFO.orari.map(([d, h]) => `<span><em>${d}</em><b>${h}</b></span>`).join('')}<span><em>Telefono</em><b>${INFO.tel}</b></span></span>
  <span class="biz-a">${INFO.via}, Alessandria</span>
</button>`, 1420, 140, 380, 2.5, '#D8C19A');

put(`<button class="it card-map" type="button" data-k="info" data-id="mappa" aria-label="Come arrivare: ${INFO.via}, Alessandria">
  <span class="pin p-c" aria-hidden="true"></span>
  <svg viewBox="0 0 400 300" aria-hidden="true">
    <g stroke="#141210" stroke-linecap="round" fill="none" opacity=".5">
      <path d="M0 66 L400 50" stroke-width="10"/><path d="M0 196 L400 222" stroke-width="10"/>
      <path d="M90 0 L118 300" stroke-width="8"/><path d="M290 0 L262 300" stroke-width="8"/>
      <path d="M118 132 L262 142" stroke-width="5"/><path d="M190 56 L196 216" stroke-width="5"/>
      <path d="M0 276 L400 284" stroke-width="4" stroke-dasharray="4 10"/>
    </g>
    <rect x="130" y="76" width="54" height="50" fill="#141210" opacity=".1"/>
    <text x="134" y="106" font-size="13" fill="#141210" font-family="Grenze, serif">P.za Libertà</text>
    <path d="M230 172 C230 152 254 152 254 172 C254 186 242 196 242 202 C242 196 230 186 230 172 Z" fill="#C1272D"/><circle cx="242" cy="172" r="5" fill="#F1E7D3"/>
    <text x="258" y="180" font-size="20" fill="#141210" font-family="'Grenze Gotisch', serif">Ago &amp; Carta</text>
  </svg>
  <span class="map-cap">${INFO.via}</span>
</button>`, 1850, 90, 400, -2, '#F1E7D3');

/* lavori guariti */
const LPOS = [[2180, 620, 300, -3], [2530, 530, 270, 2], [2860, 640, 300, -1.5], [2510, 990, 290, 3]];
LAVORI.forEach((l, i) => {
  const [x, y, w, r] = LPOS[i];
  put(`<button class="it photo" type="button" data-k="lavoro" data-id="${l.id}" aria-label="${esc(l.t)}">
    <span class="tape t${1 + i % 3}" aria-hidden="true"></span>${img(l.img, l.t)}<span class="ph-cap">${esc(l.t)}</span></button>`, x, y, w, r);
});
put(`<p class="hand" data-k="deco" aria-hidden="true">lavori guariti, fotografati in studio ↓</p>`, 2190, 520, 300, -2);

/* artisti */
const APOS = [[2900, 1120, 280, -2.5], [3230, 1200, 270, 3], [3170, 1660, 280, -1]];
ARTISTS.forEach((a, i) => {
  const [x, y, w, r] = APOS[i];
  put(`<button class="it photo artist" type="button" data-k="artist" data-id="${a.id}" aria-label="${a.n}: ${esc(a.who)}">
    <span class="clip" aria-hidden="true"></span>${img(a.img, `${a.n} al lavoro, di spalle`)}
    <span class="ph-cap"><b>${a.n}</b> ${esc(a.who.split('.')[0].split(', ')[1] || '')}</span></button>`, x, y, w, r);
});
put(`<p class="hand" data-k="deco" aria-hidden="true">tre mani, tre segni →</p>`, 2664, 1440, 230, 3);

/* cura */
put(`<button class="it typed" type="button" data-k="cura" data-id="cura" aria-label="Le prime due settimane: come curare il tatuaggio">
  <span class="pin p-c" aria-hidden="true"></span>
  <span class="ty-h">Le prime due settimane</span>
  <span class="ty-l">${CURA.map(([b]) => `<span>${esc(b)}</span>`).join('')}</span>
  <span class="ty-more">leggi tutto</span>
</button>`, 300, 1800, 430, 1.5, '#F1E7D3');

/* come funziona: striscia di carta transfer */
put(`<button class="it strip" type="button" data-k="come" data-id="come" aria-label="Dalla carta alla pelle: i quattro passaggi">
  <span class="tape t1" aria-hidden="true"></span><span class="tape t2 tr" aria-hidden="true"></span>
  <span class="st-h">Dalla carta alla pelle</span>
  <span class="st-r">${STEPS_HOW.map(([t], i) => `<span><i>${i + 1}</i>${t}</span>`).join('<b aria-hidden="true">→</b>')}</span>
</button>`, 880, 2130, 640, -1, '#C9BEE0');

/* igiene */
put(`<button class="it typed lab" type="button" data-k="igiene" data-id="igiene" aria-label="Igiene: pulito come uno studio medico">
  <span class="tape t3" aria-hidden="true"></span>
  <span class="ty-h">Pulito come uno studio medico</span>
  <span class="ty-l">${IGIENE.slice(0, 2).map(t => `<span>${esc(t)}</span>`).join('')}</span>
  <span class="ty-more">leggi tutto</span>
</button>`, 1840, 1960, 380, -2, '#FBF7EF');

/* domande: post-it */
const FPOS = [[2400, 2000, -4], [2640, 2050, 3], [2880, 1990, -2], [2500, 2250, 2], [2770, 2270, -3]];
FAQ.forEach(([q], i) => {
  const [x, y, r] = FPOS[i];
  put(`<button class="it postit n${i % 3}" type="button" data-k="faq" data-id="faq${i}" aria-label="Domanda: ${esc(q)}"><span>${esc(q)}</span></button>`, x, y, 210, r, ['#E0A526', '#F1E7D3', '#C9BEE0'][i % 3]);
});
put(`<p class="hand" data-k="deco" aria-hidden="true">domande che ci fanno tutti</p>`, 2440, 1920, 400, -1);

/* scarti di carta transfer: lo stencil viola che si appoggia sulla pelle */
[['carpa', 350, 1480, 180, 7], ['teschio', 1180, 250, 170, -6], ['serpente', 2190, 1200, 170, 5], ['nave', 2900, 1650, 200, -4]].forEach(([id, x, y, w, r]) => {
  const f = byId[id];
  put(`<button class="it stencil" type="button" data-k="flash" data-id="${id}" aria-label="Stencil di ${esc(f.name)}, ${f.price} euro">${flashSvg(f)}<span>stencil · ${esc(f.name.toLowerCase())}</span></button>`, x, y, w, r, '#d9d2e6');
});

/* etichetta demo */
put(`<p class="demo-lbl" data-k="deco">Demo realizzata da Apex Media. Attività non reale: nomi, indirizzo, prezzi e prenotazioni sono dimostrativi.</p>`, 1300, 2380, 560, 0);

/* aggiorna altezze reali */
function measure() { ITEMS.forEach(it => { it.h = it.el.offsetHeight; it.w = it.el.offsetWidth; }); }

/* ------------------------------------------------------------------ */
/* 2. La telecamera: trascina con inerzia, rotellina, pinch, tastiera  */
/* ------------------------------------------------------------------ */
const vel = { x: 0, y: 0 };
let VW = innerWidth, VH = innerHeight;
const minS = () => Math.max(0.28, Math.min(VW / WALL.w, VH / WALL.h) * 1.05);
const MAXS = 1.8;
/* Prima schermata. Sul telefono è una composizione precisa (WALL.phone): nome, cosa si fa e dove,
   la mano che entra dal bordo e un solo cartello Prenota. Sul computer si parte più larghi. */
const PHONE = () => VW < 760;
const startScale = () => PHONE() ? Math.max(0.4, Math.min(VW / WALL.phone.w, VH / WALL.phone.h)) : Math.min(0.75, Math.max(0.45, VW / 2250));
function home() {
  const s = startScale();
  if (!PHONE()) return { x: WALL.start.x, y: WALL.start.y, s };
  return { x: WALL.phone.x + VW / 2 / s, y: WALL.phone.y + VH / 2 / s, s };
}
const cam = home();

function clampCam(soft = false) {
  const hw = VW / 2 / cam.s, hh = VH / 2 / cam.s, pad = 160;
  const lo = { x: Math.min(hw - pad, WALL.w / 2), y: Math.min(hh - pad, WALL.h / 2) };
  const hi = { x: Math.max(WALL.w - hw + pad, WALL.w / 2), y: Math.max(WALL.h - hh + pad, WALL.h / 2) };
  for (const k of ['x', 'y']) {
    if (cam[k] < lo[k]) { cam[k] = soft ? cam[k] + (lo[k] - cam[k]) * 0.18 : lo[k]; if (!soft) vel[k] = 0; }
    if (cam[k] > hi[k]) { cam[k] = soft ? cam[k] + (hi[k] - cam[k]) * 0.18 : hi[k]; if (!soft) vel[k] = 0; }
  }
}
function apply() {
  world.style.transform = `translate3d(${(VW / 2 - cam.x * cam.s).toFixed(2)}px, ${(VH / 2 - cam.y * cam.s).toFixed(2)}px, 0) scale(${cam.s.toFixed(4)})`;
  updateMini(); onePrenota();
}
/* Niente doppioni nella stessa schermata: finché il cartello appeso è in vista il timbro fisso sta via,
   e finché si legge l'insegna dipinta il marchio in alto a sinistra non serve. */
const SEEN = [['cartello', 'board-seen', 0.6], ['centro', 'sign-seen', 0.45]].map(([id, cls, min]) => ({ id, cls, min, it: null, on: null }));
function onePrenota() {
  const hw = VW / 2 / cam.s, hh = VH / 2 / cam.s;
  for (const o of SEEN) {
    o.it ||= ITEMS.find(i => (i.id || i.el.id) === o.id); const it = o.it; if (!it || !it.h) continue;
    const ox = Math.min(it.x + it.w, cam.x + hw) - Math.max(it.x, cam.x - hw), oy = Math.min(it.y + it.h, cam.y + hh) - Math.max(it.y, cam.y - hh);
    const on = ox > it.w * o.min && oy > it.h * o.min;
    if (on !== o.on) { o.on = on; document.body.classList.toggle(o.cls, on); }
  }
}

let dragging = false, moved = 0, flying = null;
const pointers = new Map();
let last = { x: 0, y: 0, t: 0 }, pinch0 = null;

function stopFly() { if (flying) { flying.kill(); flying = null; } }
viewport.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  stopFly();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) { dragging = true; moved = 0; vel.x = vel.y = 0; last = { x: e.clientX, y: e.clientY, t: performance.now() }; }
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s }; }
  document.body.classList.add('grab');
});
addEventListener('pointermove', e => {
  moveCursor(e);
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2 && pinch0) {
    const [a, b] = [...pointers.values()];
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    zoomAt(mid.x, mid.y, pinch0.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch0.d);
    moved = 99; return;
  }
  if (!dragging) return;
  const now = performance.now(), dx = e.clientX - last.x, dy = e.clientY - last.y, dt = Math.max(1, now - last.t);
  moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 6) document.body.classList.add('dragging');
  cam.x -= dx / cam.s; cam.y -= dy / cam.s;
  vel.x = 0.8 * (-dx / cam.s / dt * 16) + 0.2 * vel.x; vel.y = 0.8 * (-dy / cam.s / dt * 16) + 0.2 * vel.y;
  last = { x: e.clientX, y: e.clientY, t: now };
  Sound.drag(Math.hypot(dx, dy) / dt);
  clampCam(true); apply();
});
function release(e) {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch0 = null;
  if (pointers.size === 0) {
    dragging = false;
    document.body.classList.remove('grab');
    setTimeout(() => document.body.classList.remove('dragging'), 0);
    if (RM || performance.now() - last.t > 80) { vel.x = vel.y = 0; }
    Sound.drag(0);
  }
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);
/* un trascinamento non deve diventare un click */
viewport.addEventListener('click', e => { if (moved > 6 && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);

function zoomAt(px, py, s) {
  s = Math.max(minS(), Math.min(MAXS, s));
  const wx = cam.x + (px - VW / 2) / cam.s, wy = cam.y + (py - VH / 2) / cam.s;
  cam.s = s;
  cam.x = wx - (px - VW / 2) / s; cam.y = wy - (py - VH / 2) / s;
  clampCam(); apply();
}
viewport.addEventListener('wheel', e => {
  e.preventDefault(); stopFly();
  if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, cam.s * Math.exp(-e.deltaY * 0.01));
  else {
    const k = e.deltaMode === 1 ? 32 : 1;
    vel.x += (e.shiftKey ? e.deltaY : e.deltaX) * k / cam.s * 0.16;
    vel.y += (e.shiftKey ? 0 : e.deltaY) * k / cam.s * 0.16;
    if (RM) { cam.x += vel.x * 4; cam.y += vel.y * 4; vel.x = vel.y = 0; clampCam(); apply(); }
  }
}, { passive: false });

const keys = new Set();
addEventListener('keydown', e => {
  if (anyOverlay() || e.target.matches('input,textarea,select')) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { keys.add(e.key); e.preventDefault(); stopFly(); }
  if (e.key === '+' || e.key === '=') zoomAt(VW / 2, VH / 2, cam.s * 1.2);
  if (e.key === '-') zoomAt(VW / 2, VH / 2, cam.s / 1.2);
});
addEventListener('keyup', e => keys.delete(e.key));

let lt = performance.now();
gsap.ticker.add(() => {
  const now = performance.now(), dt = Math.min(50, now - lt) / 16.67; lt = now;
  if (keys.size) {
    const sp = 14 / cam.s * dt;
    if (keys.has('ArrowLeft')) cam.x -= sp; if (keys.has('ArrowRight')) cam.x += sp;
    if (keys.has('ArrowUp')) cam.y -= sp; if (keys.has('ArrowDown')) cam.y += sp;
    clampCam(); apply(); return;
  }
  if (!dragging && !flying && (Math.abs(vel.x) > 0.02 || Math.abs(vel.y) > 0.02)) {
    cam.x += vel.x * dt; cam.y += vel.y * dt;
    const f = Math.pow(0.93, dt); vel.x *= f; vel.y *= f;
    clampCam(true); apply();
  } else if (!dragging && !flying) { const bx = cam.x, by = cam.y; clampCam(true); if (Math.abs(bx - cam.x) + Math.abs(by - cam.y) > 0.05) apply(); }
});

function flyTo(x, y, s = cam.s, d = 1.1) {
  stopFly(); vel.x = vel.y = 0;
  const tgt = { x, y, s: Math.max(minS(), Math.min(MAXS, s)) };
  if (RM) { Object.assign(cam, tgt); clampCam(); apply(); return; }
  flying = gsap.to(cam, { ...tgt, duration: d, ease: 'power3.inOut', onUpdate: () => { clampCam(); apply(); }, onComplete: () => { flying = null; } });
}
const flyToItem = (it, s) => flyTo(it.x + it.w / 2, it.y + it.h / 2, s ?? Math.max(cam.s, Math.min(1, startScale() * 1.15)));

/* tastiera: l'elemento che riceve il focus viene portato al centro */
world.addEventListener('focusin', e => {
  const el = e.target.closest('.it, .fl, .chip'); if (!el || !el.matches(':focus-visible')) return;
  const r = el.getBoundingClientRect();
  if (r.left < 60 || r.right > VW - 60 || r.top < 70 || r.bottom > VH - 150) {
    const it = ITEMS.find(i => i.el.contains(el));
    const cx = it.x + (r.left + r.width / 2 - it.el.getBoundingClientRect().left) / cam.s;
    const cy = it.y + (r.top + r.height / 2 - it.el.getBoundingClientRect().top) / cam.s;
    flyTo(cx, cy, cam.s, 0.6);
  }
});
viewport.addEventListener('scroll', () => { viewport.scrollTop = 0; viewport.scrollLeft = 0; });

/* ------------------------------------------------------------------ */
/* 3. Mini-mappa                                                       */
/* ------------------------------------------------------------------ */
const mini = $('#miniCv'), mctx = mini.getContext('2d'), miniView = $('#miniView');
const MW = 180, MH = 125, mk = Math.min(MW / WALL.w, MH / WALL.h);
function drawMini() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  mini.width = MW * dpr; mini.height = MH * dpr; mctx.scale(dpr, dpr);
  mctx.fillStyle = '#1E3A32'; mctx.fillRect(0, 0, MW, MH);
  ITEMS.forEach(it => {
    if (it.kind === 'deco') return;
    mctx.fillStyle = it.mini || '#F1E7D3';
    if (['lavoro', 'artist', 'studio'].includes(it.kind)) mctx.fillStyle = '#9B8A6C';
    mctx.fillRect(it.x * mk, it.y * mk, Math.max(2, it.w * mk), Math.max(2, it.h * mk));
  });
}
let mkk = 1;
function updateMini() {
  const m = mk * mkk, w = VW / cam.s * m, h = VH / cam.s * m;
  miniView.style.transform = `translate(${(cam.x * m - w / 2).toFixed(1)}px, ${(cam.y * m - h / 2).toFixed(1)}px)`;
  miniView.style.width = w.toFixed(1) + 'px'; miniView.style.height = h.toFixed(1) + 'px';
}
let miniDrag = false;
const miniGo = (e, fly) => { const r = mini.getBoundingClientRect(), k = MW / r.width; const x = (e.clientX - r.left) * k / mk, y = (e.clientY - r.top) * k / mk; if (fly) flyTo(x, y, cam.s, 0.7); else { stopFly(); cam.x = x; cam.y = y; clampCam(); apply(); } };
mini.addEventListener('pointerdown', e => { miniDrag = true; mini.setPointerCapture(e.pointerId); miniGo(e, true); });
mini.addEventListener('pointermove', e => { if (miniDrag) miniGo(e, false); });
mini.addEventListener('pointerup', () => { miniDrag = false; });

/* ------------------------------------------------------------------ */
/* 4. Cursore "ago" (solo desktop)                                     */
/* ------------------------------------------------------------------ */
const cur = $('#cursor'), curLbl = $('#cursorLbl');
const cpos = { x: -100, y: -100 };
const qx = gsap.quickTo(cur, 'x', { duration: 0.18, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: 0.18, ease: 'power3' });
function moveCursor(e) {
  if (!FINE || e.pointerType !== 'mouse') return;
  cpos.x = e.clientX; cpos.y = e.clientY; qx(e.clientX); qy(e.clientY);
  const t = e.target.closest?.('[data-k], button, a, input, select, textarea, .minimap');
  let lbl = '';
  if (document.body.classList.contains('dragging')) lbl = '';
  else if (t?.dataset?.k === 'book') lbl = 'prenota';
  else if (t?.dataset?.k === 'skin') lbl = 'prova';
  else if (t?.dataset?.k === 'apex') lbl = 'apri';
  else if (t && t.dataset?.k && !['sign', 'deco', 'sheet'].includes(t.dataset.k)) lbl = 'guarda';
  cur.classList.toggle('on-item', !!lbl || !!(t && t.matches('button, a, input, select, textarea')));
  cur.classList.toggle('on-wall', !t || ['sign', 'deco', 'sheet'].includes(t?.dataset?.k));
  if (curLbl.textContent !== lbl) curLbl.textContent = lbl;
}
if (FINE) document.documentElement.classList.add('has-cursor');

/* ------------------------------------------------------------------ */
/* 5. Primo piano                                                      */
/* ------------------------------------------------------------------ */
const cu = $('#closeUp'), cuStage = $('#cuStage'), cuCard = $('#cuCard');
let cuSrc = null, cuReturn = null;
const anyOverlay = () => !cu.hidden || !$('#indice').hidden || !$('#skin').hidden || $('#bk').open;

function cardFor(k, id) {
  if (k === 'flash') {
    const f = byId[id], a = ARTISTS.find(x => x.style === f.style);
    return { big: `<div class="cu-flash">${flashSvg(f)}</div>`, html: `
      <h2 id="cuTitle">${esc(f.name)}</h2><p class="cu-meta">Flash ${f.style}, pezzo unico</p>
      <p class="cu-price">${eur(f.price)} <small>a ${f.cm} cm</small></p>
      <p>Disegnato una volta sola: chi lo prenota per primo lo porta via, poi il foglio si aggiorna. Lo tatua di solito ${a.n} (${a.who.split('.')[0].split(', ')[1]}).</p>
      <div class="cu-act"><button class="btn btn-red" type="button" data-book-flash="${f.id}">Prenota questo flash</button><button class="btn btn-ghost" type="button" data-skin="${f.id}">Provalo sulla pelle</button></div>` };
  }
  if (k === 'lavoro') {
    const l = LAVORI.find(x => x.id === id), a = ARTISTS.find(x => x.id === l.a);
    return { big: `<div class="cu-ph">${img(l.img, l.t, '90vw')}</div>`, html: `
      <h2 id="cuTitle">${esc(l.t)}</h2><p>${esc(l.d)}</p>
      <div class="cu-act">${a ? `<button class="btn btn-red" type="button" data-book-artist="${a.id}">Prenota con ${a.n}</button>` : `<button class="btn btn-red" type="button" data-book="primo piano">Prenota una consulenza</button>`}${l.fl ? `<button class="btn btn-ghost" type="button" data-skin="${l.fl}">Prova questo flash</button>` : ''}</div>` };
  }
  if (k === 'artist') {
    const a = ARTISTS.find(x => x.id === id);
    return { big: `<div class="cu-ph">${img(a.img, `${a.n} al lavoro`, '90vw')}</div>`, html: `
      <h2 id="cuTitle">${a.n}</h2><p class="cu-meta">${a.style}</p><p class="cu-who">${esc(a.who)}</p>
      <blockquote>${esc(a.q)}</blockquote>
      <div class="cu-act"><button class="btn btn-red" type="button" data-book-artist="${a.id}">Prenota con ${a.n}</button></div>
      <div class="cu-mini">${FLASH.filter(f => f.style === a.style).map(f => `<button type="button" class="mini-fl" data-goflash="${f.id}" aria-label="${esc(f.name)}, ${f.price} euro">${flashSvg(f)}</button>`).join('')}</div>` };
  }
  if (k === 'studio') return { big: `<div class="cu-ph">${img('studio-verde', 'Lo studio: muro verde con i flash, lettino nero e finestra sul vicolo', '90vw')}</div>`, html: `
      <h2 id="cuTitle">Lo studio: primo piano, finestra sul vicolo</h2>
      <p>${esc(INFO.via)}, ${esc(INFO.citta)}</p><p>Una stanza con il muro dei flash, postazioni separate e un tavolo per disegnare insieme durante la consulenza.</p>
      <div class="cu-act"><button class="btn btn-red" type="button" data-book="studio">Prenota una consulenza</button></div>` };
  if (k === 'info') return { html: `
      <h2 id="cuTitle">${esc(INFO.via)}</h2><p>${esc(INFO.citta)}</p>
      <dl class="cu-dl">${INFO.orari.map(([d, h]) => `<div><dt>${d}</dt><dd>${h}</dd></div>`).join('')}<div><dt>Telefono</dt><dd>${INFO.tel}</dd></div></dl>
      <p class="note">${esc(INFO.nota)}</p>
      <div class="cu-act"><button class="btn btn-red" type="button" data-book="info">Prenota una consulenza</button></div>` };
  if (k === 'cura') return { html: `<h2 id="cuTitle">Le prime due settimane</h2>
      <ol class="cu-ol">${CURA.map(([b, t]) => `<li><b>${esc(b)}</b> ${esc(t)}</li>`).join('')}</ol>` };
  if (k === 'come') return { html: `<h2 id="cuTitle">Dalla carta alla pelle</h2>
      <ol class="cu-ol">${STEPS_HOW.map(([b, t]) => `<li><b>${b}.</b> ${esc(t)}</li>`).join('')}</ol>
      <div class="cu-act"><button class="btn btn-red" type="button" data-book="come">Inizia dalla consulenza</button></div>` };
  if (k === 'igiene') return { html: `<h2 id="cuTitle">Pulito come uno studio medico</h2>
      <ul class="cu-ul">${IGIENE.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` };
  if (k === 'faq') {
    const i = +id.replace('faq', '');
    return { html: `<h2 id="cuTitle">${esc(FAQ[i][0])}</h2><p class="cu-ans">${esc(FAQ[i][1])}</p>
      <div class="cu-faq">${FAQ.map(([q], j) => j === i ? '' : `<button type="button" class="lnk" data-faq="${j}">${esc(q)}</button>`).join('')}</div>` };
  }
}

function openCloseUp(src, k, id) {
  const c = cardFor(k, id); if (!c) return;
  cuSrc = src; cuReturn = document.activeElement;
  cu.hidden = false; cu.dataset.k = k;
  cuCard.innerHTML = c.html + `<p class="cu-demo">Demo realizzata da Apex Media · attività non reale</p>`;
  const big = document.createElement('div'); big.className = 'cu-big';
  // primo piano: il clone parte dalla posizione sul muro (Flip a mano)
  big.innerHTML = c.big || src.outerHTML.replace(/ id="[^"]*"/g, '');
  cuStage.replaceChildren(big);
  const inner = big.firstElementChild;
  if (!c.big) { inner.removeAttribute('style'); inner.classList.add('cu-clone'); inner.setAttribute('tabindex', '-1'); inner.setAttribute('aria-hidden', 'true'); }
  const from = src.getBoundingClientRect();
  const to = big.getBoundingClientRect();
  document.body.classList.add('cu-open');
  if (!RM) {
    const sx = from.width / to.width, sy = from.height / to.height, s = Math.min(sx, sy);
    gsap.fromTo(big, { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: s, rotate: parseFloat(getComputedStyle(src).getPropertyValue('--r')) || 0 },
      { x: 0, y: 0, scale: 1, rotate: 0, duration: 0.75, ease: 'expo.out' });
    gsap.fromTo('.cu-veil', { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(cuCard, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.out', delay: 0.12 });
    gsap.fromTo(cuCard.children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, delay: 0.25, ease: 'power3.out' });
  }
  src.style.visibility = 'hidden';
  Sound.tick();
  $('#cuTitle')?.focus?.();
  cuCard.querySelector('h2')?.setAttribute('tabindex', '-1'); cuCard.querySelector('h2')?.focus();
}
function closeCloseUp(after) {
  if (cu.hidden) return;
  const big = cuStage.firstElementChild, src = cuSrc;
  const done = () => { cu.hidden = true; document.body.classList.remove('cu-open'); if (src) src.style.visibility = ''; cuStage.replaceChildren(); if (after) after(); else cuReturn?.focus?.({ preventScroll: true }); };
  if (RM || !big || !src) return done();
  const from = src.getBoundingClientRect(), to = big.getBoundingClientRect();
  gsap.to(cuCard, { clipPath: 'inset(100% 0 0 0)', duration: 0.35, ease: 'power2.in' });
  gsap.to('.cu-veil', { opacity: 0, duration: 0.45, delay: 0.1 });
  gsap.to(big, { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: Math.min(from.width / to.width, from.height / to.height), rotate: parseFloat(getComputedStyle(src).getPropertyValue('--r')) || 0, duration: 0.55, ease: 'expo.inOut', onComplete: done });
}
cu.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) closeCloseUp();
  const fq = e.target.closest('[data-faq]');
  if (fq) { const it = ITEMS.find(i => i.id === 'faq' + fq.dataset.faq); closeCloseUp(() => { flyToItem(it); setTimeout(() => openCloseUp(it.el, 'faq', it.id), RM ? 0 : 500); }); }
  const gf = e.target.closest('[data-goflash]');
  if (gf) { const el = world.querySelector(`.fl[data-id="${gf.dataset.goflash}"]`); closeCloseUp(() => { goToFlash(el); }); }
});

function goToFlash(el) {
  const it = ITEMS.find(i => i.id === 'foglio');
  const r = el.getBoundingClientRect(), ir = it.el.getBoundingClientRect();
  flyTo(it.x + (r.left + r.width / 2 - ir.left) / cam.s, it.y + (r.top + r.height / 2 - ir.top) / cam.s, Math.max(cam.s, 1));
  setTimeout(() => openCloseUp(el, 'flash', el.dataset.id), RM ? 0 : 1150);
}

/* click sugli oggetti del muro */
world.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (chip) {
    $$('.sheet .chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
    const f = chip.dataset.f;
    $$('.sheet .fl').forEach(b => { const on = f === 'tutti' || b.dataset.s === f; b.classList.toggle('dim', !on); b.tabIndex = on ? 0 : -1; });
    return;
  }
  const el = e.target.closest('[data-k]'); if (!el) return;
  const k = el.dataset.k;
  if (k === 'book') return openBooking({ src: 'cartello' });
  if (k === 'skin') return openSkin();
  if (['flash', 'lavoro', 'artist', 'studio', 'info', 'cura', 'come', 'igiene', 'faq'].includes(k)) openCloseUp(el, k, el.dataset.id);
});

/* azioni condivise (bottoni dentro primo piano, indice, comandi fissi) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book], [data-book-flash], [data-book-artist], [data-skin]'); if (!b || b.closest('.world')) return;
  const go = () => {
    if (b.dataset.skin) return openSkin(b.dataset.skin);
    if (b.dataset.bookFlash) return openBooking({ kind: 'flash', flash: b.dataset.bookFlash });
    if (b.dataset.bookArtist) return openBooking({ artist: b.dataset.bookArtist });
    openBooking({});
  };
  if (!cu.hidden) closeCloseUp(go); else if (!$('#indice').hidden) { closeIndex(false); go(); } else go();
});

/* ------------------------------------------------------------------ */
/* 6. Indice: il modo semplice per arrivare a tutto                    */
/* ------------------------------------------------------------------ */
const ix = $('#indice');
const IX = [
  ['Il foglio dei flash', 'foglio', '16 disegni pronti, da 80 €'],
  ['Provalo sulla pelle', 'prova', 'braccio o schiena, prezzo dal vivo'],
  ['Lavori guariti', 'l-rondine', '4 foto scattate in studio'],
  ['Gli artisti', 'ruggine', 'Ruggine, Filo, Pece'],
  ['Orari e indirizzo', 'orari', `${INFO.via}, mar–sab 11–20`],
  ['Come funziona', 'come', 'consulenza, disegno, seduta, guarigione'],
  ['Cura del tatuaggio', 'cura', 'le prime due settimane'],
  ['Igiene', 'igiene', 'tutto monouso, autoclave'],
  ['Domande frequenti', 'faq0', '5 risposte']
];
$('#ixList').innerHTML = IX.map(([t, id, s]) => `<li><button type="button" data-ix="${id}"><b>${t}</b><span>${s}</span></button></li>`).join('');
$('#ixInfo').innerHTML = `<p><b>${esc(INFO.via)}</b>, Alessandria</p>${INFO.orari.map(([d, h]) => `<p>${d}: ${h}</p>`).join('')}<p>Telefono ${INFO.tel}</p><p class="note">${esc(INFO.nota)}</p>`;
let ixReturn = null;
function openIndex() {
  if (!cu.hidden) closeCloseUp(() => {});
  ixReturn = document.activeElement; ix.hidden = false; $('#indexBtn').setAttribute('aria-expanded', 'true');
  if (!RM) gsap.fromTo('.ix-in', { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.8, ease: 'expo.inOut' });
  $('#ixTitle').setAttribute('tabindex', '-1'); $('#ixTitle').focus();
}
function closeIndex(focus = true) {
  const done = () => { ix.hidden = true; $('#indexBtn').setAttribute('aria-expanded', 'false'); if (focus) ixReturn?.focus?.({ preventScroll: true }); };
  if (RM) return done();
  gsap.to('.ix-in', { clipPath: 'circle(0% at 100% 0%)', duration: 0.5, ease: 'expo.in', onComplete: done });
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-open-index]')) { e.preventDefault(); openIndex(); }
  if (e.target.closest('[data-close-index]')) closeIndex();
  const ixb = e.target.closest('[data-ix]');
  if (ixb) {
    const it = ITEMS.find(i => i.id === ixb.dataset.ix);
    closeIndex(false);
    /* sul telefono l'oggetto riempie lo schermo in larghezza: tutto intero e leggibile */
    flyToItem(it, PHONE() ? Math.max(0.46, Math.min(0.95, (VW - 28) / it.w)) : Math.max(cam.s, startScale()));
    setTimeout(() => (it.el.matches('button,a') ? it.el : it.el.querySelector('button'))?.focus({ preventScroll: true }), RM ? 0 : 1150);
  }
});
$('#zIn').addEventListener('click', () => flyTo(cam.x, cam.y, cam.s * 1.35, .5));
$('#zOut').addEventListener('click', () => flyTo(cam.x, cam.y, cam.s / 1.35, .5));
$('#markHome').addEventListener('click', e => { e.preventDefault(); const h = home(); flyTo(h.x, h.y, h.s); });

addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!cu.hidden) closeCloseUp(); else if (!ix.hidden) closeIndex();
});

/* trappola del focus minima nei pannelli */
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const box = !cu.hidden ? cu : !ix.hidden ? ix : null; if (!box) return;
  const f = $$('button, a, input, select, textarea, [tabindex="0"]', box).filter(x => !x.disabled && x.offsetParent !== null);
  if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
});

/* ------------------------------------------------------------------ */
/* 7. Suono, loader, avvio                                             */
/* ------------------------------------------------------------------ */
$('#soundBtn').addEventListener('click', e => {
  const on = Sound.toggle();
  e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Suono: acceso' : 'Suono: spento';
});

function resize() { VW = innerWidth; VH = innerHeight; mkk = (mini.clientWidth || MW) / MW; clampCam(); apply(); }
addEventListener('resize', resize);

function entrance() {
  if (RM) return;
  const vis = ITEMS.filter(it => it.kind !== 'sign' && !it.el.classList.contains('mano'));
  gsap.from(vis.map(i => i.el), { opacity: 0, y: -30, rotate: (i, el) => (parseFloat(el.style.getPropertyValue('--r')) || 0) * 3, duration: 0.9, ease: 'back.out(1.4)', stagger: { each: 0.025, from: 'center' }, delay: 0.1, clearProps: 'opacity,transform' });
  gsap.from('.sign-t > span', { yPercent: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09 });
  gsap.from('.sign-l, .sign-f', { y: 18, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, delay: 0.25 });
  /* la mano entra dal bordo, poi il muro fa un piccolo scatto di lato: si capisce che si trascina */
  gsap.from('.mano', { x: -260, opacity: 0, duration: 1.1, ease: 'expo.out', delay: 0.35, clearProps: 'opacity,transform' });
  gsap.delayedCall(1.6, () => {
    if (dragging || flying || moved || anyOverlay()) return;
    const x0 = cam.x;
    const tl = gsap.timeline({ onUpdate: () => { if (dragging || flying) tl.kill(); else apply(); } });
    tl.to(cam, { x: x0 + 46 / cam.s, duration: 0.5, ease: 'power2.out' }).to(cam, { x: x0, duration: 0.9, ease: 'elastic.out(1, 0.6)' });
  });
  gsap.from('.mark, .demo-fix, .corner-tr > *, .minimap', { opacity: 0, y: 12, duration: 0.6, stagger: 0.06, delay: 0.5 });
}

function loader() {
  const L = $('#loader');
  let seen = false; try { seen = localStorage.getItem('agocarta:visto') === '1'; localStorage.setItem('agocarta:visto', '1'); } catch (e) {}
  if (seen || RM) { L.remove(); entrance(); return; }
  // macchia d'inchiostro che si allarga: bordo irregolare calcolato a mano
  const blot = $('#blot'), seeds = Array.from({ length: 28 }, () => Math.random());
  const st = { r: 0 };
  const draw = () => {
    const pts = seeds.map((s, i) => { const a = i / seeds.length * Math.PI * 2; const rr = st.r * (0.86 + s * 0.24 + Math.sin(a * 3 + st.r * 0.05) * 0.04); return [100 + Math.cos(a) * rr, 100 + Math.sin(a) * rr]; });
    let d = `M${pts[0][0]},${pts[0][1]}`;
    pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length]; d += ` Q${p[0]},${p[1]} ${(p[0] + n[0]) / 2},${(p[1] + n[1]) / 2}`; });
    blot.setAttribute('d', d + 'Z');
  };
  gsap.timeline({ onComplete: () => { L.remove(); } })
    .to(st, { r: 150, duration: 0.75, ease: 'power2.in', onUpdate: draw })
    .from('.loader-word', { opacity: 0, letterSpacing: '.4em', duration: 0.45, ease: 'power2.out' }, 0.35)
    .to(L, { clipPath: 'circle(0% at 50% 50%)', duration: 0.55, ease: 'expo.in', onStart: entrance }, 0.95);
}

document.fonts.ready.then(() => {
  measure(); drawMini(); resize();
  initInk({ selector: '.photo img', fine: FINE, rm: RM });
  initSkin({ rm: RM });
  initBooking({ rm: RM, pickFlash: () => { const it = ITEMS.find(i => i.id === 'foglio'); flyToItem(it, PHONE() ? Math.max(0.46, (VW - 28) / it.w) : Math.max(cam.s, startScale())); setTimeout(() => it.el.querySelector('.fl')?.focus({ preventScroll: true }), 1100); } });
  loader();
});
