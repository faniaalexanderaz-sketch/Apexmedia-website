/* Effetto inchiostro al passaggio del cursore sulle foto (solo desktop).
   Un solo canvas WebGL che si sposta dentro la foto sotto il cursore: la macchia
   parte dal puntatore, deforma l'immagine (displacement) e la trasforma in stencil
   inchiostro, rosso e carta. */
import { gsap } from 'gsap';

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;
const FS = `precision mediump float;
uniform sampler2D t; uniform vec2 m; uniform float pr, time, asp; varying vec2 v;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a*n(p); p *= 2.03; a *= .5; } return s; }
void main(){
  vec2 uv = v, d = uv - m; d.x *= asp;
  float nn = fbm(uv * 5. + time * .12);
  float r = length(d) + (nn - .5) * .38;
  float R = pr * 1.5;
  float blot = smoothstep(R, R - .14, r);
  float rim = smoothstep(R - .01, R - .05, r) - smoothstep(R - .05, R - .15, r);
  vec2 disp = (vec2(fbm(uv * 9. + 1.3), fbm(uv * 9. + 7.1)) - .5) * .06 * (blot + rim);
  vec3 c = texture2D(t, uv + disp).rgb;
  float l = dot(c, vec3(.299, .587, .114));
  vec3 ink = vec3(.078, .07, .063), paper = vec3(.945, .906, .827), red = vec3(.757, .153, .176);
  float s = smoothstep(.22, .55, l + (nn - .5) * .08);
  vec3 duo = mix(ink, mix(red, paper, smoothstep(.4, .7, l)), s);
  vec3 col = mix(c, duo, blot * .94);
  col = mix(col, ink, clamp(rim, 0., 1.) * .8);
  gl_FragColor = vec4(col, 1.);
}`;

export function initInk({ selector, fine, rm }) {
  if (!fine || rm) return;
  const cv = document.getElementById('inkCv');
  const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return;
  gl.useProgram(pg);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pg, n);
  const uM = U('m'), uP = U('pr'), uT = U('time'), uA = U('asp');
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  const st = { p: 0, mx: .5, my: .5, tx: .5, ty: .5 };
  let cur = null, tw = null, running = false;
  const frame = () => {
    if (!cur) { running = false; return; }
    st.mx += (st.tx - st.mx) * .12; st.my += (st.ty - st.my) * .12;
    gl.uniform2f(uM, st.mx, st.my); gl.uniform1f(uP, st.p); gl.uniform1f(uT, performance.now() / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  };
  function enter(img, e) {
    if (cur === img) return;
    if (!img.complete || !img.naturalWidth) return;
    cur = img;
    img.parentElement.appendChild(cv);
    const w = img.offsetWidth, h = img.offsetHeight;
    const k = Math.min(2, devicePixelRatio || 1) * Math.min(1.5, img.getBoundingClientRect().width / w + .2);
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    Object.assign(cv.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: w + 'px', height: h + 'px' });
    gl.viewport(0, 0, cv.width, cv.height);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.uniform1f(uA, w / h);
    st.tx = st.mx = e.offsetX / w; st.ty = st.my = e.offsetY / h;
    tw?.kill(); st.p = 0;
    tw = gsap.to(st, { p: 1, duration: 1.1, ease: 'power2.out' });
    cv.classList.add('on');
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  function leave(img) {
    if (cur !== img) return;
    tw?.kill();
    tw = gsap.to(st, { p: 0, duration: .5, ease: 'power2.in', onComplete: () => { cv.classList.remove('on'); cur = null; } });
  }
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || document.body.classList.contains('grab')) return;
    const img = e.target.closest?.(selector) || e.target.closest?.('.photo')?.querySelector('img');
    if (img && img.closest('.world')) enter(img, { offsetX: img.offsetWidth / 2, offsetY: img.offsetHeight / 2 });
  });
  document.addEventListener('pointermove', e => {
    if (!cur) return;
    const ph = cur.closest('.photo');
    if (!ph.contains(e.target)) return leave(cur);
    // coordinate locali anche con foto ruotate e muro scalato
    const r = ph.getBoundingClientRect(), ang = (parseFloat(ph.style.getPropertyValue('--r')) || 0) * Math.PI / 180;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, sc = ph.offsetWidth ? (Math.abs(Math.cos(ang)) * ph.offsetWidth + Math.abs(Math.sin(ang)) * ph.offsetHeight) / r.width : 1;
    const dx = (e.clientX - cx) * sc, dy = (e.clientY - cy) * sc;
    const lx = dx * Math.cos(-ang) - dy * Math.sin(-ang) + ph.offsetWidth / 2, ly = dx * Math.sin(-ang) + dy * Math.cos(-ang) + ph.offsetHeight / 2;
    st.tx = (lx - cur.offsetLeft) / cur.offsetWidth; st.ty = (ly - cur.offsetTop) / cur.offsetHeight;
  });
  document.addEventListener('pointerout', e => { if (cur && !e.relatedTarget?.closest?.('.photo')) leave(cur); });
  document.addEventListener('pointerdown', () => { if (cur) leave(cur); });
}
