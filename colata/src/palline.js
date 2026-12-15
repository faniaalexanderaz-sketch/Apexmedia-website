/* Palline di gelato come sprite.
   Sei gusti hanno la foto ritagliata (p-<id>). Gli altri partono dalla pallina fotografata più vicina,
   ricolorata in canvas (la grana e le creste restano quelle vere) e con variegature, gocce o semi disegnati sopra. */
import { F, FM, rng } from './data.js';

const PHOTO = ['fiordilatte', 'nocciola', 'pistacchio', 'fondente', 'fragola', 'limone'];
const cache = new Map();
let basePromise = null;

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function loadBases(size) {
  if (!basePromise) basePromise = Promise.all(PHOTO.map(id => loadImg(`assets/img/p-${id}-${size}.webp`).then(img => [id, img]))).then(Object.fromEntries);
  return basePromise;
}

/* contorno della pallina: serve per tenere le decorazioni dentro la forma */
function clipTo(ctx, src) { ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(src, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'source-over'; }

function paint(base, f) {
  const W = base.naturalWidth, H = base.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.drawImage(base, 0, 0);
  const b = f.ball, r = rng(f.id);
  if (b.tint) {
    x.globalCompositeOperation = b.mode || 'multiply';
    x.fillStyle = b.tint; x.fillRect(0, 0, W, H);
    if (b.mode === 'color') { x.globalCompositeOperation = 'soft-light'; x.fillStyle = b.tint; x.globalAlpha = 0.35; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    clipTo(x, base);
  }
  x.globalCompositeOperation = 'source-atop';
  if (b.swirl) {
    /* variegatura: nastri curvi che seguono la cupola della pallina, disegnati a parte, sfumati e
       applicati in multiply, così la grana del gelato resta visibile sotto */
    const sw = document.createElement('canvas'); sw.width = W; sw.height = H;
    const y = sw.getContext('2d');
    y.strokeStyle = b.swirl; y.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const cx = W * (0.3 + r() * 0.4), cy = H * (1.05 + r() * 0.25), rad = H * (0.45 + k * 0.17 + r() * 0.05);
      const a0 = -Math.PI * (0.92 - r() * 0.15), a1 = -Math.PI * (0.12 + r() * 0.15);
      const steps = 40, base = W * (0.028 + r() * 0.02);
      for (let i = 0; i < steps; i++) {
        const t0 = a0 + (a1 - a0) * i / steps, t1 = a0 + (a1 - a0) * (i + 1) / steps;
        const wob = Math.sin(i * 0.7 + k) * H * 0.012;
        y.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(i / steps * Math.PI * (1.5 + k * 0.3)));
        y.lineWidth = base * (0.35 + 0.9 * Math.abs(Math.sin(i / steps * Math.PI * 2 + k)));
        y.beginPath();
        y.moveTo(cx + Math.cos(t0) * (rad + wob), cy + Math.sin(t0) * (rad + wob) * 0.85);
        y.lineTo(cx + Math.cos(t1) * (rad + wob), cy + Math.sin(t1) * (rad + wob) * 0.85);
        y.stroke();
      }
    }
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.filter = 'blur(' + Math.max(0.6, W / 260).toFixed(1) + 'px)';
    x.drawImage(sw, 0, 0);
    x.filter = 'none';
    x.restore();
    clipTo(x, base);
    x.globalCompositeOperation = 'source-atop';
  }
  const dots = (n, col, rx, ry, alpha = 1) => {
    x.fillStyle = col; x.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const px = W * (0.08 + r() * 0.84), py = H * (0.08 + r() * 0.8);
      x.save(); x.translate(px, py); x.rotate(r() * Math.PI);
      x.beginPath(); x.ellipse(0, 0, rx * (0.6 + r() * 0.8), ry * (0.6 + r() * 0.8), 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    x.globalAlpha = 1;
  };
  if (b.chips) {
    /* scaglie di cioccolato: poligoni irregolari */
    x.fillStyle = b.chips;
    for (let i = 0; i < 34; i++) {
      const px = W * (0.08 + r() * 0.84), py = H * (0.1 + r() * 0.78), s = W * (0.012 + r() * 0.026);
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + s * 1.6, py + s * (r() - 0.5)); x.lineTo(px + s * (0.4 + r()), py + s * 1.2); x.closePath(); x.fill();
    }
  }
  if (b.crumbs) { dots(16, b.crumbs, W * 0.03, W * 0.022); dots(10, '#F1D9B5', W * 0.012, W * 0.008, 0.8); }
  if (b.berries) {
    for (let i = 0; i < 6; i++) {
      const px = W * (0.15 + r() * 0.7), py = H * (0.18 + r() * 0.6), rr = W * (0.026 + r() * 0.012);
      const gr = x.createRadialGradient(px - rr * 0.35, py - rr * 0.35, rr * 0.1, px, py, rr);
      gr.addColorStop(0, '#6B5A8E'); gr.addColorStop(0.5, b.berries); gr.addColorStop(1, '#140E22');
      x.fillStyle = gr; x.beginPath(); x.arc(px, py, rr, 0, Math.PI * 2); x.fill();
    }
  }
  if (b.seeds) dots(70, b.seeds, W * 0.005, W * 0.009, 0.8);
  if (b.specks) dots(60, b.specks, W * 0.006, W * 0.004, 0.55);
  if (b.beans) { dots(40, '#3B2014', W * 0.006, W * 0.004, 0.5); }
  /* un filo di luce: il gelato vero è lucido */
  x.globalCompositeOperation = 'source-atop';
  const g = x.createRadialGradient(W * 0.34, H * 0.28, 0, W * 0.34, H * 0.28, W * 0.35);
  g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  return c;
}

/* Restituisce una canvas (o img) per il gusto. size 's' o 'l'. */
export async function pallina(id, size = 's') {
  const key = id + size;
  if (cache.has(key)) return cache.get(key);
  const bases = await loadBases(size);
  const f = FM[id];
  const out = PHOTO.includes(id) ? bases[id] : paint(bases[f.ball.base], f);
  cache.set(key, out);
  return out;
}
export async function tutteLePalline(size = 's') { await Promise.all(F.map(f => pallina(f.id, size))); return Object.fromEntries(F.map(f => [f.id, cache.get(f.id + size)])); }
export const hasPhoto = id => PHOTO.includes(id);
/* panna montata: la pallina di fior di latte schiarita e un po' schiacciata, così la texture resta vera */
export async function pannaSprite() {
  if (cache.has('panna')) return cache.get('panna');
  const bases = await loadBases('s'), base = bases.fiordilatte;
  const W = base.naturalWidth, H = base.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.filter = 'brightness(1.12) saturate(.3) contrast(1.15)';
  x.drawImage(base, 0, 0);
  x.filter = 'none';
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, W, H);
  cache.set('panna', c); return c;
}
export function toDataURL(src) {
  if (src instanceof HTMLCanvasElement) return src.toDataURL('image/webp', 0.9);
  return src.src;
}
