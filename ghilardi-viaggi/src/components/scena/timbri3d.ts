/* I timbri nella scena: l'inchiostro arriva bagnato e scuro, poi la carta lo assorbe. */
import * as THREE from "three";
import { VIAGGI } from "@data/viaggi";
import { PAGINE } from "@data/pagine";
import { INCHIOSTRI, PROPORZIONE, preparaTimbro } from "@/lib/timbri";
import { MISURE, altezze, facce, type Formato, type Modo } from "@/lib/misure";
import { anim } from "@/lib/libro";

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform sampler2D uTex;   // R = disegno pulito, G = inchiostro asciutto
uniform vec3 uCol;
uniform float uBagnato;   // 1 appena impresso, 0 asciutto
uniform float uVis;
uniform float uSchiaccia; // la gomma si allarga all'impatto
varying vec2 vUv;
void main() {
  vec2 c = vUv - 0.5;
  vec2 uv = 0.5 + c * (1.0 - uSchiaccia * 0.07 * (1.0 - dot(c, c) * 2.0));
  uv.y = 1.0 - uv.y;
  vec4 t = texture2D(uTex, uv);
  float alone = texture2D(uTex, uv, 2.6).r;
  float a = mix(t.g * 0.9, max(t.g, t.r) * 0.98, uBagnato);
  a = max(a, alone * 0.24 * uBagnato);
  vec3 col = mix(uCol, uCol * 0.6, uBagnato);
  gl_FragColor = vec4(mix(vec3(1.0), col, a * uVis), 1.0);
}`;

const srgb = (hex: string) => new THREE.Vector3(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
const liscio = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ritorno = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

export function creaTimbri(formato: Formato, fontTimbri: string) {
  const { W, H } = MISURE[formato];
  const gruppo = new THREE.Group();
  const voci = VIAGGI.map((v) => {
    const p = preparaTimbro(v, fontTimbri);
    const tex = new THREE.DataTexture(p.dati, p.w, p.h, THREE.RGBAFormat);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uTex: { value: tex }, uCol: { value: srgb(INCHIOSTRI[v.timbro.inchiostro]) }, uBagnato: { value: 0 }, uVis: { value: 0 }, uSchiaccia: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.DstColorFactor,
      blendDst: THREE.ZeroFactor,
      toneMapped: false,
    });
    const [px, py, larg, rot] = v.timbro.pos[formato];
    const w = (W * larg) / 100;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w * PROPORZIONE[v.timbro.forma]).rotateX(-Math.PI / 2), mat);
    mesh.rotation.y = (-rot * Math.PI) / 180;
    mesh.renderOrder = 3;
    mesh.visible = false;
    gruppo.add(mesh);
    return { v, mesh, mat, tex, px, py };
  });

  function aggiorna(modo: Modo, pos: number, timbrati: string[], ora: number) {
    const [sx, dx] = facce(modo, Math.round(pos));
    const fermo = anim.voli.length === 0 && anim.apertura > 0.999;
    const alt = altezze(modo, pos);
    for (const t of voci) {
      const idPagina = t.v.gruppo === "a" ? "visti-1" : "visti-2";
      const lato = sx !== null && PAGINE[sx].id === idPagina ? "sx" : PAGINE[dx].id === idPagina ? "dx" : null;
      const t0 = anim.timbri[t.v.slug];
      const impresso = timbrati.includes(t.v.slug) || t0 !== undefined;
      if (!lato || !fermo || !impresso) {
        t.mesh.visible = false;
        continue;
      }
      const tau = t0 === undefined ? 9 : (ora - t0) / 1000;
      if (tau < 0) {
        t.mesh.visible = false;
        continue;
      }
      let scala = tau < 0.1 ? 1.2 - 0.25 * (tau / 0.1) ** 2 : 0.95 + 0.05 * ritorno(Math.min(1, (tau - 0.1) / 0.36));
      let bagnato = 1 - liscio(0.12, 1.15, tau);
      let schiaccia = Math.max(0, 1 - tau / 0.3);
      const tp = anim.pressa[t.v.slug];
      if (tp !== undefined) {
        const s = (ora - tp) / 1000;
        if (s < 0.9) {
          scala *= s < 0.08 ? 1 - 0.05 * (s / 0.08) : 0.95 + 0.05 * ritorno(Math.min(1, (s - 0.08) / 0.36));
          bagnato = Math.max(bagnato, 0.55 * (1 - liscio(0, 0.9, s)));
          schiaccia = Math.max(schiaccia, 1 - s / 0.3);
        }
      }
      t.mesh.visible = true;
      t.mesh.scale.set(scala, 1, scala);
      t.mesh.position.set((lato === "sx" ? -W : 0) + (W * t.px) / 100, (lato === "sx" ? alt.sx : alt.dx) + 0.006, -H / 2 + (H * t.py) / 100);
      t.mat.uniforms.uBagnato.value = bagnato;
      t.mat.uniforms.uSchiaccia.value = schiaccia;
      t.mat.uniforms.uVis.value = liscio(0, 0.1, tau) * (1 - anim.mix);
    }
  }

  function smonta() {
    for (const t of voci) {
      t.tex.dispose();
      t.mat.dispose();
      t.mesh.geometry.dispose();
    }
  }
  return { gruppo, aggiorna, smonta };
}
