/* La torcia: maschera di luce in WebGL scritta a mano, sopra la foto della stanza.
   Fuori dal fascio resta un buio caldo; dentro, luce calda, polvere che galleggia, grana.
   Colori premoltiplicati: il nero copre, la luce della polvere si somma. */

const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FS = `precision mediump float;
uniform vec2 uRes; uniform float uScale;
uniform vec2 uT; uniform float uR; uniform float uTime; uniform float uFlash;
uniform float uCam; uniform float uAmb; uniform float uOn;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
float motes(vec2 p, float cell, float t, float sz){
  vec2 g = p / cell; vec2 id = floor(g); vec2 f = fract(g);
  float r = h21(id);
  vec2 c = vec2(.2 + .6 * h21(id + 3.1), .2 + .6 * h21(id + 7.7));
  c += .18 * vec2(sin(t * .31 + r * 6.28), cos(t * .23 + r * 9.));
  float d = length((f - c) * cell);
  float tw = .45 + .55 * sin(t * (.8 + r * 1.7) + r * 20.);
  return step(.5, r) * smoothstep(sz, 0., d) * tw;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uScale - gl_FragCoord.y) / uScale;
  vec2 d = p - uT; d.y *= 1.1;
  float fl = .92 + .08 * vnoise(vec2(uTime * 7., 3.)) + .02 * sin(uTime * 31.);
  float r = uR * (1. + .015 * sin(uTime * 2.3));
  float dist = length(d) / r;
  float core = pow(1. - smoothstep(0., 1., dist), 1.35);
  float hot = (1. - smoothstep(0., .45, dist)) * .25;
  float ring = smoothstep(.62, .74, dist) * (1. - smoothstep(.74, .9, dist)) * .12;
  float halo = (1. - smoothstep(.7, 2.4, dist)) * .22;
  float beam = (core + ring + halo) * fl * uOn;
  float wide = uFlash * (1. - smoothstep(0., 1., length(p - uT) / (max(uRes.x, uRes.y) * .95)));
  float light = clamp(beam + wide, 0., 1.);
  vec2 q = p / uRes - .5;
  float vig = smoothstep(.3, .9, length(q * vec2(1., 1.25)));
  float gr = h21(p + fract(uTime * 7.3) * 91.) - .5;
  float a = mix(uAmb, 0., light);
  a = clamp(a + vig * .32 * (1. - light * .7) + gr * .05, 0., .985);
  vec3 col = vec3(.03, .02, .012) * a;
  vec2 wp = p + vec2(uCam * 1.22, 0.);
  float m = motes(wp + vec2(uTime * 3., -uTime * 7.), 38., uTime, 1.5)
          + .8 * motes(wp * .66 + vec2(uTime * 5., uTime * 2.), 64., uTime * .8, 2.2);
  float lit = core * fl * uOn + wide * .5;
  col += vec3(1., .86, .62) * m * lit * .6;
  vec2 np = p + vec2(uCam * 1.6, 0.);
  float bk = motes(np + vec2(uTime * 2., -uTime * 4.), 150., uTime * .5, 9.);
  col += vec3(1., .8, .55) * bk * (lit * .16 + halo * .2);
  float fog = vnoise(wp * .009 + vec2(uTime * .06, -uTime * .04));
  col += vec3(1., .66, .34) * (.07 * core + hot * .22 + fog * core * .05) * fl * uOn;
  gl_FragColor = vec4(col, a);
}`;

export function createTorch(canvas) {
  let gl = null;
  try { gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  } catch (e) { return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uRes', 'uScale', 'uT', 'uR', 'uTime', 'uFlash', 'uCam', 'uAmb', 'uOn'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  gl.disable(gl.BLEND);
  let w = 0, h = 0, scale = 1;
  const coarse = matchMedia('(pointer: coarse)').matches;

  function resize() {
    w = innerWidth; h = innerHeight;
    scale = Math.min(devicePixelRatio || 1, 1.5) * (coarse ? .7 : .9);
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();

  return {
    resize,
    render(s) {
      gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uScale, canvas.width / w);
      gl.uniform2f(U.uT, s.x, s.y); gl.uniform1f(U.uR, s.r); gl.uniform1f(U.uTime, s.t);
      gl.uniform1f(U.uFlash, s.flash); gl.uniform1f(U.uCam, s.cam); gl.uniform1f(U.uAmb, s.amb); gl.uniform1f(U.uOn, s.on);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    lost: () => gl.isContextLost()
  };
}
