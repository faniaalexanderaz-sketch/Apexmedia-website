/* Titoli che colano: shader WebGL scritto a mano.
   Il testo viene disegnato su una canvas 2D e caricato come texture. Nel fragment shader:
   - un campo "liquido" = inchiostro sfocato + colature (capsule gaussiane che partono dalla linea di base)
     sommati e tagliati a soglia, così colatura e lettera si fondono come metaball;
   - ogni colatura si allunga col tempo, fa la goccia in punta e a fine ciclo la goccia si stacca e cade;
   - il cursore vicino a una colatura la appesantisce (si allunga) e fa cedere un po' la lettera;
   - la normale del campo dà luce e riflesso lucido, come una glassa.
   Una sola canvas fissa per tutti i titoli. Il testo vero resta nel DOM (trasparente) per lettori e selezione. */

const VS = `attribute vec2 aP; uniform vec4 uRect; uniform vec2 uView; varying vec2 vUv;
void main(){ vUv=aP; vec2 px=uRect.xy+aP*uRect.zw; gl_Position=vec4(px.x/uView.x*2.-1., 1.-px.y/uView.y*2., 0., 1.); }`;

const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D uTex; uniform vec2 uRes; uniform float uT, uFs, uBase, uGrow, uSeed, uDrip; uniform vec3 uMouse; uniform vec3 uCol, uDark;
varying vec2 vUv;
float h1(float n){ return fract(sin(n*127.1+uSeed*311.7)*43758.5453); }
float ink(vec2 p){ return texture2D(uTex, p/uRes).a; }
float blurInk(vec2 p){
  float r=uFs*0.024; float a=ink(p)*0.25;
  a+=(ink(p+vec2(r,0.))+ink(p-vec2(r,0.))+ink(p+vec2(0.,r))+ink(p-vec2(0.,r)))*0.125;
  a+=(ink(p+vec2(r,r))+ink(p-vec2(r,r))+ink(p+vec2(r,-r))+ink(p+vec2(-r,r)))*0.0625;
  return a;
}
float drips(vec2 p){
  float cw=uFs*0.27; float ci=floor(p.x/cw); float f=0.;
  for(int k=-1;k<=1;k++){
    float i=ci+float(k);
    float a=h1(i), b=h1(i+17.3), c=h1(i+41.9), d=h1(i+83.1);
    if(a<0.4) continue;
    float cx=(i+0.5+(b-0.5)*0.55)*cw;
    if(ink(vec2(cx,uBase-uFs*0.06))<0.5) continue;
    float top=uBase-uFs*0.07;
    float w=uFs*(0.032+0.045*c);
    float m=exp(-pow((cx-uMouse.x)/(uFs*0.8),2.))*uMouse.z;
    float maxL=uFs*(0.1+0.8*d*d)*uDrip*(1.+m*1.1)*uGrow;
    float ph=fract(uT*(0.05+0.1*b)+a*7.13);
    float L=maxL*(0.3+0.7*smoothstep(0.,0.78,ph));
    float y=clamp(p.y,top,top+L);
    float tt=(y-top)/max(L,1.);
    float ww=w*(1.-0.28*tt)+w*1.3*exp(-(y-top)/(w*0.8));
    float dx=p.x-cx, dy=p.y-y;
    f+=exp(-(dx*dx+dy*dy)/(ww*ww));
    vec2 q=p-vec2(cx,top+L); f+=0.85*exp(-dot(q,q)/(w*w*1.7));
    if(ph>0.78){
      float k2=(ph-0.78)/0.22;
      float yy=top+L+w*0.6+k2*k2*uFs*1.4*uDrip;
      vec2 r2=p-vec2(cx,yy); r2.y/=(1.+k2*0.9);
      f+=exp(-dot(r2,r2)/(w*w*1.15))*(1.-smoothstep(0.82,1.,k2));
    }
  }
  return f;
}
void main(){
  vec2 p=vUv*uRes;
  float m=exp(-pow((p.x-uMouse.x)/(uFs*1.1),2.))*uMouse.z;
  vec2 q=p;
  q.x+=sin(p.y/uFs*9.+uT*1.6)*uFs*0.005*uGrow;
  q.y-=(m*uFs*0.06+sin(p.x/uFs*2.3+uT*0.55)*uFs*0.012*uGrow)*smoothstep(uBase-uFs*0.9,uBase,p.y);
  float f=blurInk(q)+drips(p);
  vec2 g=vec2(dFdx(f),dFdy(f));
  float a=smoothstep(0.4,0.56,f);
  if(a<0.003){ gl_FragColor=vec4(0.); return; }
  vec3 n=normalize(vec3(-g*uFs*0.5,1.));
  vec3 L=normalize(vec3(-0.45,-0.75,0.9));
  float diff=clamp(dot(n,L),0.,1.);
  float spec=pow(clamp(dot(reflect(-L,n),vec3(0.,0.,1.)),0.,1.),26.);
  vec3 col=mix(uDark,uCol,0.5+0.5*diff)+spec*0.4;
  gl_FragColor=vec4(col*a,a);
}`;

const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

export function initMelt(canvas, els, { mobile = false } = {}) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  if (!gl.getExtension('OES_standard_derivatives')) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; };
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
  if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
  const aP = gl.getAttribLocation(pr, 'aP'); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uTex', 'uRes', 'uT', 'uFs', 'uBase', 'uGrow', 'uSeed', 'uMouse', 'uCol', 'uDark', 'uRect', 'uView', 'uDrip'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

  const DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
  const items = [];
  let W = 0, H = 0;

  function resize() {
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
    items.forEach(build);
  }

  /* disegna il testo dell'elemento, riga per riga, nella stessa posizione del DOM */
  function build(it) {
    const el = it.el, r = el.getBoundingClientRect();
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    const dr = parseFloat(el.dataset.drip || '1');
    const padX = fs * 0.15, padT = fs * 0.15, padB = fs * (0.35 + 0.95 * dr) * 1.25;
    const w = r.width + padX * 2, h = r.height + padT + padB;
    const c = it.cv || (it.cv = document.createElement('canvas'));
    c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    x.scale(DPR, DPR);
    x.fillStyle = '#fff';
    const lines = [...el.querySelectorAll('.ln')];
    const parts = lines.length ? lines : [el];
    let base = 0;
    parts.forEach(ln => {
      const lr = ln.getBoundingClientRect(), lcs = getComputedStyle(ln);
      const lfs = parseFloat(lcs.fontSize);
      x.font = `${lcs.fontWeight} ${lfs}px ${lcs.fontFamily}`;
      x.textBaseline = 'alphabetic';
      const m = x.measureText('Hg');
      const A = m.fontBoundingBoxAscent ?? lfs * 0.9, D = m.fontBoundingBoxDescent ?? lfs * 0.3;
      const lh = parseFloat(lcs.lineHeight) || lr.height;
      const bl = lr.top - r.top + (lh - (A + D)) / 2 + A + padT;
      const txt = ln.textContent.trim();
      const tw = x.measureText(txt).width;
      const align = lcs.textAlign;
      let lx = lr.left - r.left + padX;
      if (align === 'center') lx += (lr.width - tw) / 2; else if (align === 'right' || align === 'end') lx += lr.width - tw;
      x.fillText(txt, lx, bl);
      base = bl;
    });
    x.setTransform(1, 0, 0, 1, 0, 0);
    it.pad = [padX, padT, padB]; it.fs = fs * DPR; it.base = base * DPR; it.res = [c.width, c.height];
    if (!it.tex) it.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, it.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  els.forEach((el, i) => {
    items.push({ el, drip: parseFloat(el.dataset.drip || '1'), seed: i * 1.7 + 0.3, col: hex(el.dataset.col || '#F4EADB'), dark: hex(el.dataset.dark || '#C9B79C'), grow: 0, mz: 0, mx: -1e4 });
  });
  resize();
  els.forEach(el => el.classList.add('melt-on'));

  const mouse = { x: -1e4, y: -1e4 };
  const onMove = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
  addEventListener('pointermove', onMove, { passive: true });
  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 150); };
  addEventListener('resize', onResize);

  let drew = true;
  function render(t) {
    let any = false;
    // prima tutte le letture di posizione, poi il disegno
    const rects = items.map(it => it.el.getBoundingClientRect());
    const vis = rects.some((r, i) => { const [px, pt, pb] = items[i].pad; return !(r.left - px > W || r.right + px < 0 || r.top - pt > H || r.bottom + pb < 0 || r.width === 0); });
    if (!vis && !drew) { items.forEach(it => { it.grow = Math.max(0, it.grow - 0.02); }); return false; } // niente da disegnare: il canvas resta vuoto
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, canvas.width, canvas.height);
    gl.uniform1f(U.uT, t);
    for (let n = 0; n < items.length; n++) {
      const it = items[n], r = rects[n];
      const [px, pt, pb] = it.pad;
      const x0 = r.left - px, y0 = r.top - pt, w = r.width + px * 2, h = r.height + pt + pb;
      if (x0 > W || x0 + w < 0 || y0 > H || y0 + h < 0 || r.width === 0) { it.grow = Math.max(0, it.grow - 0.02); continue; }
      any = true;
      it.grow += (1 - it.grow) * 0.025;
      const near = mouse.y > y0 - 40 && mouse.y < y0 + h && mouse.x > x0 && mouse.x < x0 + w;
      it.mz += ((near ? 1 : 0) - it.mz) * 0.06;
      if (near) it.mx += ((mouse.x - x0) * DPR - it.mx) * 0.2;
      gl.uniform4f(U.uRect, x0 * DPR, y0 * DPR, w * DPR, h * DPR);
      gl.uniform2f(U.uRes, it.res[0], it.res[1]);
      gl.uniform1f(U.uFs, it.fs); gl.uniform1f(U.uBase, it.base); gl.uniform1f(U.uGrow, it.grow); gl.uniform1f(U.uSeed, it.seed); gl.uniform1f(U.uDrip, it.drip);
      gl.uniform3f(U.uMouse, it.mx, 0, it.mz);
      gl.uniform3fv(U.uCol, it.col); gl.uniform3fv(U.uDark, it.dark);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.uniform1i(U.uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    drew = any;
    return drew;
  }
  return {
    render, rebuild: resize,
    destroy() { removeEventListener('pointermove', onMove); removeEventListener('resize', onResize); els.forEach(el => el.classList.remove('melt-on')); }
  };
}
