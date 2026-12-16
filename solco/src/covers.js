/* Copertine originali disegnate nel codice (canvas): solo forme astratte e tipografia,
   nei quattro colori del negozio come una serigrafia a quattro passaggi. */
import { rng, genere } from './data.js';

export const COL = { cartone: '#C9B79C', nero: '#111110', busta: '#EFEBE3', arancio: '#D9622B', kraft: '#A8977C', fumo: '#3A3833' };
const PAIRS = [
  ['busta', 'nero', 'arancio'], ['nero', 'busta', 'arancio'], ['arancio', 'nero', 'busta'], ['cartone', 'nero', 'arancio'],
  ['nero', 'arancio', 'cartone'], ['busta', 'arancio', 'nero'], ['cartone', 'busta', 'nero'], ['fumo', 'cartone', 'arancio'],
];
const cache = new Map();
const SIZE = 480;

export function coverURL(d) {
  if (cache.has(d.id)) return cache.get(d.id);
  const cv = drawCover(d, SIZE);
  const url = cv.toDataURL('image/jpeg', 0.86);
  cache.set(d.id, url);
  return url;
}

export function drawCover(d, S = SIZE) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d');
  const r = rng(d.seed);
  const [bg, fg, ac] = PAIRS[Math.floor(r() * PAIRS.length)].map(k => COL[k]);
  c.fillStyle = bg; c.fillRect(0, 0, S, S);
  const style = (d.seed >>> 3) % 9;
  const u = S / 100;
  c.save();
  STYLES[style](c, S, u, r, fg, ac, bg, d);
  c.restore();
  credits(c, S, u, r, fg, bg, d, style);
  wear(c, S, u, r);
  return cv;
}

const GRO = w => `900 ${w}px "Darker Grotesque", sans-serif`;
const MONO = (w, b) => `${b ? 700 : 400} ${w}px "Space Mono", monospace`;

const STYLES = [
  // 0 · sole spostato e orizzonte
  (c, S, u, r, fg, ac) => {
    const cx = S * (0.3 + r() * 0.4), cy = S * (0.35 + r() * 0.2), R = S * (0.2 + r() * 0.12);
    c.fillStyle = ac; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
    c.fillStyle = fg; const h = S * 0.58; c.fillRect(0, h, S, S - h);
    c.fillStyle = ac; for (let i = 0; i < 7; i++) { const y = h + 6 * u + i * i * 1.1 * u; c.fillRect(0, y, S, Math.max(1, (7 - i) * 0.35 * u)); }
  },
  // 1 · cerchi concentrici fuori centro (il solco)
  (c, S, u, r, fg, ac) => {
    const cx = S * (r() < 0.5 ? 0.05 : 0.95), cy = S * (0.4 + r() * 0.5);
    c.lineWidth = 1.6 * u;
    for (let i = 0; i < 26; i++) { c.strokeStyle = i % 5 === 0 ? ac : fg; c.beginPath(); c.arc(cx, cy, 6 * u + i * 3.6 * u, 0, Math.PI * 2); c.stroke(); }
  },
  // 2 · titolo enorme tagliato dal bordo
  (c, S, u, r, fg, ac, bg, d) => {
    const w = d.titolo.split(/\s+/).sort((a, b) => b.length - a.length)[0].toUpperCase();
    c.fillStyle = ac; c.fillRect(0, S * 0.62, S, S * 0.38);
    c.fillStyle = fg; c.font = GRO(Math.min(S * 0.62, (S * 1.5) / Math.max(3, w.length) * 1.4));
    c.textBaseline = 'alphabetic'; c.fillText(w, -2 * u, S * 0.78);
  },
  // 3 · bande diagonali
  (c, S, u, r, fg, ac) => {
    c.translate(S / 2, S / 2); c.rotate((r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.4));
    const n = 5 + Math.floor(r() * 5), bw = S * 1.6 / (n * 2);
    for (let i = 0; i < n; i++) { c.fillStyle = i === Math.floor(n / 2) ? ac : fg; c.fillRect(-S, -S * 0.8 + i * bw * 2, S * 2, bw); }
  },
  // 4 · retino a punti che sfuma
  (c, S, u, r, fg, ac) => {
    const step = 4.2 * u, ox = r() * S, oy = r() * S;
    for (let y = step / 2; y < S; y += step) for (let x = step / 2; x < S; x += step) {
      const k = 1 - Math.min(1, Math.hypot(x - ox, y - oy) / (S * 0.9));
      if (k < 0.05) continue;
      c.fillStyle = k > 0.75 ? ac : fg; c.beginPath(); c.arc(x, y, step * 0.5 * k, 0, Math.PI * 2); c.fill();
    }
  },
  // 5 · blocchi svizzeri
  (c, S, u, r, fg, ac) => {
    const cols = [fg, ac, fg];
    let x = 0;
    for (let i = 0; i < 4; i++) {
      const w = S * (0.12 + r() * 0.3); const h = S * (0.25 + r() * 0.55);
      c.fillStyle = cols[i % 3]; c.fillRect(x, r() < 0.5 ? 0 : S - h, w, h); x += w + 3 * u; if (x > S) break;
    }
    c.fillStyle = ac; c.beginPath(); c.arc(S * 0.72, S * 0.62, S * 0.13, 0, Math.PI * 2); c.fill();
  },
  // 6 · quarti di cerchio a mosaico
  (c, S, u, r, fg, ac) => {
    const n = 4, t = S / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const q = Math.floor(r() * 4), col = r() < 0.18 ? ac : fg;
      if (r() < 0.2) continue;
      const cx = x * t + (q % 2) * t, cy = y * t + (q > 1 ? t : 0);
      c.save(); c.beginPath(); c.rect(x * t, y * t, t, t); c.clip();
      c.fillStyle = col; c.beginPath(); c.arc(cx, cy, t, 0, Math.PI * 2); c.fill(); c.restore();
    }
  },
  // 7 · onde (forma d'onda)
  (c, S, u, r, fg, ac) => {
    const lines = 18, f = 1 + r() * 3, ph = r() * 6;
    c.lineWidth = 1.4 * u;
    for (let i = 0; i < lines; i++) {
      c.strokeStyle = i === 9 ? ac : fg; c.beginPath();
      for (let x = 0; x <= S; x += 4) {
        const env = Math.sin((x / S) * Math.PI);
        const y = S * 0.18 + i * S * 0.036 + Math.sin(x / S * Math.PI * 2 * f + ph + i * 0.35) * env * 9 * u;
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
  },
  // 8 · iniziali giganti sovrapposte
  (c, S, u, r, fg, ac, bg, d) => {
    const ini = d.artista.replace(/^(The|I|Le|Il|La|Gli)\s+/i, '').split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase();
    c.font = GRO(S * 0.95); c.textBaseline = 'alphabetic';
    c.globalAlpha = 1; c.fillStyle = ac; c.fillText(ini, -4 * u, S * 0.86);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = fg; c.fillText(ini, 4 * u, S * 0.9);
    c.globalCompositeOperation = 'source-over';
  },
];

function credits(c, S, u, r, fg, bg, d, style) {
  const pos = r();
  const pad = 6 * u;
  c.textBaseline = 'top';
  // l'artista in grande, il titolo in mono: come un'etichetta serigrafata
  const big = style === 2 || style === 8 ? 6.5 * u : 9.5 * u;
  c.font = GRO(big);
  const txt = d.artista.toUpperCase();
  let w = c.measureText(txt).width; const max = S - pad * 2;
  if (w > max) { c.font = GRO(big * max / w); w = max; }
  const y = pos < 0.5 ? pad - 1.5 * u : S - pad - big * 1.25 - 5 * u;
  // fondino per leggere sempre
  c.fillStyle = fg; c.fillText(txt, pad, y);
  c.font = MONO(2.6 * u, true); c.fillStyle = fg;
  c.fillText(d.titolo.toUpperCase().slice(0, 34), pad, y + big * 0.95);
  c.font = MONO(2.2 * u); c.textAlign = 'right';
  c.fillText(`${d.etichetta.toUpperCase()} · ${d.anno}`, S - pad, pos < 0.5 ? S - pad - 2.4 * u : pad);
  c.textAlign = 'left';
}

/* consumo: anello del disco, angoli schiariti, grana della carta */
function wear(c, S, u, r) {
  c.save();
  c.globalAlpha = 0.07 + r() * 0.09; c.strokeStyle = '#fff'; c.lineWidth = 2.2 * u;
  c.beginPath(); c.arc(S / 2 + (r() - 0.5) * 3 * u, S / 2 + (r() - 0.5) * 3 * u, S * 0.455, 0, Math.PI * 2); c.stroke();
  c.globalAlpha = 0.05; c.lineWidth = 9 * u; c.beginPath(); c.arc(S / 2, S / 2, S * 0.42, r() * 6, r() * 6 + 2); c.stroke();
  c.restore();
  const img = c.getImageData(0, 0, S, S), p = img.data;
  for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - 0.5) * 16; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  c.putImageData(img, 0, 0);
  const g = c.createRadialGradient(S / 2, S / 2, S * 0.45, S / 2, S / 2, S * 0.75);
  g.addColorStop(0, 'rgba(239,235,227,0)'); g.addColorStop(1, 'rgba(239,235,227,0.16)');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
}

/* il vinile: solchi, riflesso, etichetta col colore della copertina */
export function drawVinyl(d, S = 520) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d'), R = S / 2, r = rng(d.seed + 7);
  c.translate(R, R);
  c.fillStyle = COL.nero; c.beginPath(); c.arc(0, 0, R - 1, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 90; i++) {
    const rr = R * 0.36 + (R * 0.6) * (i / 90);
    c.strokeStyle = `rgba(255,255,255,${0.025 + (i % 9 === 0 ? 0.05 : r() * 0.03)})`; c.lineWidth = 1;
    c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.stroke();
  }
  // tracce separate
  c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 2.5;
  [0.5, 0.63, 0.77].forEach(k => { c.beginPath(); c.arc(0, 0, R * k, 0, Math.PI * 2); c.stroke(); });
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R - 3, 0, Math.PI * 2); c.stroke();
  // etichetta
  const lab = [COL.arancio, COL.busta, COL.cartone][d.seed % 3];
  c.fillStyle = lab; c.beginPath(); c.arc(0, 0, R * 0.33, 0, Math.PI * 2); c.fill();
  c.fillStyle = lab === COL.arancio ? COL.nero : COL.nero; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = GRO(R * 0.11); c.fillText(d.etichetta.toUpperCase(), 0, -R * 0.17);
  c.font = MONO(R * 0.045, true); c.fillText(d.artista.toUpperCase().slice(0, 26), 0, R * 0.1);
  c.font = MONO(R * 0.04); c.fillText(d.titolo.slice(0, 30), 0, R * 0.17);
  c.fillText(`LATO ${d.lato} · 33⅓ · ${d.anno}`, 0, R * 0.24);
  c.strokeStyle = 'rgba(17,17,16,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-R * 0.25, -R * 0.06); c.lineTo(R * 0.25, -R * 0.06); c.stroke();
  c.fillStyle = '#0b0b0a'; c.beginPath(); c.arc(0, 0, R * 0.022, 0, Math.PI * 2); c.fill();
  return cv;
}

/* retro della copertina, per la cassetta e la scheda */
export function genreLabel(id) { return genere(id).nome; }
