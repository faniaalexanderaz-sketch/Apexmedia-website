/* Provalo sulla pelle: il flash viene proiettato sulla foto ritagliata di un braccio o di una schiena.
   In WebGL il disegno segue la forma del corpo: la sezione di braccio e schiena viene letta dalla
   trasparenza della foto e trattata come un cilindro (il disegno si stringe verso i bordi e sbiadisce),
   poi le luci della pelle lo spostano di poco e l'inchiostro viene moltiplicato sulla pelle. */
import { gsap } from 'gsap';
import { FLASH, byId, price, hours, hoursTxt, eur, esc } from './data.js';
import { openBooking } from './booking.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const VIEWS = {
  braccio: { src: 'pelle-braccio', axis: 0, curv: 1, cmW: 46, pos: [0.34, 0.5], zone: p => p[0] > 0.6 ? ['Mano', 1.3] : ['Avambraccio', 1] },
  schiena: { src: 'pelle-schiena', axis: 1, curv: 0.55, cmW: 50, pos: [0.5, 0.42], zone: p => p[1] < 0.16 ? ['Nuca', 1.15] : p[1] > 0.8 ? ['Bassa schiena', 1.1] : Math.abs(p[0] - 0.5) > 0.13 && p[1] < 0.55 ? ['Scapola', 1] : ['Schiena', 1] }
};

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;
const FS = `precision highp float;
uniform sampler2D skin, tat, prof; uniform vec4 rect; uniform vec2 pos; uniform float size, rot, axis, curv, asp, ok; uniform vec3 bg; varying vec2 v;
float dec(vec2 c){ return (floor(c.x * 255. + .5) * 256. + floor(c.y * 255. + .5)) / 65535.; }
vec3 surf(vec2 s){
  float along = axis < .5 ? s.x : s.y, cr = axis < .5 ? s.y : s.x;
  vec4 pr = texture2D(prof, vec2(along, .5));
  float c = dec(pr.rg), r = max(dec(pr.ba), .002);
  float t = clamp((cr - c) / r, -.999, .999);
  float cc = c + mix(cr - c, asin(t) * r, curv);
  vec2 o = axis < .5 ? vec2(s.x, cc) : vec2(cc, s.y);
  return vec3(o * vec2(asp, 1.), t);
}
float lum(vec2 s){ return dot(texture2D(skin, s).rgb, vec3(.3, .59, .11)); }
void main(){
  vec2 s = (v - rect.xy) / rect.zw;
  vec4 sk = texture2D(skin, clamp(s, 0., 1.));
  if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) sk = vec4(0.);
  vec3 col = sk.rgb;
  if (ok > .5 && sk.a > .01) {
    vec3 a = surf(s), b = surf(pos);
    vec2 d = a.xy - b.xy;
    float cs = cos(-rot), sn = sin(-rot);
    d = vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs);
    float e = .025;
    vec2 g = vec2(lum(s + vec2(e, 0.)) + lum(s + vec2(e, e)) - lum(s - vec2(e, 0.)) - lum(s - vec2(e, -e)),
                  lum(s + vec2(0., e)) + lum(s + vec2(e, e)) - lum(s - vec2(0., e)) - lum(s - vec2(-e, e)));
    vec2 tu = d / size + .5 + g * .04;
    if (tu.x > 0. && tu.y > 0. && tu.x < 1. && tu.y < 1.) {
      vec4 tc = texture2D(tat, tu, .2);
      float fade = sqrt(1. - a.z * a.z);
      float k = tc.a * .96 * mix(1., fade, .7) * smoothstep(.0, .25, sk.a);
      vec3 ink = mix(tc.rgb, vec3(.05, .06, .08), .1) * .9 + .01;
      col = sk.rgb * mix(vec3(1.), ink, k);
    }
  }
  gl_FragColor = vec4(mix(bg, col, sk.a), 1.);
}`;

const S = { view: 'braccio', id: 'rondine', size: 10, rot: 0, pos: { ...{} } };
let gl, pg, U = {}, texSkin, texTat, texProf, cv, stage, ready = false, rmode = false, nogl = false;
const imgs = {}, profs = {};

function svgToCanvas(f) {
  return new Promise(res => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="512" height="512">${f.svg}</svg>`;
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(im, 0, 0, 512, 512); res(c); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

/* sezione del corpo dalla trasparenza: centro e raggio per ogni colonna (braccio) o riga (schiena) */
function profile(im, axis) {
  const W = 512, H = Math.round(512 * im.naturalHeight / im.naturalWidth);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
  const a = x.getImageData(0, 0, W, H).data, N = 256, out = new Uint8Array(N * 4);
  const enc = (v, o) => { const n = Math.round(Math.max(0, Math.min(1, v)) * 65535); out[o] = n >> 8; out[o + 1] = n & 255; };
  let prevC = 0.5, prevR = 0.002;
  for (let i = 0; i < N; i++) {
    let lo = -1, hi = -1;
    if (axis === 0) { const col = Math.min(W - 1, Math.round((i + .5) / N * W)); for (let y = 0; y < H; y++) if (a[(y * W + col) * 4 + 3] > 128) { if (lo < 0) lo = y; hi = y; } if (lo >= 0) { prevC = (lo + hi) / 2 / H; prevR = (hi - lo) / 2 / H; } }
    else { const row = Math.min(H - 1, Math.round((i + .5) / N * H)); for (let xx = 0; xx < W; xx++) if (a[(row * W + xx) * 4 + 3] > 128) { if (lo < 0) lo = xx; hi = xx; } if (lo >= 0) { prevC = (lo + hi) / 2 / W; prevR = (hi - lo) / 2 / W; } }
    enc(prevC, i * 4); enc(prevR, i * 4 + 2);
  }
  return { data: out, alpha: (u, v) => a[(Math.min(H - 1, Math.max(0, Math.round(v * H))) * W + Math.min(W - 1, Math.max(0, Math.round(u * W)))) * 4 + 3] };
}

function initGL() {
  gl = cv.getContext('webgl', { antialias: true, preserveDrawingBuffer: false });
  if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return false;
  gl.useProgram(pg);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  ['skin', 'tat', 'prof', 'rect', 'pos', 'size', 'rot', 'axis', 'curv', 'asp', 'ok', 'bg'].forEach(n => U[n] = gl.getUniformLocation(pg, n));
  const mk = (unit, filter) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR); return t; };
  texSkin = mk(0, gl.LINEAR); texTat = mk(1, gl.LINEAR_MIPMAP_LINEAR); texProf = mk(2, gl.NEAREST);
  gl.uniform1i(U.skin, 0); gl.uniform1i(U.tat, 1); gl.uniform1i(U.prof, 2);
  gl.uniform3f(U.bg, 0.118, 0.361, 0.341);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  return true;
}

let rect = [0, 0, 1, 1];
function layout() {
  const dpr = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const im = imgs[S.view]; if (!im) return;
  const ia = im.naturalWidth / im.naturalHeight, pad = 0.06, aw = w * (1 - 2 * pad), ah = h * (1 - 2 * pad);
  let rw = aw, rh = aw / ia; if (rh > ah) { rh = ah; rw = ah * ia; }
  rect = [(w - rw) / 2 / w, (h - rh) / 2 / h, rw / w, rh / h];
  if (gl) gl.viewport(0, 0, cv.width, cv.height);
  draw();
}

function draw() {
  if (nogl) return drawCss();
  if (!gl || !imgs[S.view]) return;
  const V = VIEWS[S.view], im = imgs[S.view];
  const asp = im.naturalWidth / im.naturalHeight;
  gl.uniform4f(U.rect, ...rect);
  gl.uniform2f(U.pos, S.pos[S.view][0], S.pos[S.view][1]);
  gl.uniform1f(U.size, S.size / V.cmW * asp);
  gl.uniform1f(U.rot, S.rot * Math.PI / 180);
  gl.uniform1f(U.axis, V.axis); gl.uniform1f(U.curv, V.curv); gl.uniform1f(U.asp, asp); gl.uniform1f(U.ok, ready ? 1 : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/* senza WebGL: foto e disegno sovrapposti con il CSS */
function drawCss() {
  let box = $('.sk-css', stage);
  if (!box) { box = document.createElement('div'); box.className = 'sk-css'; stage.prepend(box); cv.hidden = true; }
  const V = VIEWS[S.view], im = imgs[S.view]; if (!im) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  const L = rect[0] * w, T = rect[1] * h, W = rect[2] * w, H = rect[3] * h, sz = S.size / V.cmW * W;
  box.innerHTML = `<img src="${im.src}" alt="" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"><svg viewBox="0 0 120 120" style="left:${L + S.pos[S.view][0] * W - sz / 2}px;top:${T + S.pos[S.view][1] * H - sz / 2}px;width:${sz}px;height:${sz}px;transform:rotate(${S.rot}deg)">${byId[S.id].svg}</svg>`;
}

async function setView(v) {
  S.view = v;
  $$('.sk-views .tab').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  if (!imgs[v]) {
    const big = innerWidth > 900 && (devicePixelRatio || 1) >= 1;
    imgs[v] = await loadImg(`/assets/img/${VIEWS[v].src}-${big ? 'l' : 's'}.webp`);
    profs[v] = profile(imgs[v], VIEWS[v].axis);
  }
  if (gl) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texSkin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgs[v]);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texProf); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, profs[v].data);
  }
  layout(); quote();
}
async function setFlash(id) {
  S.id = id;
  $$('#skTray button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  if (gl) {
    const c = await svgToCanvas(byId[id]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texTat); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    ready = true;
  }
  if (!rmode && gl) { const st = { k: 0 }; gsap.fromTo(st, { k: 0 }, { k: 1, duration: .5, ease: 'power2.out', onUpdate: () => { const s0 = S.size; S.size = s0 * (0.6 + 0.4 * st.k); draw(); S.size = s0; }, onComplete: draw }); }
  else draw();
  quote();
}
function quote() {
  const f = byId[S.id], V = VIEWS[S.view], [zn, zf] = V.zone(S.pos[S.view]);
  const p = price(f.cx, S.size, zf);
  S.zone = zn;
  $('#skName').textContent = f.name;
  $('#skPrice').textContent = 'circa ' + eur(p);
  $('#skMeta').textContent = `${zn}, ${S.size} cm, inclinato di ${S.rot}°. Seduta di ${hoursTxt(hours(p))}.`;
  $('#skSizeO').textContent = S.size + ' cm'; $('#skRotO').textContent = S.rot + '°';
}

let ret = null;
export function openSkin(id) {
  const box = $('#skin'); ret = document.activeElement;
  box.hidden = false; document.body.classList.add('sk-open');
  if (!rmode) {
    gsap.fromTo(box, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .8, ease: 'expo.inOut' });
    gsap.fromTo('.sk-panel > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: .04, duration: .5, delay: .35, ease: 'power3.out' });
  }
  setView(S.view).then(() => setFlash(id || S.id));
  $('#skTitle').setAttribute('tabindex', '-1'); $('#skTitle').focus();
}
function closeSkin(after) {
  const box = $('#skin');
  const done = () => { box.hidden = true; document.body.classList.remove('sk-open'); if (after) after(); else ret?.focus?.({ preventScroll: true }); };
  if (rmode) return done();
  gsap.to(box, { clipPath: 'inset(50% 0 50% 0)', duration: .6, ease: 'expo.inOut', onComplete: done });
}

export function initSkin({ rm }) {
  rmode = rm;
  cv = $('#skCv'); stage = $('#skStage');
  S.pos = { braccio: [...VIEWS.braccio.pos], schiena: [...VIEWS.schiena.pos] };
  nogl = !initGL();
  $('#skTray').innerHTML = FLASH.map(f => `<li><button type="button" data-id="${f.id}" aria-pressed="false" aria-label="${esc(f.name)}"><svg viewBox="0 0 120 120" aria-hidden="true">${f.svg}</svg></button></li>`).join('');
  $('#skTray').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFlash(b.dataset.id); });
  $$('.sk-views .tab').forEach(b => b.addEventListener('click', () => setView(b.dataset.v)));
  $('#skSize').addEventListener('input', e => { S.size = +e.target.value; draw(); quote(); });
  $('#skRot').addEventListener('input', e => { S.rot = +e.target.value; draw(); quote(); });
  $('[data-close-skin]').addEventListener('click', () => closeSkin());
  $('#skWant').addEventListener('click', () => closeSkin(() => openBooking({ kind: 'flash', flash: S.id, size: S.size, zone: S.zone })));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#skin').hidden && !$('#bk').open) closeSkin(); });
  addEventListener('resize', () => { if (!$('#skin').hidden) layout(); });

  /* trascina il disegno sulla pelle (solo dove c'è pelle) */
  let drag = false;
  const toSkin = e => { const r = stage.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - rect[0]) / rect[2], ((e.clientY - r.top) / r.height - rect[1]) / rect[3]]; };
  const move = e => {
    const [u, v] = toSkin(e), pr = profs[S.view]; if (!pr) return;
    if (u < 0 || v < 0 || u > 1 || v > 1 || pr.alpha(u, v) < 140) return;
    S.pos[S.view] = [u, v]; draw(); quote();
  };
  stage.addEventListener('pointerdown', e => { drag = true; stage.setPointerCapture(e.pointerId); move(e); $('#skHint').classList.add('gone'); });
  stage.addEventListener('pointermove', e => { if (drag) move(e); });
  stage.addEventListener('pointerup', () => { drag = false; });
  cv.tabIndex = 0;
  cv.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-.01, 0], ArrowRight: [.01, 0], ArrowUp: [0, -.01], ArrowDown: [0, .01] }[e.key]; if (!d) return;
    e.preventDefault(); const p = S.pos[S.view], n = [p[0] + d[0], p[1] + d[1]];
    if (profs[S.view].alpha(...n) > 140) { S.pos[S.view] = n; draw(); quote(); }
  });
}
