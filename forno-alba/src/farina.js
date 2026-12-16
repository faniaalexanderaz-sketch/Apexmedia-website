// Farina che cade e si posa sui titoli. Ogni lettera viene ridisegnata in un canvas
// nascosto per sapere dov'è il "bordo superiore" dell'inchiostro, colonna per colonna:
// i granelli si fermano lì e fanno un velo sottile. Poi l'animazione si ferma.

const SOPRA = 90; // spazio sopra il titolo da cui cade la farina

function mappaAltezze(el, w, h) {
  const r0 = el.getBoundingClientRect();
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  c.fillStyle = '#000';
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let nodo;
  while ((nodo = walker.nextNode())) {
    const st = getComputedStyle(nodo.parentElement);
    c.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    const m = c.measureText('Hg');
    const asc = m.fontBoundingBoxAscent || parseFloat(st.fontSize) * 0.8;
    const disc = m.fontBoundingBoxDescent || parseFloat(st.fontSize) * 0.2;
    const testo = nodo.textContent;
    for (let k = 0; k < testo.length; k++) {
      if (testo[k] === ' ') continue;
      range.setStart(nodo, k); range.setEnd(nodo, k + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const base = r.top + (r.height * asc) / (asc + disc);
      c.fillText(testo[k], r.left - r0.left, base - r0.top + SOPRA);
    }
  }
  const dati = c.getImageData(0, 0, w, h).data;
  const alt = new Float32Array(w).fill(Infinity);
  for (let x = 0; x < w; x++) {
    for (let y = SOPRA - 10; y < h; y++) {
      if (dati[(y * w + x) * 4 + 3] > 120) { alt[x] = y; break; }
    }
  }
  return alt;
}

export function farinaSu(el, { scura = true } = {}) {
  if (el.dataset.farinaFatta) return;
  el.dataset.farinaFatta = '1';
  const r = el.getBoundingClientRect();
  const w = Math.ceil(r.width), h = Math.ceil(r.height) + SOPRA;
  if (w < 20) return;
  const alt = mappaAltezze(el, w, h);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const cv = document.createElement('canvas');
  cv.className = 'farina-cv';
  cv.width = w * dpr; cv.height = h * dpr;
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.top = -SOPRA + 'px';
  cv.setAttribute('aria-hidden', 'true');
  el.appendChild(cv);
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);
  const pila = new Float32Array(w);
  const colore = scura ? '243,238,228' : '255,253,248';
  const ombra = scura ? null : 'rgba(138,90,50,.45)';

  const N = Math.min(900, Math.round(w * 1.3));
  const gr = [];
  for (let i = 0; i < N; i++) {
    gr.push({
      x: Math.random() * w, y: -Math.random() * SOPRA * 2.2, vy: 0.2 + Math.random() * 0.6,
      s: 0.6 + Math.random() * 1.3, a: 0.5 + Math.random() * 0.5, f: Math.random() * 6.28, fermo: false, via: false,
    });
  }
  const posati = [];
  const t0 = performance.now();
  let raf;
  const passo = (now) => {
    const t = now - t0;
    c.clearRect(0, 0, w, h);
    c.shadowColor = ombra || 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = ombra ? 0.6 : 0;
    // granelli già posati
    for (const p of posati) { c.fillStyle = `rgba(${colore},${p.a})`; c.fillRect(p.x, p.y, p.s, p.s * 0.8); }
    let vivi = 0;
    for (const p of gr) {
      if (p.fermo || p.via) continue;
      vivi++;
      p.vy = Math.min(p.vy + 0.035, 2.4);
      p.y += p.vy;
      p.x += Math.sin(t / 380 + p.f) * 0.25;
      const xi = Math.max(0, Math.min(w - 1, p.x | 0));
      const tetto = alt[xi] - pila[xi];
      if (p.y + p.s >= tetto && alt[xi] !== Infinity) {
        p.y = tetto - p.s; p.fermo = true;
        if (Math.random() < 0.82) {
          posati.push(p);
          for (let d = -1; d <= 1; d++) { const k = xi + d; if (k >= 0 && k < w) pila[k] += d ? 0.18 : 0.42; }
        }
        continue;
      }
      if (p.y > h) { p.via = true; continue; }
      c.fillStyle = `rgba(${colore},${p.a * 0.85})`;
      c.fillRect(p.x, p.y, p.s, p.s);
    }
    if (vivi && t < 7000) raf = requestAnimationFrame(passo);
    else { // fine: restano solo i granelli posati
      c.clearRect(0, 0, w, h);
      for (const p of posati) { c.fillStyle = `rgba(${colore},${p.a})`; c.fillRect(p.x, p.y, p.s, p.s * 0.8); }
    }
  };
  raf = requestAnimationFrame(passo);
  return () => cancelAnimationFrame(raf);
}

/** Toglie la farina (al ridimensionamento): verrà rifatta quando il titolo torna visibile. */
export function soffia() {
  document.querySelectorAll('.farina-cv').forEach((c) => c.remove());
  document.querySelectorAll('[data-farina-fatta]').forEach((e) => delete e.dataset.farinaFatta);
}
