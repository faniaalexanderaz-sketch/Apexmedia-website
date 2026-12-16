// Il laboratorio in WebGL: due foto della stessa inquadratura, dissolvenza a rumore
// (la luce cambia come quando si dirada il vapore) e un vapore molto tenue sopra.
// Senza WebGL (o con movimento ridotto) restano due <img> con dissolvenza normale.

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const FS = `precision mediump float;
varying vec2 v;
uniform sampler2D a, b;
uniform float t, tempo, vapore, aspC, aspI, fuocoX;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., m=.5; for(int i=0;i<4;i++){ s+=m*n(p); p*=2.03; m*=.5; } return s; }
vec2 cover(vec2 uv){
  vec2 s = aspC > aspI ? vec2(1., aspI/aspC) : vec2(aspC/aspI, 1.);
  vec2 o = vec2((1.-s.x)*fuocoX, (1.-s.y)*.5);
  return vec2(uv.x*s.x + o.x, 1.-(uv.y*s.y + o.y));
}
void main(){
  vec2 uv = cover(v);
  vec3 ca = texture2D(a, uv).rgb, cb = texture2D(b, uv).rgb;
  float w = .18;
  float d = fbm(v*vec2(3.2*aspC/1.6, 3.2) + vec2(0., -tempo*.02));
  float m = smoothstep(d - w, d + w, t*(1.+2.*w) - w);
  vec3 c = mix(ca, cb, m);
  float lampo = sin(3.14159*t);
  c += vec3(1.,.9,.76) * .06 * lampo;
  float vp = fbm(v*vec2(2.4*aspC, 1.3) + vec2(tempo*.008, -tempo*.035));
  vp = smoothstep(.45, .95, vp) * (vapore + .22*lampo);
  c = mix(c, vec3(.96,.94,.9), vp * (.4 + .6*(1.-v.y)));
  gl_FragColor = vec4(c, 1.);
}`;

export function creaCielo({ canvas, fallback, foto, piccolo, ridotto }) {
  const suff = piccolo ? '-s.webp' : '-l.webp';
  const url = (i) => `assets/img/${foto[i]}${suff}`;
  const stato = { i: 0, f: 0, pronto: false };

  // fallback / poster: due immagini sovrapposte
  fallback.innerHTML = '<img alt=""><img alt="">';
  const [fa, fb] = fallback.querySelectorAll('img');
  const fbSet = (i, f) => {
    const j = Math.min(i + 1, foto.length - 1);
    if (fa.dataset.i !== String(i)) { fa.src = url(i); fa.dataset.i = i; }
    if (fb.dataset.i !== String(j)) { fb.src = url(j); fb.dataset.i = j; }
    fb.style.opacity = f;
  };

  let gl = null;
  if (!ridotto) {
    try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch { gl = null; }
  }
  if (!gl) {
    canvas.remove();
    return { avvia(i) { fbSet(i, 0); }, set(i, f) { fbSet(i, f); }, pausa() {}, riprendi() {} };
  }

  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.remove(); return { avvia(i) { fbSet(i, 0); }, set: fbSet, pausa() {}, riprendi() {} }; }
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['a', 'b', 't', 'tempo', 'vapore', 'aspC', 'aspI', 'fuocoX'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
  gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1);
  gl.uniform1f(U.aspI, 2688 / 1520);
  gl.uniform1f(U.fuocoX, 0.62);

  // texture caricate pigramente: prima quella dell'ora di partenza
  const tex = foto.map(() => null);
  const carica = (i) => new Promise((res) => {
    if (tex[i]) return res(tex[i]);
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
      const tx = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      tex[i] = tx; res(tx);
    };
    im.onerror = () => res(null);
    im.src = url(i);
  });

  const dpr = Math.min(window.devicePixelRatio || 1, piccolo ? 1 : 1.5);
  const ridimensiona = () => {
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform1f(U.aspC, innerWidth / innerHeight);
    gl.uniform1f(U.fuocoX, innerWidth / innerHeight < 1 ? 0.6 : 0.5);
  };
  addEventListener('resize', ridimensiona);
  ridimensiona();

  let raf = 0, inPausa = false, ultimo = 0;
  const t0 = performance.now();
  const disegna = (now) => {
    raf = requestAnimationFrame(disegna);
    if (inPausa) return;
    if (piccolo && now - ultimo < 32) return; // ~30 fps sul telefono
    ultimo = now;
    const { i, f } = stato;
    const j = Math.min(i + 1, foto.length - 1);
    const ta = tex[i], tb = tex[j] || ta;
    if (!ta) return;
    if (!tex[j]) carica(j);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ta);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tb);
    gl.uniform1f(U.t, tex[j] ? f : 0);
    gl.uniform1f(U.tempo, (now - t0) / 1000);
    const notte = foto[i].match(/03|0430|1930/) ? 1 : 0;
    gl.uniform1f(U.vapore, 0.05 + 0.05 * notte);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!stato.pronto) { stato.pronto = true; canvas.classList.add('on'); }
  };

  return {
    async avvia(i) {
      fbSet(i, 0);
      stato.i = i;
      await carica(i);
      raf = requestAnimationFrame(disegna);
      // poi tutte le altre, in ordine di distanza
      foto.map((_, k) => k).sort((x, y) => Math.abs(x - i) - Math.abs(y - i)).forEach((k) => carica(k));
    },
    set(i, f) {
      stato.i = i; stato.f = f;
      if (!stato.pronto) fbSet(i, f);
      else if (!tex[i]) carica(i);
    },
    pausa() { inPausa = true; },
    riprendi() { inPausa = false; },
    stop() { cancelAnimationFrame(raf); },
  };
}
