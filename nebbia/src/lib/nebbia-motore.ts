// Motore della nebbia: shader WebGL a rumore lentissimo + mappa delle scie (canvas 2D a bassa risoluzione).
// Unico punto che parla con la GPU. L'interfaccia esterna è `nebbia` (densità, sbuffi, pausa).

type Stato = {
  densita: number; // 0 = aria limpida, 1 = muro di nebbia
  bersaglio: number;
  velocita: number;
};

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const frag = (ottave: number) => `precision mediump float;
varying vec2 v;
uniform float t;uniform vec2 r;uniform float s;uniform float d;uniform sampler2D m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,o=0.;for(int i=0;i<${ottave};i++){o+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return o;}
void main(){
  vec2 uv=v;uv.x*=r.x/r.y;
  vec2 q=uv*1.6+vec2(t*.012,-s*.00022);
  vec2 w=vec2(fbm(q+vec2(0.,t*.02)),fbm(q+vec2(5.2,1.3)-t*.015));
  float f=fbm(q+1.8*w);
  float g=fbm(uv*.7+vec2(-t*.006,-s*.00011)+w*.6);
  float nb=smoothstep(.24,.82,f*.64+g*.5);
  float scia=texture2D(m,vec2(v.x,1.-v.y)).r;
  float a=min(1.,d*(.16+.82*nb));
  a*=1.-smoothstep(0.,.85,scia)*.96;
  vec3 latte=vec3(.961,.957,.941),grigio=vec3(.851,.847,.831),ombra=vec3(.78,.776,.76);
  vec3 c=mix(latte,grigio,smoothstep(.1,.9,nb));c=mix(c,ombra,smoothstep(.5,.95,g)*.55);
  gl_FragColor=vec4(c*a,a);
}`;

export type Motore = {
  avvia: () => void;
  ferma: () => void;
  distruggi: () => void;
  traccia: (x: number, y: number, forza?: number) => void;
  impostaDensita: (valore: number, subito?: boolean, velocita?: number) => void;
  scroll: (y: number) => void;
  statico: boolean;
};

export function creaMotore(canvas: HTMLCanvasElement, opzioni: { statico: boolean; leggero: boolean }): Motore | null {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;

  const scala = opzioni.leggero ? 0.34 : 0.5;
  const prog = gl.createProgram()!;
  const sh = (tipo: number, src: string) => {
    const x = gl.createShader(tipo)!;
    gl.shaderSource(x, src);
    gl.compileShader(x);
    gl.attachShader(prog, x);
  };
  sh(gl.VERTEX_SHADER, VERT);
  sh(gl.FRAGMENT_SHADER, frag(opzioni.leggero ? 4 : 5));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uT = U("t"), uR = U("r"), uS = U("s"), uD = U("d");

  // Mappa delle scie: bianco = nebbia diradata. Si richiude sfumando verso il nero.
  const mappa = document.createElement("canvas");
  const mc = mappa.getContext("2d")!;
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const stato: Stato = { densita: 1, bersaglio: 1, velocita: 1.6 };
  const t0 = performance.now();
  let w = 0, h = 0, mw = 0, mh = 0, raf = 0, ultimo = t0, scrollY = 0;
  let ultimoPunto: { x: number; y: number } | null = null;
  let mappaSporca = true;

  const ridimensiona = () => {
    w = Math.max(1, Math.round(innerWidth * scala));
    h = Math.max(1, Math.round(innerHeight * scala));
    canvas.width = w;
    canvas.height = h;
    mw = Math.max(1, Math.round(innerWidth / 8));
    mh = Math.max(1, Math.round(innerHeight / 8));
    mappa.width = mw;
    mappa.height = mh;
    mc.fillStyle = "#000";
    mc.fillRect(0, 0, mw, mh);
    gl.viewport(0, 0, w, h);
    mappaSporca = true;
    if (opzioni.statico) disegna(performance.now(), 0);
  };

  const pennellata = (x: number, y: number, forza: number) => {
    const px = x / 8, py = y / 8;
    const raggio = Math.max(10, Math.min(innerWidth, 1400) / 8 / 6.5);
    const g = mc.createRadialGradient(px, py, 0, px, py, raggio);
    g.addColorStop(0, `rgba(255,255,255,${0.55 * forza})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    mc.fillStyle = g;
    mc.beginPath();
    mc.arc(px, py, raggio, 0, Math.PI * 2);
    mc.fill();
    mappaSporca = true;
  };

  const disegna = (ora: number, dt: number) => {
    // la scia si richiude piano (circa 4 secondi)
    if (dt > 0) {
      mc.globalCompositeOperation = "source-over";
      mc.fillStyle = `rgba(0,0,0,${Math.min(0.2, 0.0105 * (dt / 16.7))})`;
      mc.fillRect(0, 0, mw, mh);
      mappaSporca = true;
    }
    const k = 1 - Math.exp(-dt / 1000 * stato.velocita * 3);
    stato.densita += (stato.bersaglio - stato.densita) * (dt > 0 ? k : 1);
    if (mappaSporca) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, mappa);
      mappaSporca = false;
    }
    gl.uniform1f(uT, opzioni.statico ? 12 : (ora - t0) / 1000);
    gl.uniform2f(uR, w, h);
    gl.uniform1f(uS, scrollY);
    gl.uniform1f(uD, stato.densita);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const ciclo = (ora: number) => {
    const dt = Math.min(64, ora - ultimo);
    ultimo = ora;
    disegna(ora, dt);
    raf = requestAnimationFrame(ciclo);
  };

  addEventListener("resize", ridimensiona);
  ridimensiona();

  return {
    statico: opzioni.statico,
    avvia() {
      if (opzioni.statico || raf) return;
      ultimo = performance.now();
      raf = requestAnimationFrame(ciclo);
    },
    ferma() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    distruggi() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", ridimensiona);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
    traccia(x, y, forza = 1) {
      if (opzioni.statico) return;
      // interpola tra un punto e l'altro: la scia resta continua anche con movimenti veloci
      if (ultimoPunto && Math.hypot(x - ultimoPunto.x, y - ultimoPunto.y) < 320) {
        const dx = x - ultimoPunto.x, dy = y - ultimoPunto.y;
        const passi = Math.min(12, Math.floor(Math.hypot(dx, dy) / 18));
        for (let i = 1; i <= passi; i++) pennellata(ultimoPunto.x + (dx * i) / (passi + 1), ultimoPunto.y + (dy * i) / (passi + 1), forza * 0.8);
      }
      pennellata(x, y, forza);
      ultimoPunto = { x, y };
    },
    impostaDensita(valore, subito = false, velocita = 1.6) {
      stato.bersaglio = valore;
      stato.velocita = velocita;
      if (subito || opzioni.statico) {
        stato.densita = valore;
        if (opzioni.statico) disegna(performance.now(), 0);
      }
    },
    scroll(y) {
      scrollY = y;
    },
  };
}
