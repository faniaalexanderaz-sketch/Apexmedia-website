/* L'orologio a muro: disegnato in SVG, lancette sull'ora vera di Alessandria. */
import { oraRoma } from './data.js';

const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

function quadrante(cx, cy, r, { numeri = true, segni = true, cerchi = false } = {}) {
  let s = '';
  if (segni) for (let i = 0; i < 60; i++) {
    const a = i * 6 * Math.PI / 180, l = i % 5 ? r * .05 : r * .1, w = i % 5 ? .8 : 2.2;
    const x1 = cx + Math.sin(a) * (r * .94), y1 = cy - Math.cos(a) * (r * .94);
    const x2 = cx + Math.sin(a) * (r * .94 - l), y2 = cy - Math.cos(a) * (r * .94 - l);
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2a1d12" stroke-width="${w}"/>`;
  }
  if (numeri) ROM.forEach((n, i) => {
    const a = i * 30 * Math.PI / 180, rr = r * .72;
    const x = cx + Math.sin(a) * rr, y = cy - Math.cos(a) * rr;
    s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Special Elite, serif" font-size="${(r * .17).toFixed(1)}" fill="#24180f">${n}</text>`;
  });
  if (cerchi) [0, 3, 6, 9].forEach((h, k) => {
    const a = h * 30 * Math.PI / 180, rr = r * 1.17;
    const x = cx + Math.sin(a) * rr, y = cy - Math.cos(a) * rr;
    s += `<g class="tappa-segno" data-tappa="${k + 1}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r * .1}" fill="none" stroke="#B3261E" stroke-width="2.4" stroke-dasharray="3 1.5" transform="rotate(${k * 47} ${x.toFixed(1)} ${y.toFixed(1)})"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Special Elite, serif" font-size="${r * .12}" fill="#E2B9A0">${k + 1}</text></g>`;
  });
  return s;
}
function lancette(cx, cy, r) {
  return `<g class="l-ore"><path d="M${cx - r * .035} ${cy + r * .1} L${cx} ${cy - r * .5} L${cx + r * .035} ${cy + r * .1}Z" fill="#1a120b"/></g>
  <g class="l-min"><path d="M${cx - r * .025} ${cy + r * .14} L${cx} ${cy - r * .78} L${cx + r * .025} ${cy + r * .14}Z" fill="#1a120b"/></g>
  <g class="l-sec"><line x1="${cx}" y1="${cy + r * .18}" x2="${cx}" y2="${cy - r * .84}" stroke="#9E2A1E" stroke-width="${Math.max(.8, r * .012)}"/></g>
  <circle cx="${cx}" cy="${cy}" r="${r * .045}" fill="#8a6a3a" stroke="#1a120b" stroke-width="1"/>`;
}

/* Orologio grande del primo piano */
export function orologioGrande() {
  const cx = 200, cy = 205, r = 140;
  return `<svg class="orologio-svg" viewBox="0 0 400 640" role="img" aria-label="Orologio a muro con l'ora di Alessandria">
  <defs>
    <radialGradient id="og-face" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#efe1c0"/><stop offset=".75" stop-color="#d8c296"/><stop offset="1" stop-color="#a88c5f"/></radialGradient>
    <linearGradient id="og-wood" x1="0" x2="1"><stop offset="0" stop-color="#2a1a10"/><stop offset=".25" stop-color="#5a3820"/><stop offset=".55" stop-color="#3f2716"/><stop offset="1" stop-color="#1f130b"/></linearGradient>
    <radialGradient id="og-bob" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f3d98f"/><stop offset=".6" stop-color="#b38a3a"/><stop offset="1" stop-color="#5c4218"/></radialGradient>
  </defs>
  <path d="M40 210 Q40 30 200 30 Q360 30 360 210 L360 600 Q360 620 340 620 L60 620 Q40 620 40 600Z" fill="url(#og-wood)" stroke="#120b06" stroke-width="3"/>
  <path d="M28 120 Q200 -14 372 120" fill="none" stroke="#2d1c10" stroke-width="16" stroke-linecap="round"/>
  <circle cx="${cx}" cy="${cy}" r="${r + 18}" fill="#24170d" stroke="#8a6a3a" stroke-width="3"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#og-face)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3a2614" stroke-width="2"/>
  ${quadrante(cx, cy, r, { cerchi: true })}
  <text x="${cx}" y="${cy + r * .36}" text-anchor="middle" font-family="Special Elite, serif" font-size="12" fill="#5a4126" letter-spacing="3">STANZA 17</text>
  ${lancette(cx, cy, r)}
  <rect x="110" y="390" width="180" height="200" rx="8" fill="#120b06" stroke="#8a6a3a" stroke-width="2"/>
  <rect x="118" y="398" width="164" height="184" rx="5" fill="#1b130c" opacity=".9"/>
  <g class="pendolo"><line x1="200" y1="392" x2="200" y2="530" stroke="#b38a3a" stroke-width="3"/><circle cx="200" cy="540" r="26" fill="url(#og-bob)" stroke="#3a2614"/></g>
  <path d="M118 398 L170 398 L130 582 L118 582Z" fill="#fff" opacity=".05"/>
  </svg>`;
}

/* Quadrante piccolo sopra l'orologio della foto panoramica */
export function orologioPiccolo() {
  const cx = 50, cy = 50, r = 47;
  return `<svg class="orologio-mini" viewBox="0 0 100 100" aria-hidden="true">
  <defs><radialGradient id="om-face" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#cdb890"/><stop offset=".8" stop-color="#b59d73"/><stop offset="1" stop-color="#7d6544"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#om-face)"/>
  ${quadrante(cx, cy, r, { segni: true })}
  ${lancette(cx, cy, r)}
  </svg>`;
}

/* Muove le lancette di tutti gli orologi nel contenitore. */
export function avviaOrologi(root = document) {
  const tick = () => {
    const { h, m, s } = oraRoma();
    const ms = (Date.now() % 1000) / 1000;
    const sec = s + ms;
    root.querySelectorAll('.l-ore').forEach(e => set(e, (h % 12) * 30 + m * .5 + s / 120));
    root.querySelectorAll('.l-min').forEach(e => set(e, m * 6 + sec * .1));
    root.querySelectorAll('.l-sec').forEach(e => set(e, Math.floor(s) * 6 + (ms < .12 ? -6 + ms / .12 * 6 : 0)));
  };
  const set = (e, deg) => {
    const svg = e.ownerSVGElement; const vb = svg.viewBox.baseVal;
    const big = vb.width === 400; const cx = big ? 200 : 50, cy = big ? 205 : 50;
    e.setAttribute('transform', `rotate(${deg.toFixed(2)} ${cx} ${cy})`);
  };
  tick();
  let raf, last = 0;
  const loop = t => { if (t - last > 90) { tick(); last = t; } raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}
