"use client";
import { useEffect, useRef } from "react";

// Stato condiviso letto dallo shader a ogni fotogramma (scritto da Sala e dai rulli).
export const LUCE = {
  rect: [0, 0, 0, 0] as [number, number, number, number], // schermo in px CSS: sinistra, alto, destra, basso
  mouse: [-999, -999] as [number, number],
  fascio: 0, // 0..1 fascio del proiettore che segue il cursore
  proiezione: 0, // 0..1 grana e sfarfallio sullo schermo
  scatto: 0, // picco di sfarfallio nei cambi rullo (decade da solo)
  mosso: 0, // 0..1 pellicola trascinata veloce
};

/** Picco di sfarfallio (cambio rullo, stacco di montaggio). */
export const scuoti = (v = 1) => void (LUCE.scatto = Math.max(LUCE.scatto, v));
/** La pellicola trascinata: più veloce, più grana. */
export const trascina = (v: number) => void (LUCE.mosso = Math.min(1, LUCE.mosso + v));

const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision mediump float;
uniform vec2 uRes;uniform float uT;uniform float uF;uniform vec4 uRect;uniform vec2 uM;uniform float uBeam;uniform float uOn;uniform float uKick;uniform float uMosso;uniform float uScala;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 over(vec4 top,vec4 bot){return top+bot*(1.-top.a);}
void main(){
  vec2 px=gl_FragCoord.xy/uScala; px.y=uRes.y-px.y; // px CSS, origine in alto
  vec4 c=vec4(0.);
  float fr=floor(uF);
  // ---- schermo: grana, sfarfallio, graffi, vignetta
  float dentro=step(uRect.x,px.x)*step(px.x,uRect.z)*step(uRect.y,px.y)*step(px.y,uRect.w);
  if(dentro>0.5&&uOn>0.){
    vec2 q=(px-uRect.xy)/(uRect.zw-uRect.xy);
    float g=h(floor(px/1.6)+fr*1.7)-.5;
    float amp=(.075+uMosso*.08+uKick*.08)*uOn;
    vec4 grana=g>0.?vec4(vec3(.95,.93,.88)*g*amp,g*amp):vec4(0.,0.,0.,-g*amp*1.3);
    float fl=(h(vec2(fr,3.1))-.5)*.05+uKick*.22*h(vec2(fr,9.7));
    vec4 sfarf=fl>0.?vec4(0.,0.,0.,fl*uOn):vec4(vec3(1.,.97,.9)*-fl*.7*uOn,-fl*.7*uOn);
    float sx=h(vec2(floor(uF/9.),7.));
    float vis=step(.8,h(vec2(floor(uF/9.),11.)))+uKick;
    float gr=smoothstep(1.2,0.,abs(q.x-sx-.004*sin(uF))*(uRect.z-uRect.x))*min(vis,1.)*.11*uOn;
    vec4 graffio=vec4(vec3(1.)*gr,gr);
    float pol=step(.9993,h(floor(px/3.)+fr*3.3))*.55*uOn;
    vec4 polvere=vec4(0.,0.,0.,pol);
    float bordo=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
    float vig=(1.-smoothstep(0.,.22,bordo))*.32*uOn;
    c=over(polvere,over(graffio,over(sfarf,over(grana,vec4(0.,0.,0.,vig)))));
  }
  // ---- fascio del proiettore: da dietro le teste verso il cursore
  if(uBeam>0.){
    vec2 O=vec2(uRes.x*.5,uRes.y*1.25);
    vec2 d=uM-O;float L=length(d);d/=L;
    vec2 r=px-O;float t=dot(r,d);float perp=length(r-t*d);
    float w=10.+t*.075;
    float cono=smoothstep(w,w*.15,perp)*smoothstep(0.,L*.35,t)*smoothstep(L+90.,L-30.,t);
    float pul=.06+.012*sin(uT*7.)+.01*h(vec2(fr,1.));
    float polv=step(.9965,h(floor((px+vec2(uT*6.,uT*-14.))/2.)))*.5;
    float a=cono*(pul+polv)*uBeam;
    c=over(vec4(vec3(1.,.95,.86)*a,a),c);
  }
  gl_FragColor=c;
}`;

export default function Proiettore() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cv.dataset.fermo = "1";
      return;
    }
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true, powerPreference: "low-power" });
    if (!gl) {
      cv.dataset.fermo = "1";
      return;
    }
    const sh = (t: number, s: string) => {
      const o = gl.createShader(t)!;
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      cv.dataset.fermo = "1";
      return;
    }
    gl.useProgram(pr);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(pr, n);
    const U = { res: u("uRes"), t: u("uT"), f: u("uF"), rect: u("uRect"), m: u("uM"), beam: u("uBeam"), on: u("uOn"), kick: u("uKick"), mosso: u("uMosso"), scala: u("uScala") };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const debole = matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    const scala = debole ? 0.45 : 0.7;
    let W = 0, H = 0;
    const misura = () => {
      W = innerWidth;
      H = innerHeight;
      cv.width = Math.round(W * scala);
      cv.height = Math.round(H * scala);
      gl.viewport(0, 0, cv.width, cv.height);
    };
    misura();
    addEventListener("resize", misura);
    let raf = 0, ultimo = 0, fotogramma = 0;
    const t0 = performance.now();
    const giro = (ora: number) => {
      raf = requestAnimationFrame(giro);
      if (document.hidden || ora - ultimo < 1000 / 24) return; // 24 fotogrammi al secondo, come la pellicola
      ultimo = ora;
      fotogramma++;
      LUCE.scatto *= 0.82;
      LUCE.mosso *= 0.9;
      gl.uniform2f(U.res, W, H);
      gl.uniform1f(U.t, (ora - t0) / 1000);
      gl.uniform1f(U.f, fotogramma);
      gl.uniform4f(U.rect, ...LUCE.rect);
      gl.uniform2f(U.m, LUCE.mouse[0], LUCE.mouse[1]);
      gl.uniform1f(U.beam, LUCE.fascio);
      gl.uniform1f(U.on, LUCE.proiezione);
      gl.uniform1f(U.kick, Math.min(1, LUCE.scatto));
      gl.uniform1f(U.mosso, Math.min(1, LUCE.mosso));
      gl.uniform1f(U.scala, scala);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(giro);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", misura);
    };
  }, []);
  return <canvas ref={ref} className="proiettore" aria-hidden />;
}
