// Il cestino del preordine: i pani ritagliati cadono dentro con un po' di fisica (matter.js).
import Matter from 'matter-js';

const { Engine, Bodies, Composite, Body } = Matter;
const MAX_PER_PRODOTTO = 4;

export function creaCesto(box, prodotti, { ridotto = false } = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'cesto-cv';
  cv.setAttribute('aria-hidden', 'true');
  box.appendChild(cv);
  const c = cv.getContext('2d');
  const immagini = {};
  for (const p of prodotti) {
    const im = new Image();
    im.src = `assets/img/p-${p.foto}.webp`;
    immagini[p.id] = im;
  }
  const engine = Engine.create({ gravity: { y: 1.1 } });
  let W = 0, H = 0, pareti = [], geo = null;
  const corpi = []; // { body, id, w, h }
  const dpr = Math.min(devicePixelRatio || 1, 2);

  function misura() {
    const r = box.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // geometria del cesto: trapezio in basso al centro
    const bw = Math.min(W * 0.84, H * 1.5), bh = Math.min(H * 0.3, bw * 0.27);
    const cx = W / 2, fondo = H - 10, bocca = fondo - bh;
    geo = { cx, fondo, bocca, top: bw / 2, bot: bw * 0.36, bw, bh };
    Composite.remove(engine.world, pareti);
    const sp = 40;
    const lato = (s) => {
      const x1 = cx + s * geo.bot, x2 = cx + s * geo.top;
      const lx = (x1 + x2) / 2 + s * sp / 2, ly = (fondo + bocca) / 2 - 40;
      const len = Math.hypot(x2 - x1, bh) + 120;
      return Bodies.rectangle(lx, ly, sp, len, { isStatic: true, angle: Math.atan2(x2 - x1, bh), friction: 0.6 });
    };
    pareti = [
      Bodies.rectangle(cx, fondo - bh * 0.32 + sp / 2, bw, sp, { isStatic: true, friction: 0.8 }),
      lato(-1), lato(1),
    ];
    Composite.add(engine.world, pareti);
  }

  function dimensioni(p) {
    const im = immagini[p.id];
    const ar = im.naturalWidth ? im.naturalHeight / im.naturalWidth : 0.85;
    const w = geo.bw * 0.4 * (p.scala || 1);
    return { w, h: w * ar };
  }

  function aggiungi(p) {
    if (!geo) return;
    const quanti = corpi.filter((k) => k.id === p.id).length;
    if (quanti >= MAX_PER_PRODOTTO || corpi.length > 16) return;
    const { w, h } = dimensioni(p);
    const x = geo.cx + (Math.random() - 0.5) * geo.bot * 1.2;
    const b = Bodies.rectangle(x, -h, w * 0.86, h * 0.7, {
      chamfer: { radius: Math.min(w, h) * 0.3 }, restitution: 0.18, friction: 0.7, frictionAir: 0.012, density: 0.002,
      angle: (Math.random() - 0.5) * 0.8,
    });
    Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.12);
    Composite.add(engine.world, b);
    corpi.push({ body: b, id: p.id, w, h, nato: performance.now() });
    sveglia();
  }

  function togli(id) {
    for (let i = corpi.length - 1; i >= 0; i--) {
      if (corpi[i].id === id) { Composite.remove(engine.world, corpi[i].body); corpi.splice(i, 1); break; }
    }
    sveglia();
  }

  /** Allinea il cestino alle quantità: { id: qta } */
  function sincronizza(qta) {
    for (const p of prodotti) {
      const vuoi = Math.min(qta[p.id] || 0, MAX_PER_PRODOTTO);
      let hai = corpi.filter((k) => k.id === p.id).length;
      while (hai < vuoi) { aggiungi(p); hai++; }
      while (hai > vuoi) { togli(p.id); hai--; }
    }
  }

  function retro() {
    const { cx, fondo, bocca, top, bot } = geo;
    c.fillStyle = '#5c3a1f';
    c.beginPath(); c.ellipse(cx, bocca, top, 14, 0, Math.PI, 0); c.lineTo(cx + bot, fondo); c.lineTo(cx - bot, fondo); c.closePath(); c.fill();
    // il telo di lino che spunta dal bordo
    c.fillStyle = '#efe6d6';
    c.beginPath(); c.moveTo(cx - top * 1.02, bocca + 4);
    c.quadraticCurveTo(cx - top * 0.6, bocca - 26, cx - top * 0.2, bocca - 6);
    c.quadraticCurveTo(cx + top * 0.3, bocca - 30, cx + top * 1.04, bocca + 6);
    c.lineTo(cx + top, bocca + 12); c.lineTo(cx - top, bocca + 12); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(138,90,50,.25)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(cx - top * 0.9, bocca - 2); c.lineTo(cx + top * 0.9, bocca - 4); c.stroke();
  }

  function fronte() {
    const { cx, fondo, bocca, top, bot, bh } = geo;
    c.save();
    c.beginPath();
    c.moveTo(cx - top, bocca); c.lineTo(cx + top, bocca); c.lineTo(cx + bot, fondo); c.lineTo(cx - bot, fondo); c.closePath();
    const g = c.createLinearGradient(0, bocca, 0, fondo);
    g.addColorStop(0, '#b07a45'); g.addColorStop(1, '#7d5130');
    c.fillStyle = g; c.fill();
    c.clip();
    // intreccio di vimini
    const righe = 6, alt = bh / righe;
    for (let r = 0; r < righe; r++) {
      const y = bocca + r * alt;
      const larg = top - (top - bot) * ((r + 0.5) / righe);
      const passo = 22;
      for (let x = -larg - passo; x < larg + passo; x += passo) {
        const off = (r % 2) * passo / 2;
        c.fillStyle = r % 2 ? 'rgba(255,230,190,.16)' : 'rgba(40,20,8,.18)';
        c.beginPath(); c.ellipse(cx + x + off, y + alt / 2, passo * 0.46, alt * 0.42, 0, 0, Math.PI * 2); c.fill();
      }
      c.strokeStyle = 'rgba(40,20,8,.35)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(cx - top, y); c.lineTo(cx + top, y); c.stroke();
    }
    c.restore();
    // bordo
    c.strokeStyle = '#8a5a32'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.ellipse(cx, bocca, top, 13, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(255,225,180,.35)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, bocca - 2, top - 2, 11, 0, 0.1, Math.PI - 0.1); c.stroke();
  }

  let raf = 0, fermo = 0;
  function passo() {
    raf = 0;
    Engine.update(engine, 1000 / 60);
    c.clearRect(0, 0, W, H);
    if (!geo) return;
    retro();
    let movimento = 0;
    for (const k of corpi) {
      const { position: pos, angle } = k.body;
      movimento += k.body.speed + Math.abs(k.body.angularVelocity) * 10;
      const im = immagini[k.id];
      if (!im.complete) continue;
      c.save(); c.translate(pos.x, pos.y); c.rotate(angle);
      c.drawImage(im, -k.w / 2, -k.h / 2, k.w, k.h);
      c.restore();
      if (pos.y > H + 200) { Body.setPosition(k.body, { x: geo.cx, y: -k.h }); Body.setVelocity(k.body, { x: 0, y: 0 }); }
    }
    fronte();
    fermo = movimento < 0.4 ? fermo + 1 : 0;
    if (fermo < 30) raf = requestAnimationFrame(passo);
  }
  function sveglia() { fermo = 0; if (!raf) raf = requestAnimationFrame(passo); }

  if (ridotto) engine.gravity.y = 2.5;
  const ro = new ResizeObserver(() => { misura(); sveglia(); });
  ro.observe(box);
  misura();
  Object.values(immagini).forEach((im) => { im.onload = sveglia; });
  sveglia();

  return { sincronizza, svuota() { sincronizza({}); }, distruggi() { ro.disconnect(); cancelAnimationFrame(raf); cv.remove(); } };
}
