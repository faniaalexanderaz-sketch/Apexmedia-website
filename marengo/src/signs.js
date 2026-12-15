/* Cartelli stradali disegnati nel codice (forme e colori del Codice della strada, disegni originali).
   - drawSign(kind) -> <canvas> usato come texture 3D e come faccia del pannello.
   - PICTO[s] -> SVG dei segnali del quiz. */
import { SCUOLA } from './data.js';

export const C = {
  blu: '#0B4EA2', rosso: '#C8102E', giallo: '#F6C400', bianco: '#F7F6F1', nero: '#16171A',
  albicocca: '#F2A46B', rosa: '#D9A6A4', sera: '#26355C', asfalto: '#26272B'
};
const F = 'Overpass, "Overpass Fallback", system-ui, sans-serif';
const FM = '"Overpass Mono", ui-monospace, monospace';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fit(ctx, txt, x, y, maxW, weight, size, family = F, align = 'center') {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${family}`; s -= 2; } while (ctx.measureText(txt).width > maxW && s > 8);
  ctx.textAlign = align; ctx.fillText(txt, x, y);
}
function tri(ctx, cx, cy, side, down = false) {
  const h = side * Math.sqrt(3) / 2, k = down ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy - k * h * 2 / 3);
  ctx.lineTo(cx + side / 2, cy + k * h / 3);
  ctx.lineTo(cx - side / 2, cy + k * h / 3);
  ctx.closePath();
}
function plate(ctx, x, y, w, h, lines) {
  ctx.fillStyle = C.bianco; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = C.nero; rr(ctx, x + 14, y + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.fillStyle = C.nero; ctx.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((l, i) => fit(ctx, l.t, x + w / 2, y + h * (i + 1) / (n + 1) + (n === 1 ? 4 : 0), w - 80, l.w || 900, l.s || 64, l.m ? FM : F));
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* pittogrammi */
function wheel(ctx, cx, cy, r, col) {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = r * 0.2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = r * 0.17; ctx.lineCap = 'round';
  [[-1, -0.1], [1, -0.1], [0, 1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * r * 0.92, cy + dy * r * 0.92); ctx.stroke(); });
}
function person(ctx, x, y, s, col) {
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(x, y - s * 0.78, s * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = s * 0.14;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.6); ctx.lineTo(x - s * 0.02, y - s * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.02, y - s * 0.14); ctx.lineTo(x - s * 0.2, y + s * 0.2); ctx.moveTo(x - s * 0.02, y - s * 0.14); ctx.lineTo(x + s * 0.16, y + s * 0.2); ctx.stroke();
  ctx.lineWidth = s * 0.11;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.5); ctx.lineTo(x + s * 0.22, y - s * 0.24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.5); ctx.lineTo(x - s * 0.2, y - s * 0.28); ctx.stroke();
}

const DRAW = {
  /* Preavviso blu: tre corsie, tre patenti */
  patenti(c) {
    const W = 1200, H = 820, ctx = c.getContext('2d');
    ctx.fillStyle = C.blu; rr(ctx, 0, 0, W, H, 36); ctx.fill();
    ctx.strokeStyle = C.bianco; ctx.lineWidth = 14; rr(ctx, 22, 22, W - 44, H - 44, 24); ctx.stroke();
    ctx.fillStyle = C.bianco; ctx.textBaseline = 'alphabetic';
    fit(ctx, 'PATENTI', W / 2, 168, W - 160, 900, 128);
    const cols = [['B', '750 €'], ['A1·A2·A', '650 €'], ['AM', '350 €']];
    cols.forEach(([t, p], i) => {
      const x = 230 + i * 370;
      ctx.fillStyle = C.bianco;
      ctx.beginPath(); ctx.moveTo(x, 250); ctx.lineTo(x + 62, 330); ctx.lineTo(x + 24, 330); ctx.lineTo(x + 24, 470); ctx.lineTo(x - 24, 470); ctx.lineTo(x - 24, 330); ctx.lineTo(x - 62, 330); ctx.closePath(); ctx.fill();
      fit(ctx, t, x, 590, 330, 900, 104);
      fit(ctx, p, x, 690, 320, 700, 64, FM);
    });
    ctx.fillStyle = 'rgba(247,246,241,.85)'; fit(ctx, '+ RECUPERO PUNTI 180 €', W / 2, 776, W - 200, 800, 40);
  },
  /* Cartello giallo da cantiere: la strada è in costruzione */
  strada(c) {
    const W = 1200, H = 860, ctx = c.getContext('2d');
    ctx.fillStyle = C.giallo; rr(ctx, 0, 0, W, H, 30); ctx.fill();
    ctx.strokeStyle = C.nero; ctx.lineWidth = 16; rr(ctx, 26, 26, W - 52, H - 52, 20); ctx.stroke();
    ctx.fillStyle = C.nero; ctx.textBaseline = 'alphabetic';
    fit(ctx, 'LA STRADA', W / 2, 170, W - 200, 900, 120);
    fit(ctx, 'PER LA PATENTE', W / 2, 280, W - 200, 900, 96);
    // strada a serpentina con 7 tappe
    ctx.lineWidth = 70; ctx.lineCap = 'round'; ctx.strokeStyle = C.nero;
    ctx.beginPath(); ctx.moveTo(160, 700); ctx.bezierCurveTo(420, 700, 330, 420, 600, 470); ctx.bezierCurveTo(880, 520, 760, 720, 1040, 640); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = C.giallo; ctx.setLineDash([26, 22]);
    ctx.beginPath(); ctx.moveTo(160, 700); ctx.bezierCurveTo(420, 700, 330, 420, 600, 470); ctx.bezierCurveTo(880, 520, 760, 720, 1040, 640); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.nero; fit(ctx, '7 TAPPE', W / 2, 800, W, 900, 56, FM);
  },
  /* Pericolo "scuola di guida" (libro) + pannello integrativo con l'orario */
  orari(c) {
    const W = 900, H = 1260, ctx = c.getContext('2d');
    ctx.fillStyle = C.bianco; tri(ctx, W / 2, 470, 860); ctx.fill();
    ctx.strokeStyle = C.rosso; ctx.lineWidth = 78; ctx.lineJoin = 'round'; tri(ctx, W / 2, 470, 760); ctx.stroke();
    // libro aperto
    ctx.fillStyle = C.nero;
    ctx.beginPath(); ctx.moveTo(450, 560); ctx.quadraticCurveTo(370, 500, 270, 520); ctx.lineTo(270, 360); ctx.quadraticCurveTo(370, 340, 440, 395); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(460, 560); ctx.quadraticCurveTo(540, 500, 630, 520); ctx.lineTo(630, 360); ctx.quadraticCurveTo(540, 340, 470, 395); ctx.closePath(); ctx.fill();
    plate(ctx, 60, 860, W - 120, 380, [{ t: 'TEORIA', s: 96 }, { t: '18:00–19:30', s: 92, m: true, w: 700 }, { t: 'LUN–VEN', s: 64 }]);
  },
  /* Quadrato blu di servizio: il volante */
  istruttori(c) {
    const W = 900, H = 1200, ctx = c.getContext('2d');
    ctx.fillStyle = C.blu; rr(ctx, 0, 0, W, 860, 40); ctx.fill();
    ctx.strokeStyle = C.bianco; ctx.lineWidth = 14; rr(ctx, 24, 24, W - 48, 812, 28); ctx.stroke();
    ctx.fillStyle = C.bianco; rr(ctx, 150, 110, 600, 600, 40); ctx.fill();
    wheel(ctx, 450, 410, 210, C.nero);
    plate(ctx, 40, 880, W - 80, 300, [{ t: 'ISTRUTTORI', s: 104 }, { t: 'GIANNI · SARA · LUCA', s: 58, w: 800 }]);
  },
  /* Quadrato blu con triangolo bianco: adulto e ragazzo che camminano insieme */
  genitori(c) {
    const W = 900, H = 1200, ctx = c.getContext('2d');
    ctx.fillStyle = C.blu; rr(ctx, 0, 0, W, 860, 40); ctx.fill();
    ctx.strokeStyle = C.bianco; ctx.lineWidth = 14; rr(ctx, 24, 24, W - 48, 812, 28); ctx.stroke();
    ctx.fillStyle = C.bianco; tri(ctx, 450, 470, 720); ctx.fill();
    person(ctx, 380, 600, 330, C.nero);
    person(ctx, 520, 610, 230, C.nero);
    plate(ctx, 40, 880, W - 80, 300, [{ t: 'PER I', s: 70 }, { t: 'GENITORI', s: 112 }]);
  },
  /* Inizio centro abitato */
  dove(c) {
    const W = 1400, H = 700, ctx = c.getContext('2d');
    ctx.fillStyle = C.bianco; rr(ctx, 0, 0, W, H, 30); ctx.fill();
    ctx.strokeStyle = C.nero; ctx.lineWidth = 22; rr(ctx, 30, 30, W - 60, H - 60, 18); ctx.stroke();
    ctx.fillStyle = C.nero; ctx.textBaseline = 'alphabetic';
    fit(ctx, 'ALESSANDRIA', W / 2, 330, W - 180, 900, 190);
    ctx.fillRect(140, 400, W - 280, 8);
    fit(ctx, 'SPALTO MARENGO 52', W / 2, 520, W - 200, 800, 92);
    fit(ctx, 'AUTOSCUOLA MARENGO', W / 2, 610, W - 260, 600, 54, FM);
  },
  /* Pericolo: incrocio */
  quiz(c) {
    const W = 900, H = 1260, ctx = c.getContext('2d');
    ctx.fillStyle = C.bianco; tri(ctx, W / 2, 470, 860); ctx.fill();
    ctx.strokeStyle = C.rosso; ctx.lineWidth = 78; ctx.lineJoin = 'round'; tri(ctx, W / 2, 470, 760); ctx.stroke();
    ctx.fillStyle = C.nero; ctx.fillRect(420, 290, 60, 300); ctx.fillRect(320, 410, 260, 60);
    plate(ctx, 60, 860, W - 120, 380, [{ t: 'QUIZ', s: 120 }, { t: 'VERO O FALSO?', s: 72 }, { t: '10 DOMANDE · 4:00', s: 52, m: true, w: 700 }]);
  },
  /* Striscione d'arrivo a scacchi */
  arrivo(c) {
    const W = 1600, H = 560, ctx = c.getContext('2d');
    ctx.fillStyle = C.bianco; ctx.fillRect(0, 0, W, H);
    const s = 70;
    for (let y = 0; y < 2; y++) for (let x = 0; x < W / s; x++) {
      ctx.fillStyle = (x + y) % 2 ? C.nero : C.bianco;
      ctx.fillRect(x * s, y * s, s, s); ctx.fillRect(x * s, H - (y + 1) * s, s, s);
    }
    ctx.fillStyle = C.nero; ctx.textBaseline = 'alphabetic';
    fit(ctx, 'ARRIVO', W / 2, 330, W - 200, 900, 210);
    ctx.fillStyle = C.rosso; fit(ctx, 'ISCRIVITI QUI', W / 2, 400, W - 300, 800, 58, FM);
  },
  apex(c) {
    const W = 1600, H = 800, ctx = c.getContext('2d');
    ctx.fillStyle = C.sera; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.albicocca; ctx.fillRect(0, H - 40, W, 40);
    ctx.fillStyle = C.bianco; ctx.textBaseline = 'alphabetic';
    fit(ctx, 'QUESTO SITO SI GUIDA.', 90, 250, W - 180, 900, 120, F, 'left');
    ctx.fillStyle = C.albicocca;
    fit(ctx, 'Lo facciamo anche per la tua autoscuola.', 90, 360, W - 180, 600, 70, F, 'left');
    ctx.fillStyle = C.bianco; rr(ctx, 90, 470, 760, 150, 75); ctx.fill();
    ctx.fillStyle = C.sera; fit(ctx, 'Demo · Apex Media', 470, 570, 640, 900, 72);
    ctx.fillStyle = C.bianco; fit(ctx, 'infoapex.eu', W - 90, 570, 600, 700, 64, FM, 'right');
  },
  vero(c) { arrow(c, 'VERO', -1); },
  falso(c) { arrow(c, 'FALSO', 1); },
  scuola(c) {
    const W = 1200, H = 600, ctx = c.getContext('2d');
    ctx.fillStyle = C.blu; rr(ctx, 0, 0, W, H, 30); ctx.fill();
    ctx.strokeStyle = C.bianco; ctx.lineWidth = 12; rr(ctx, 20, 20, W - 40, H - 40, 20); ctx.stroke();
    ctx.fillStyle = C.bianco; ctx.textBaseline = 'alphabetic';
    fit(ctx, 'AUTOSCUOLA', W / 2, 230, W - 160, 900, 130);
    fit(ctx, 'MARENGO', W / 2, 380, W - 160, 900, 150);
    fit(ctx, `ALESSANDRIA · DAL ${SCUOLA.dal}`, W / 2, 500, W - 200, 600, 52, FM);
  }
};
function arrow(c, word, dir) {
  const W = 1100, H = 360, ctx = c.getContext('2d');
  ctx.save(); if (dir < 0) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.fillStyle = C.blu;
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(W - 190, 20); ctx.lineTo(W, H / 2); ctx.lineTo(W - 190, H - 20); ctx.lineTo(0, H - 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.bianco; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(22, 40); ctx.lineTo(W - 200, 40); ctx.lineTo(W - 34, H / 2); ctx.lineTo(W - 200, H - 40); ctx.lineTo(22, H - 40); ctx.closePath(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = C.bianco; ctx.textBaseline = 'middle';
  fit(ctx, word, dir < 0 ? W / 2 + 70 : W / 2 - 70, H / 2 + 10, W - 340, 900, 190);
}

export const SIZES = {
  patenti: [1200, 820], strada: [1200, 860], orari: [900, 1260], istruttori: [900, 1200], genitori: [900, 1200],
  dove: [1400, 700], quiz: [900, 1260], arrivo: [1600, 560], apex: [1600, 800], vero: [1100, 360], falso: [1100, 360], scuola: [1200, 600]
};
const cache = {};
export function drawSign(kind) {
  if (cache[kind]) return cache[kind];
  const [w, h] = SIZES[kind];
  const c = canvas(w, h);
  DRAW[kind](c);
  cache[kind] = c;
  return c;
}
export function signURL(kind) { const c = drawSign(kind); return c._url || (c._url = c.toDataURL('image/png')); }

/* Segnali del quiz (SVG). Disegni originali con forme e colori del Codice. */
export const PICTO = {
  precedenza: '<svg viewBox="0 0 100 100"><path d="M6 12h88L50 90Z" fill="#fff" stroke="#C8102E" stroke-width="9" stroke-linejoin="round"/></svg>',
  stop: '<svg viewBox="0 0 100 100"><path d="M30 4h40l26 26v40L70 96H30L4 70V30Z" fill="#C8102E" stroke="#fff" stroke-width="3"/><text x="50" y="61" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-weight="900" font-size="29" fill="#fff">STOP</text></svg>',
  senso: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#C8102E"/><rect x="20" y="41" width="60" height="18" fill="#fff"/></svg>',
  sosta: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#0B4EA2" stroke="#C8102E" stroke-width="10"/><path d="M22 22 78 78" stroke="#C8102E" stroke-width="10"/></svg>',
  pericolo: '<svg viewBox="0 0 100 100"><path d="M50 8 94 88H6Z" fill="#fff" stroke="#C8102E" stroke-width="9" stroke-linejoin="round"/><rect x="46" y="38" width="8" height="28" rx="2" fill="#16171A"/><circle cx="50" cy="75" r="5" fill="#16171A"/></svg>',
  striscia: '<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="12" fill="#3A3B3F"/><rect x="47" y="0" width="6" height="100" fill="#fff"/><rect x="8" y="0" width="3" height="100" fill="#fff"/><rect x="89" y="0" width="3" height="100" fill="#fff"/><path d="M22 60h14v22H22zM64 22h14v22H64z" fill="#F6C400"/></svg>',
  semaforo: '<svg viewBox="0 0 100 100"><rect x="30" y="4" width="40" height="92" rx="10" fill="#16171A"/><circle cx="50" cy="24" r="10" fill="#5a2a2a"/><circle cx="50" cy="50" r="10" fill="#F6C400"/><circle cx="50" cy="76" r="10" fill="#244a33"/></svg>',
  incrocio: '<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="12" fill="#E9E6DC"/><rect x="36" y="0" width="28" height="100" fill="#3A3B3F"/><rect x="0" y="36" width="100" height="28" fill="#3A3B3F"/><rect x="40" y="70" width="12" height="20" rx="3" fill="#F6C400"/><rect x="72" y="40" width="20" height="12" rx="3" fill="#0B4EA2"/></svg>',
  cintura: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#0B4EA2"/><circle cx="50" cy="28" r="8" fill="#fff"/><path d="M36 82V52q0-12 14-12t14 12v30Z" fill="#fff"/><path d="M38 44 64 76" stroke="#C8102E" stroke-width="7" stroke-linecap="round"/></svg>',
  pioggia: '<svg viewBox="0 0 100 100"><path d="M50 8 94 88H6Z" fill="#fff" stroke="#C8102E" stroke-width="9" stroke-linejoin="round"/><rect x="38" y="44" width="24" height="14" rx="4" fill="#16171A"/><circle cx="43" cy="60" r="3.5" fill="#16171A"/><circle cx="57" cy="60" r="3.5" fill="#16171A"/><path d="M34 74q5-6 10 0t10 0 10 0M30 66q4-4 8 0" stroke="#16171A" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>'
};
/* Rasterizza un pittogramma SVG su canvas (per il cartello 3D della domanda). */
export function pictoCanvas(key, size = 512) {
  return new Promise(res => {
    const c = canvas(size, size), img = new Image();
    img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, size, size); res(c); };
    img.onerror = () => res(c);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PICTO[key].replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" `));
  });
}
