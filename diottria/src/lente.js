/* La lente di prova in WebGL.
   Il testo resta nel DOM, sempre nitido. Le foto (img[data-lens]) le disegna questo canvas, che sta SOTTO
   il testo: fuori dalla lente sfocate e quasi senza colore, dentro nitide, con un filo di aberrazione
   cromatica e distorsione a barile sul bordo. Ogni foto ha la sua texture con mipmap: la sfocatura è un
   campionamento a disco su un livello di mipmap più basso, quindi costa poco anche sul telefono. */

const VS = `#version 300 es
in vec2 a;
uniform vec4 u_clip; uniform vec2 u_vp;
out vec2 v_px;
void main(){
  vec2 px = u_clip.xy + a * u_clip.zw;
  v_px = px;
  vec2 c = px / u_vp * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
uniform vec4 u_cont;   // rettangolo del contenuto (object-fit: cover) in px css
uniform vec3 u_lens;   // centro e raggio
uniform float u_ts;    // texel per px
uniform float u_mix;   // 1 = effetto lente pieno, 0 = tutto nitido
in vec2 v_px;
out vec4 o;
vec3 tx(vec2 p, float lod){ return textureLod(u_tex, clamp((p - u_cont.xy) / u_cont.zw, 0.0, 1.0), lod).rgb; }
const vec2 D[12] = vec2[12](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),
  vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598));
void main(){
  vec2 p = v_px;
  vec2 d = p - u_lens.xy;
  float r = length(d) / u_lens.z;
  float dentro = 1.0 - smoothstep(0.975, 1.0, r);
  float lod0 = max(0.0, log2(u_ts) - 0.5);

  /* calcola solo quello che serve: dentro la lente il nitido, fuori lo sfocato (entrambi solo sul bordo) */
  if (u_mix < 0.01) { o = vec4(tx(p, lod0), 1.0); return; }
  vec3 nitido = vec3(0.0), sfoc = vec3(0.0);
  if (r < 1.0) {
    /* leggero ingrandimento verso il bordo (barile) e aberrazione cromatica */
    float rr = r;
    vec2 q = u_lens.xy + d * (1.0 - 0.13 * rr * rr * rr) * 0.97;
    vec2 dir = r > 0.0001 ? d / length(d) : vec2(0.0);
    float ca = 0.010 * u_lens.z * smoothstep(0.5, 1.0, rr);
    if (ca > 0.05) nitido = vec3(tx(q + dir * ca, lod0).r, tx(q, lod0).g, tx(q - dir * ca, lod0).b);
    else nitido = tx(q, lod0);
  }
  if (r > 0.975) {
    /* fuori: sfocato (mipmap basso + 6 campioni), desaturato, un velo di carta */
    float rad = 7.0;
    float lod = max(0.0, log2(u_ts * rad * 1.1));
    vec3 s = vec3(0.0);
    for (int i = 0; i < 6; i++) s += tx(p + D[i * 2] * rad, lod);
    s /= 6.0;
    float g = dot(s, vec3(0.299, 0.587, 0.114));
    sfoc = mix(mix(vec3(g), s, 0.28), vec3(0.937, 0.914, 0.871), 0.14);
  }
  vec3 c = mix(sfoc, nitido, dentro);
  c *= 1.0 - 0.22 * smoothstep(0.86, 1.0, r) * dentro; /* ombra interna sul bordo del vetro */
  if (u_mix > 0.99) { o = vec4(c, 1.0); return; }
  vec3 piatto = tx(p, lod0);
  o = vec4(mix(piatto, c, u_mix), 1.0);
}`;

export function creaLente(canvas) {
  let gl;
  try { gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) return null;

  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('Lente WebGL non disponibile', e); return null; }

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['u_clip', 'u_vp', 'u_tex', 'u_cont', 'u_lens', 'u_ts', 'u_mix'].forEach(k => (U[k] = gl.getUniformLocation(prog, k)));
  gl.uniform1i(U.u_tex, 0);

  const items = []; // { img, fig, tex }
  let dpr = 1, W = 0, H = 0, dirty = true, last = '', colpita = false;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1 : 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
    dirty = true;
  }

  function carica(it) {
    const { img } = it;
    if (!img.complete || !img.naturalWidth) return;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { gl.deleteTexture(t); return; }
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    it.tex = t; it.nw = img.naturalWidth; it.nh = img.naturalHeight;
    const pos = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    it.px = isNaN(pos[0]) ? 0.5 : pos[0]; it.py = isNaN(pos[1]) ? 0.5 : pos[1];
    img.classList.add('in-gl');
    dirty = true;
  }

  function aggiungi(img) {
    const it = { img, fig: img.closest('figure') || img, tex: null };
    items.push(it);
    // le foto lazy vanno caricate comunque: le disegna il canvas
    img.loading = 'eager';
    if (img.complete && img.naturalWidth) coda.push(it);
    else img.addEventListener('load', () => coda.push(it), { once: true });
  }

  const coda = [];
  function caricaUna() {
    // una texture per fotogramma, prima quelle vicine allo schermo: niente scatti all'avvio
    if (!coda.length) return;
    let k = coda.findIndex(it => { const r = it.fig.getBoundingClientRect(); return r.right > -W && r.left < 2 * W; });
    if (k < 0) k = 0;
    carica(coda.splice(k, 1)[0]);
  }
  function disegna(lens, mix) {
    caricaUna();
    const rects = items.map(it => it.tex ? it.fig.getBoundingClientRect() : null);
    const key = rects.map(r => r ? (r.left | 0) + ',' + (r.top | 0) : '').join('|') + `|${lens.x.toFixed(1)},${lens.y.toFixed(1)},${lens.r.toFixed(1)},${mix.toFixed(3)}`;
    if (!dirty && key === last) return colpita;
    last = key; dirty = false; colpita = false;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.u_vp, W, H);
    gl.uniform3f(U.u_lens, lens.x, lens.y, lens.r);
    gl.uniform1f(U.u_mix, mix);
    for (let n = 0; n < items.length; n++) {
      const it = items[n], fr = rects[n];
      if (!it.tex) continue;
      if (fr.right < 0 || fr.left > W || fr.bottom < 0 || fr.top > H || fr.width < 2) continue;
      const ir = it.img.getBoundingClientRect();
      const s = Math.max(ir.width / it.nw, ir.height / it.nh);
      const dw = it.nw * s, dh = it.nh * s;
      const ox = ir.left + (ir.width - dw) * it.px, oy = ir.top + (ir.height - dh) * it.py;
      // ritaglio: figura ∩ immagine ∩ schermo
      const x0 = Math.max(fr.left, ir.left, 0), y0 = Math.max(fr.top, ir.top, 0);
      const x1 = Math.min(fr.right, ir.right, W), y1 = Math.min(fr.bottom, ir.bottom, H);
      if (x1 <= x0 || y1 <= y0) continue;
      // la lente tocca questa foto?
      const cx = Math.max(x0, Math.min(lens.x, x1)), cy = Math.max(y0, Math.min(lens.y, y1));
      if (Math.hypot(cx - lens.x, cy - lens.y) < lens.r * 0.8) colpita = true;
      gl.uniform4f(U.u_clip, x0, y0, x1 - x0, y1 - y0);
      gl.uniform4f(U.u_cont, ox, oy, dw, dh);
      gl.uniform1f(U.u_ts, it.nw / dw);
      gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return colpita;
  }

  resize();
  return { aggiungi, disegna, resize, segna: () => (dirty = true), gl };
}
