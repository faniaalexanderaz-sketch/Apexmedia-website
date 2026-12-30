/* Il banco della coppetta: fisica vera con matter.js.
   Coppetta e cono sono le foto ritagliate, con pareti statiche sui loro bordi. Le palline (sprite dalle foto,
   o ricolorate per i gusti senza foto) cadono dall'alto, rimbalzano poco come il gelato vero, si impilano e
   si possono prendere, trascinare e lanciare. Il corpo fisico è un po' più piccolo dello sprite: così le palline
   sembrano schiacciate una sull'altra. Una pallina che finisce sul bancone torna su dopo un attimo. */
import Matter from 'matter-js';
import { gsap } from 'gsap';
import { F, FM, MISURE, EXTRA, LIMIT_MSG, euro, esc, rng } from './data.js';
import { pallina, tutteLePalline, pannaSprite as pannaImg } from './palline.js';
import { Sound } from './sound.js';

const { Engine, Composite, Bodies, Body, Constraint, Query, Events } = Matter;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'colata:coppetta';

const cup = Object.assign({ vessel: 'coppetta', size: 2, scoops: [], panna: false, granella: false }, load());
cup.scoops = (cup.scoops || []).filter(id => FM[id]).slice(0, cup.size);
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(cup)); } catch (e) {} }

let inited = false, dialogs = null, running = false, raf = 0;
let engine, world, cv, g, W = 0, H = 0, DPR = 1, G = null;
let statics = [], scoopBodies = [], pannaBody = null, granella = [], grab = null;
const IMG = {};
let sprites = {};

function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

/* ---------------- geometria ---------------- */
function geom() {
  const mob = innerWidth < 900;
  const panel = $('#bPanel');
  const pr = panel.getBoundingClientRect();
  const areaR = mob ? W : pr.left;
  const floorY = mob ? Math.min(pr.top - 18, H * 0.78) : H * 0.8;
  const cx = mob ? W / 2 : areaR / 2;
  const top = mob ? 70 : 40;
  const room = floorY - top;
  let hc, wc, x0, y0, R;
  if (cup.vessel === 'coppetta') {
    hc = Math.min(room * 0.42, 300); wc = hc * 440 / 533;
    x0 = cx - wc * 0.48; y0 = floorY - hc * 0.985;
    R = wc * 0.27;
  } else {
    hc = Math.min(room * 0.44, 320); wc = hc * 334 / 632;
    x0 = cx - wc * 0.5; y0 = floorY - hc - hc * 0.08;
    R = wc * 0.44;
  }
  return { mob, floorY, cx, hc, wc, x0, y0, R, Rc: R * 0.74, areaR };
}
const P = (fx, fy) => ({ x: G.x0 + fx * G.wc, y: G.y0 + fy * G.hc });

function wall(a, b, th = 14) {
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
  return Bodies.rectangle(cx, cy, len + th, th, { isStatic: true, angle: ang, friction: 1, label: 'ves', render: { visible: false } });
}

function buildStatics() {
  Composite.remove(world, statics); statics = [];
  G = geom();
  const th = 400;
  statics.push(Bodies.rectangle(W / 2, G.floorY + th / 2, W * 3, th, { isStatic: true, friction: 1, label: 'floor' }));
  statics.push(Bodies.rectangle(-th / 2, H / 2, th, H * 4, { isStatic: true, label: 'side' }));
  statics.push(Bodies.rectangle(G.areaR + th / 2, H / 2, th, H * 4, { isStatic: true, label: 'side' }));
  if (cup.vessel === 'coppetta') {
    statics.push(wall(P(0.02, 0.36), P(0.12, 0.93)), wall(P(0.95, 0.36), P(0.85, 0.93)), wall(P(0.06, 0.6), P(0.9, 0.6), 18));
  } else {
    statics.push(wall(P(0.03, 0.09), P(0.46, 0.97), 12), wall(P(0.97, 0.09), P(0.54, 0.97), 12), wall(P(0.2, 0.34), P(0.8, 0.34), 16));
  }
  Composite.add(world, statics);
}

/* ---------------- corpi ---------------- */
function spawnScoop(id, delay = 0) {
  const r = Math.random();
  const b = Bodies.circle(G.cx + (r - 0.5) * G.wc * 0.25, -G.R * 2 - delay * 0.6, G.Rc, {
    restitution: 0.28, friction: 0.9, frictionStatic: 4, frictionAir: 0.012, density: 0.0016, label: 'scoop', slop: 0.02
  });
  Body.setInertia(b, b.inertia * 6);
  Body.setAngle(b, (r - 0.5) * 0.3);
  b.plugin = { id, born: performance.now(), scale: 0, onFloor: 0, kill: 0 };
  Composite.add(world, b);
  scoopBodies.push(b);
  return b;
}
function unstickFrom(b) {
  granella.forEach(gr => { const c = gr.plugin.stuck; if (c && c.bodyA === b) { Composite.remove(world, c); gr.plugin.stuck = null; } });
  if (pannaBody && pannaBody.plugin.stuck && pannaBody.plugin.stuck.bodyA === b) { Composite.remove(world, pannaBody.plugin.stuck); pannaBody.plugin.stuck = null; }
}
function spawnPanna() {
  if (pannaBody) return;
  pannaBody = Bodies.circle(G.cx, -G.R * 3, G.Rc * 0.72, { restitution: 0.1, friction: 1, frictionStatic: 6, density: 0.0008, label: 'panna' });
  Body.setInertia(pannaBody, Infinity);
  pannaBody.plugin = { scale: 0, born: performance.now() };
  Composite.add(world, pannaBody);
}
function removePanna() { if (pannaBody) { unstickFrom(pannaBody); if (pannaBody.plugin.stuck) Composite.remove(world, pannaBody.plugin.stuck); Composite.remove(world, pannaBody); pannaBody = null; } }
function spawnGranella() {
  if (granella.length) return;
  const r = rng('granella' + Date.now());
  const s = G.R / 60;
  for (let i = 0; i < 26; i++) {
    const b = Bodies.rectangle(G.cx + (r() - 0.5) * G.R * 1.3, -40 - r() * 220, (6 + r() * 5) * s, (4 + r() * 2) * s, { friction: 1, frictionStatic: 3, restitution: 0.15, density: 0.0006, label: 'gran', angle: r() * 3 });
    b.plugin = { col: ['#B98A57', '#A4743F', '#D4AE7A', '#8E5E31'][i % 4] };
    granella.push(b);
  }
  Composite.add(world, granella);
}
function removeGranella() { Composite.remove(world, granella); granella.forEach(b => b.plugin.stuck && Composite.remove(world, b.plugin.stuck)); granella = []; }
/* la granella si attacca al gelato: un vincolo corto tra il pezzetto e la pallina che tocca */
function stick(gr, host) {
  const off = Matter.Vector.sub(gr.position, host.position);
  const c = Constraint.create({ bodyA: host, pointA: off, bodyB: gr, pointB: { x: 0, y: 0 }, stiffness: 0.5, damping: 0.2, length: 0 });
  c.plugin = { host };
  gr.plugin.stuck = c; Composite.add(world, c);
}

function dropAll() {
  removeGranella(); removePanna();
  scoopBodies.forEach(b => Composite.remove(world, b)); scoopBodies = [];
  cup.scoops.forEach((id, i) => setTimeout(() => { if (running) spawnScoop(id, i * 40); }, RM ? 0 : i * 220));
  const after = RM ? 0 : cup.scoops.length * 220 + 350;
  setTimeout(() => { if (!running) return; if (cup.panna) spawnPanna(); if (cup.granella) setTimeout(spawnGranella, RM ? 0 : 250); }, after);
}

/* ---------------- disegno ---------------- */
let pannaSp = null;
pannaImg().then(c => pannaSp = c).catch(() => {});

function drawVessel(front) {
  const img = cup.vessel === 'coppetta' ? IMG.coppetta : IMG.cono; if (!img) return;
  if (!front) {
    if (cup.vessel === 'cono') {
      // il porta-coni d'acciaio
      const ring = P(0.5, 0.62), rw = G.wc * 0.62;
      g.fillStyle = '#9DA3A4'; g.fillRect(ring.x - 5, ring.y, 10, G.floorY - ring.y);
      g.fillStyle = 'rgba(46,27,20,.16)'; g.beginPath(); g.ellipse(ring.x, G.floorY + 3, rw * 0.9, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#B9BEBD'; g.beginPath(); g.ellipse(ring.x, G.floorY - 3, rw * 0.75, 7, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = 'rgba(46,27,20,.16)'; g.beginPath(); g.ellipse(G.x0 + G.wc * 0.48, G.floorY + 3, G.wc * 0.42, 8, 0, 0, Math.PI * 2); g.fill();
    }
    g.drawImage(img, G.x0, G.y0, G.wc, G.hc);
    if (cup.vessel === 'cono') {
      const ring = P(0.5, 0.62), rw = G.wc * 0.62;
      g.strokeStyle = '#C9CDCC'; g.lineWidth = 6; g.beginPath(); g.ellipse(ring.x, ring.y, rw * 0.5, 7, 0, 0, Math.PI); g.stroke();
    }
    return;
  }
  // la parte davanti del bordo copre il fondo delle palline
  g.save();
  g.beginPath();
  if (cup.vessel === 'coppetta') {
    const c = P(0.485, 0.37);
    g.ellipse(c.x, c.y, G.wc * 0.48, G.hc * 0.06, 0, 0, Math.PI, false);
    g.lineTo(G.x0 - 10, G.y0 + G.hc + 10); g.lineTo(G.x0 + G.wc + 10, G.y0 + G.hc + 10);
  } else {
    const c = P(0.5, 0.1);
    g.ellipse(c.x, c.y, G.wc * 0.49, G.hc * 0.04, 0, 0, Math.PI, false);
    g.lineTo(G.x0 - 10, G.y0 + G.hc + 10); g.lineTo(G.x0 + G.wc + 10, G.y0 + G.hc + 10);
  }
  g.closePath(); g.clip();
  g.drawImage(img, G.x0, G.y0, G.wc, G.hc);
  g.restore();
}

function drawScoop(b, now) {
  const sp = sprites[b.plugin.id]; if (!sp) return;
  const p = b.plugin;
  p.scale += ((p.kill ? 0 : 1) - p.scale) * 0.25;
  const sw = sp.width || sp.naturalWidth, sh = sp.height || sp.naturalHeight;
  const w = G.R * 2.15, h = w * sh / sw;
  // schiacciamento all'impatto
  const sq = p.squash || 0; p.squash = sq * 0.86;
  g.save();
  g.translate(b.position.x, b.position.y);
  g.rotate(b.angle);
  g.scale(p.scale * (1 + sq * 0.18), p.scale * (1 - sq * 0.16));
  g.drawImage(sp, -w / 2, -h * 0.54, w, h);
  g.restore();
}
function drawShadows() {
  g.fillStyle = 'rgba(46,27,20,.13)';
  for (const b of scoopBodies) {
    const d = G.floorY - b.position.y; if (d < 0 || d > 400) continue;
    const k = 1 - d / 400; g.beginPath(); g.ellipse(b.position.x, G.floorY + 1, G.R * 0.8 * k, 6 * k, 0, 0, Math.PI * 2); g.fill();
  }
}

function render(now) {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#F4EADA'; g.fillRect(0, G.floorY, W, H - G.floorY);
  g.fillStyle = '#2E1B14'; g.fillRect(0, G.floorY, W, 2);
  drawShadows();
  drawVessel(false);
  const sorted = scoopBodies.slice().sort((a, b) => b.position.y - a.position.y);
  sorted.forEach(b => drawScoop(b, now));
  drawVessel(true);
  // le palline sopra il bordo vanno ridisegnate davanti (quelle che sporgono in alto)
  const rimY = cup.vessel === 'coppetta' ? P(0, 0.37).y : P(0, 0.1).y;
  sorted.forEach(b => { if (b.position.y + G.R * 0.55 < rimY) drawScoop(b, now); });
  if (pannaBody && pannaSp) {
    const p = pannaBody.plugin; p.scale += (1 - p.scale) * 0.2;
    const w = G.R * 1.55, h = w * pannaSp.height / pannaSp.width * 0.78;
    g.save(); g.translate(pannaBody.position.x, pannaBody.position.y); g.scale(p.scale, p.scale);
    g.drawImage(pannaSp, -w / 2, -h * 0.6, w, h); g.restore();
  }
  for (const b of granella) {
    g.save(); g.translate(b.position.x, b.position.y); g.rotate(b.angle);
    const v = b.vertices, w = Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y), h = Math.hypot(v[2].x - v[1].x, v[2].y - v[1].y);
    g.fillStyle = b.plugin.col; g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -h / 2, w, h, h * 0.4) : g.rect(-w / 2, -h / 2, w, h); g.fill();
    g.restore();
  }
}

/* ---------------- ciclo ---------------- */
let acc = 0, prev = 0;
function loop(now) {
  if (!running) return;
  const dt = Math.min(50, now - (prev || now)); prev = now; acc += dt;
  let n = 0;
  while (acc >= 1000 / 60 && n < 4) { Engine.update(engine, 1000 / 60); acc -= 1000 / 60; n++; }
  if (n === 4) acc = 0;
  housekeeping(now);
  render(now);
  raf = requestAnimationFrame(loop);
}

function housekeeping(now) {
  for (const b of scoopBodies) {
    const p = b.plugin;
    if (p.kill) continue;
    if (grab && grab.body === b) { p.onFloor = 0; continue; }
    // rimette dritta la pallina e la tiene sopra il contenitore
    Body.setAngularVelocity(b, b.angularVelocity * 0.92 - b.angle * 0.012);
    const rimY = cup.vessel === 'coppetta' ? P(0, 0.37).y : P(0, 0.1).y;
    const above = b.position.y < rimY - G.Rc * 1.2 && Math.abs(b.position.x - G.cx) < G.wc * 1.1;
    if (above && b.speed < 6) Body.applyForce(b, b.position, { x: -(b.position.x - G.cx) * 0.0000016 * b.mass * 60, y: 0 });
    // finita sul bancone: dopo un attimo torna su
    const onFloor = b.position.y > G.floorY - G.Rc - 3 && Math.abs(b.position.x - G.cx) > G.wc * 0.5;
    p.onFloor = onFloor && b.speed < 1.2 ? (p.onFloor || now) : 0;
    const lost = b.position.y > H + 300 || b.position.x < -300 || b.position.x > W + 300;
    if ((p.onFloor && now - p.onFloor > 1100) || lost) {
      p.kill = now;
      setTimeout(() => {
        if (!running) return;
        const i = scoopBodies.indexOf(b); if (i < 0) return;
        unstickFrom(b); Composite.remove(world, b); scoopBodies.splice(i, 1);
        if (cup.scoops.includes(p.id)) spawnScoop(p.id);
      }, 260);
    }
  }
  for (const b of granella) if (b.position.y > H + 100) Body.setPosition(b, { x: G.cx, y: -40 });
  if (pannaBody && !(grab && grab.body === pannaBody)) {
    const pp = pannaBody.plugin, low = pannaBody.position.y > G.floorY - G.Rc - 4 && pannaBody.speed < 1.2;
    pp.onFloor = low ? (pp.onFloor || now) : 0;
    if ((pp.onFloor && now - pp.onFloor > 1100) || pannaBody.position.y > H + 200) { pp.onFloor = 0; Body.setPosition(pannaBody, { x: G.cx, y: -G.R * 3 }); Body.setVelocity(pannaBody, { x: 0, y: 0 }); }
  }
}

/* ---------------- prendere e lanciare ---------------- */
function pointer(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function onDown(e) {
  const p = pointer(e);
  const bodies = [...scoopBodies.filter(b => !b.plugin.kill), ...(pannaBody ? [pannaBody] : [])];
  let hit = Query.point(bodies, p)[0];
  if (!hit) { // tocco un po' largo: le dita sono grandi
    let best = null, bd = G.R * 1.2;
    bodies.forEach(b => { const d = Math.hypot(b.position.x - p.x, b.position.y - p.y); if (d < bd) { bd = d; best = b; } });
    hit = best;
  }
  if (!hit) return;
  e.preventDefault();
  if (hit.label === 'panna' && hit.plugin.stuck) { Composite.remove(world, hit.plugin.stuck); hit.plugin.stuck = null; }
  cv.setPointerCapture(e.pointerId);
  const off = { x: p.x - hit.position.x, y: p.y - hit.position.y };
  const c = Constraint.create({ pointA: { ...p }, bodyB: hit, pointB: Matter.Vector.rotate(off, -hit.angle), stiffness: 0.18, damping: 0.08, length: 0 });
  Composite.add(world, c);
  grab = { c, body: hit, id: e.pointerId };
  cv.classList.add('grabbing');
  $('#bHint').classList.add('gone');
}
function onMove(e) { if (!grab || e.pointerId !== grab.id) return; const p = pointer(e); grab.c.pointA.x = p.x; grab.c.pointA.y = p.y; }
function onUp(e) {
  if (!grab || (e && e.pointerId !== grab.id)) return;
  Composite.remove(world, grab.c);
  // un lancio non deve diventare un proiettile
  const b = grab.body, v = b.velocity, sp = Math.hypot(v.x, v.y), max = 38;
  if (sp > max) Body.setVelocity(b, { x: v.x / sp * max, y: v.y / sp * max });
  grab = null; cv.classList.remove('grabbing');
}

/* ---------------- interfaccia ---------------- */
function allergeni() {
  const s = new Set(); cup.scoops.forEach(id => FM[id].a.forEach(a => s.add(a)));
  if (cup.vessel === 'cono') s.add('glutine');
  if (cup.panna) s.add('latte');
  if (cup.granella) s.add('frutta a guscio');
  const list = ['latte', 'uova', 'glutine', 'frutta a guscio'].filter(a => s.has(a));
  if (!list.length) return cup.scoops.length ? 'Nessuno dei 14 allergeni principali.' : 'Nessuno, per ora.';
  const t = list.join(', '); return t[0].toUpperCase() + t.slice(1) + '.';
}
let shownPrice = 0;
function syncUI() {
  $$('#bVessel button').forEach(b => b.setAttribute('aria-checked', b.dataset.v === cup.vessel));
  $$('#bSize button').forEach(b => b.setAttribute('aria-checked', +b.dataset.s === cup.size));
  $$('#bPick button').forEach(b => { const on = cup.scoops.includes(b.dataset.id); b.setAttribute('aria-pressed', on); });
  $$('#bExtra input').forEach(i => i.checked = !!cup[i.name]);
  $('#bCount').textContent = `${cup.scoops.length} di ${cup.size}`;
  $('#bAll').textContent = allergeni();
  const price = MISURE.find(m => m.k === cup.size).p + (cup.panna ? EXTRA.panna.p : 0) + (cup.granella ? EXTRA.granella.p : 0);
  if (!RM && shownPrice) { const o = { v: shownPrice }; gsap.to(o, { v: price, duration: 0.45, ease: 'power2.out', onUpdate: () => $('#bTot').textContent = euro(Math.round(o.v / 10) * 10) }); }
  else $('#bTot').textContent = euro(price);
  shownPrice = price;
  $('#bHint').textContent = cup.scoops.length ? 'Prendi una pallina e lanciala' : 'Scegli un gusto: cade nella ' + (cup.vessel === 'cono' ? 'cono' : 'coppetta').replace('nella cono', 'nel cono');
  if (!cup.scoops.length) $('#bHint').textContent = cup.vessel === 'cono' ? 'Scegli un gusto: cade sul cono' : 'Scegli un gusto: cade nella coppetta';
  $('#bHint').classList.toggle('gone', false);
  save();
}
let msgT;
function msg(t) { const m = $('#bMsg'); m.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => m.textContent = '', 4200); if (!RM) gsap.fromTo(m, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }); }

function toggleScoop(id) {
  if (cup.scoops.includes(id)) {
    cup.scoops = cup.scoops.filter(x => x !== id);
    const b = scoopBodies.find(x => x.plugin.id === id && !x.plugin.kill);
    if (b) { b.plugin.kill = performance.now(); Body.setVelocity(b, { x: 0, y: -6 }); setTimeout(() => { unstickFrom(b); Composite.remove(world, b); scoopBodies = scoopBodies.filter(x => x !== b); }, 260); }
    syncUI(); return;
  }
  if (cup.scoops.length >= cup.size) { msg(LIMIT_MSG[cup.size]); return; }
  cup.scoops.push(id); spawnScoop(id);
  syncUI();
}

function buildUI() {
  $('#bVessel').innerHTML = [['coppetta', 'Coppetta'], ['cono', 'Cono']].map(([v, n]) => `<button type="button" role="radio" data-v="${v}" aria-checked="false">${n}</button>`).join('');
  $('#bSize').innerHTML = MISURE.map(m => `<button type="button" role="radio" data-s="${m.k}" aria-checked="false"><b>${m.n}</b><small>${m.g} · ${euro(m.p)}</small></button>`).join('');
  $('#bPick').innerHTML = F.map(f => `<li><button type="button" data-id="${f.id}" aria-pressed="false" style="--c:${f.c}"><canvas width="96" height="90" aria-hidden="true"></canvas><span>${esc(f.n)}</span></button></li>`).join('');
  $('#bExtra').innerHTML = Object.entries(EXTRA).map(([k, x]) => `<label class="chk"><input type="checkbox" name="${k}"><span>${x.n} <em>+${euro(x.p)}</em></span></label>`).join('');
  const radio = (box, fn) => {
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) fn(b); });
    box.addEventListener('keydown', e => {
      const bs = $$('button', box), i = bs.indexOf(document.activeElement); if (i < 0) return;
      const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); fn(n); }
    });
  };
  radio($('#bVessel'), b => { if (cup.vessel === b.dataset.v) return; cup.vessel = b.dataset.v; Sound.tick(); buildStatics(); dropAll(); syncUI(); });
  radio($('#bSize'), b => {
    const s = +b.dataset.s; if (s === cup.size) return; cup.size = s; Sound.tick();
    if (cup.scoops.length > s) {
      const cut = cup.scoops.slice(s); cup.scoops = cup.scoops.slice(0, s);
      cut.forEach(id => { const bd = scoopBodies.find(x => x.plugin.id === id); if (bd) { bd.plugin.kill = 1; setTimeout(() => { unstickFrom(bd); Composite.remove(world, bd); scoopBodies = scoopBodies.filter(x => x !== bd); }, 260); } });
      msg(cut.length === 1 ? "Abbiamo tolto l'ultimo gusto: nella coppetta più piccola non ci stava." : `Abbiamo tolto gli ultimi ${cut.length} gusti: non ci stavano.`);
    }
    syncUI();
  });
  $('#bPick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggleScoop(b.dataset.id); });
  $('#bExtra').addEventListener('change', e => {
    const i = e.target; cup[i.name] = i.checked;
    if (i.name === 'panna') i.checked ? spawnPanna() : removePanna();
    if (i.name === 'granella') i.checked ? spawnGranella() : removeGranella();
    syncUI();
  });
  $('#bReset').addEventListener('click', () => {
    cup.scoops = []; cup.panna = cup.granella = false;
    scoopBodies.forEach(b => { b.plugin.kill = 1; }); setTimeout(() => { scoopBodies.forEach(b => { unstickFrom(b); Composite.remove(world, b); }); scoopBodies = []; }, 260);
    removePanna(); removeGranella(); syncUI();
  });
  $('#bShake').addEventListener('click', () => {
    [...scoopBodies, ...granella, ...(pannaBody ? [pannaBody] : [])].forEach(b => Body.setVelocity(b, { x: (Math.random() - 0.5) * 14, y: -10 - Math.random() * 12 }));
    Sound.plop(0.5);
  });
  $('#banco').addEventListener('click', e => { if (e.target.closest('[data-close-banco]')) closeBanco(); });
}

async function paintPicker() {
  const all = await tutteLePalline('s');
  sprites = all;
  $$('#bPick button').forEach(b => {
    const c = b.querySelector('canvas'), x = c.getContext('2d'), sp = all[b.dataset.id];
    const sw = sp.width || sp.naturalWidth, sh = sp.height || sp.naturalHeight, k = Math.min(c.width / sw, c.height / sh);
    x.drawImage(sp, (c.width - sw * k) / 2, (c.height - sh * k) / 2, sw * k, sh * k);
  });
}

function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const had = G;
  buildStatics();
  if (had) { // riposiziona dolcemente quello che c'è
    scoopBodies.forEach(b => Body.setPosition(b, { x: G.cx + (b.position.x - had.cx) * 0.3, y: Math.min(b.position.y, G.floorY - G.R * 3) }));
    scoopBodies.forEach(b => { Body.scale(b, G.Rc / b.circleRadius, G.Rc / b.circleRadius); });
  }
}

async function init() {
  inited = true;
  cv = $('#bCv'); g = cv.getContext('2d');
  engine = Engine.create({ gravity: { x: 0, y: 1.1 } }); world = engine.world;
  engine.positionIterations = 8; engine.velocityIterations = 6;
  Events.on(engine, 'collisionStart', ev => {
    for (const p of ev.pairs) {
      const s = p.bodyA.label === 'scoop' ? p.bodyA : p.bodyB.label === 'scoop' ? p.bodyB : null;
      const pa = p.bodyA.label === 'panna' ? p.bodyA : p.bodyB.label === 'panna' ? p.bodyB : null;
      if (pa && s && !pa.plugin.stuck && !(grab && grab.body === pa)) {
        const off = Matter.Vector.sub(pa.position, s.position);
        const c = Constraint.create({ bodyA: s, pointA: off, bodyB: pa, pointB: { x: 0, y: 0 }, stiffness: 0.25, damping: 0.2, length: 0 });
        pa.plugin.stuck = c; Composite.add(world, c);
      }
      if (!s) {
        const gr = p.bodyA.label === 'gran' ? p.bodyA : p.bodyB.label === 'gran' ? p.bodyB : null;
        const host = gr && (gr === p.bodyA ? p.bodyB : p.bodyA);
        if (gr && !gr.plugin.stuck && host && (host.label === 'panna' || host.label === 'scoop')) stick(gr, host);
        continue;
      }
      if (s && (p.bodyA.label === 'gran' || p.bodyB.label === 'gran')) { const gr = p.bodyA.label === 'gran' ? p.bodyA : p.bodyB; if (!gr.plugin.stuck) stick(gr, s); continue; }
      const other = s === p.bodyA ? p.bodyB : p.bodyA;
      const rel = Math.hypot(s.velocity.x - other.velocity.x, s.velocity.y - other.velocity.y);
      if (rel > 2.2) { Sound.plop(rel / 14); s.plugin.squash = Math.min(1, rel / 12); }
    }
  });
  buildUI();
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  addEventListener('resize', () => { if (running) resize(); });
  const [cop, con] = await Promise.all([loadImg('assets/img/coppetta-l.webp'), loadImg('assets/img/cono-l.webp')]);
  IMG.coppetta = cop; IMG.cono = con;
  await paintPicker();
}

export async function openBanco(opts = {}, dlg) {
  dialogs = dlg;
  const el = $('#banco');
  if (!el.hidden) { if (opts.add && !cup.scoops.includes(opts.add)) toggleScoop(opts.add); return; }
  if (opts.vessel) cup.vessel = opts.vessel;
  el.hidden = false;
  dialogs.open(el, instant => closeBanco(instant));
  if (!RM) gsap.fromTo(el, { yPercent: 6, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity' });
  if (!inited) await init();
  running = true; prev = 0;
  resize();
  if (opts.add) {
    if (!cup.scoops.includes(opts.add)) {
      if (cup.scoops.length >= cup.size) { const s = MISURE.find(m => m.k > cup.scoops.length); cup.size = s ? s.k : 4; if (cup.scoops.length >= 4) cup.scoops = cup.scoops.slice(0, 3); }
      cup.scoops.push(opts.add);
    }
  }
  dropAll();
  syncUI();
  raf = requestAnimationFrame(loop);
  $('#bTitle').setAttribute('tabindex', '-1'); $('#bTitle').focus({ preventScroll: true });
}

export function closeBanco(instant) {
  const el = $('#banco'); if (el.hidden) return;
  const done = () => { running = false; cancelAnimationFrame(raf); el.hidden = true; dialogs.close(el); onUp(); };
  if (RM || instant) done(); else gsap.to(el, { yPercent: 4, opacity: 0, duration: 0.25, ease: 'power2.in', clearProps: 'transform,opacity', onComplete: done });
}
