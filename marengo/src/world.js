/* La strada in 3D (three.js, caricato in lazy). Low-poly, luce di tramonto, pioppi in fila.
   Esporta createWorld(): main.js passa il progresso 0..1 e legge proiezioni, curve e collisioni. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { drawSign, pictoCanvas } from './signs.js';
import { STOPS, DOMANDE } from './data.js';

const UP = new THREE.Vector3(0, 1, 0);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v) * 2 - 1;
}

export const LANE = 1.85;      // corsia di destra
export const EYE = 1.22;       // altezza occhi
const ROAD_W = 7.4;

export function createWorld({ canvas, mobile, onProgress }) {
  const R = rng(1987);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance', alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(mobile ? 68 : 58, 1, 0.1, 2600);
  const FOG = new THREE.Color('#D49A86');
  scene.fog = new THREE.FogExp2(FOG, mobile ? 0.0024 : 0.0021);
  scene.background = FOG.clone();

  /* ---------- la curva della strada ---------- */
  const pts = [];
  { let x = 0, z = 60, hd = 0;
    for (let i = 0; i < 34; i++) {
      pts.push(new THREE.Vector3(x, 2.4 * Math.sin(i * 0.62) + 1.6 * Math.sin(i * 0.23 + 1), z));
      hd = 0.5 * Math.sin(i * 0.47 + 0.4) + 0.32 * Math.sin(i * 0.19 + 1.3);
      const L = 112;
      x += Math.sin(hd) * L; z -= Math.cos(hd) * L;
    } }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  curve.arcLengthDivisions = 3000;
  const LEN = curve.getLength();
  const P = u => curve.getPointAt(Math.min(1, Math.max(0, u)));
  const T = u => curve.getTangentAt(Math.min(1, Math.max(0, u)));
  const RV = u => { const t = T(u); return new THREE.Vector3(-t.z, 0, t.x).normalize(); }; // destra

  /* griglia di campioni della strada: per appiattire il terreno ed evitare alberi in carreggiata */
  const CS = 30, grid = new Map(), allS = [];
  const addS = (p) => { const k = Math.floor(p.x / CS) + ',' + Math.floor(p.z / CS); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(p); allS.push(p); };
  function nearest(x, z, rad = 140) {
    const r = Math.ceil(rad / CS), cx = Math.floor(x / CS), cz = Math.floor(z / CS);
    let best = Infinity, by = null;
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
      const a = grid.get((cx + i) + ',' + (cz + j)); if (!a) continue;
      for (const p of a) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; by = p.y; } }
    }
    return { d: Math.sqrt(best), y: by };
  }

  /* ---------- texture dell'asfalto con la segnaletica ---------- */
  const texLoader = new THREE.TextureLoader();
  function roadCanvas(center, img) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
    const x = c.getContext('2d');
    x.fillStyle = '#35363a'; x.fillRect(0, 0, 512, 1024);
    if (img) { x.globalAlpha = 1; x.drawImage(img, 0, 0, 512, 512); x.drawImage(img, 0, 512, 512, 512); }
    x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(0, 0, 512, 1024);
    x.fillStyle = 'rgba(30,30,34,.35)'; x.fillRect(150, 0, 60, 1024); x.fillRect(320, 0, 60, 1024); // tracce delle ruote
    x.fillStyle = '#EDEBE4';
    x.fillRect(22, 0, 12, 1024); x.fillRect(478, 0, 12, 1024);
    if (center) { x.fillRect(250, 0, 12, 430); }
    return c;
  }
  const roadTex = new THREE.CanvasTexture(roadCanvas(true));
  const laneTex = new THREE.CanvasTexture(roadCanvas(false));
  [roadTex, laneTex].forEach(t => { t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; t.colorSpace = THREE.SRGBColorSpace; });
  const asfImg = new Image(); asfImg.decoding = 'async';
  asfImg.onload = () => { roadTex.image = roadCanvas(true, asfImg); laneTex.image = roadCanvas(false, asfImg); roadTex.needsUpdate = laneTex.needsUpdate = true; };
  asfImg.src = 'assets/img/asfalto.webp';

  const roadMat = new THREE.MeshLambertMaterial({ map: roadTex });
  const laneMat = new THREE.MeshLambertMaterial({ map: laneTex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const shoulderMat = new THREE.MeshLambertMaterial({ color: '#7d6f5c' });

  /* nastro lungo una serie di punti {p, r} */
  function ribbon(samples, width, vLen = 12, lift = 0) {
    const n = samples.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const { p, r } = samples[i];
      if (i) acc += p.distanceTo(samples[i - 1].p);
      const h = width / 2;
      pos.set([p.x - r.x * h, p.y + lift, p.z - r.z * h, p.x + r.x * h, p.y + lift, p.z + r.z * h], i * 6);
      uv.set([0, acc / vLen, 1, acc / vLen], i * 4);
      if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  function mainSamples(u0, u1, step = 2, off = 0) {
    const out = [], n = Math.max(2, Math.ceil((u1 - u0) * LEN / step));
    for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n); const r = RV(u); out.push({ p: P(u).add(r.clone().multiplyScalar(off)), r, u }); }
    return out;
  }
  const mainS = mainSamples(0, 1, 2);
  mainS.forEach(s => addS(s.p));
  const road = new THREE.Mesh(ribbon(mainS, ROAD_W), roadMat); road.receiveShadow = true; scene.add(road);
  scene.add(new THREE.Mesh(ribbon(mainS, ROAD_W + 3.2, 12, -0.06), shoulderMat));

  /* ---------- strada del quiz: esce a destra, 10 bivi, rientra ---------- */
  const QS = STOPS.find(s => s.id === 'quiz').s;
  const Q0 = QS + 0.009, Q1 = 0.905, OFF = 44;
  const qPts = [];
  for (let k = 0; k <= 70; k++) {
    const x = k / 70, t = lerp(Q0, Q1, x);
    const off = OFF * sstep(0, 0.16, x) * (1 - sstep(0.84, 1, x));
    qPts.push(P(t).add(RV(t).multiplyScalar(off)));
  }
  const qCurve = new THREE.CatmullRomCurve3(qPts, false, 'centripetal'); qCurve.arcLengthDivisions = 2000;
  const QLEN = qCurve.getLength();
  const QP = u => qCurve.getPointAt(Math.min(1, Math.max(0, u)));
  const QR = u => { const t = qCurve.getTangentAt(Math.min(1, Math.max(0, u))); return new THREE.Vector3(-t.z, 0, t.x).normalize(); };
  const NQ = DOMANDE.length, DA = 0.2, DB = 0.84, D = (DB - DA) / NQ;
  const forks = Array.from({ length: NQ }, (_, i) => ({ a: DA + i * D + D * 0.12, b: DA + i * D + D * 0.88 }));
  const BW = 6.4;
  const bump = t => sstep(0, 0.36, t) * (1 - sstep(0.64, 1, t));
  const sides = new Array(NQ).fill(1);
  function qLat(u) {
    for (let i = 0; i < NQ; i++) { const f = forks[i]; if (u > f.a && u < f.b) return sides[i] * BW * bump((u - f.a) / (f.b - f.a)); }
    return 0;
  }
  function qSamples(u0, u1, side, i) {
    const out = [], n = Math.max(2, Math.ceil((u1 - u0) * QLEN / 1.6));
    for (let k = 0; k <= n; k++) {
      const u = lerp(u0, u1, k / n), r = QR(u);
      const lat = side ? side * BW * bump((u - forks[i].a) / (forks[i].b - forks[i].a)) : 0;
      out.push({ p: QP(u).add(r.clone().multiplyScalar(lat)), r, u });
    }
    return out;
  }
  {
    const geos = [], eps = D * 0.06;
    let prev = 0;
    forks.forEach((f, i) => {
      geos.push(ribbon(qSamples(prev, f.a + eps, 0), 6, 12, 0.012));
      geos.push(ribbon(qSamples(f.a, f.b, -1, i), 5, 12, 0.018));
      geos.push(ribbon(qSamples(f.a, f.b, 1, i), 5, 12, 0.024));
      qSamples(f.a, f.b, -1, i).forEach(s => addS(s.p)); qSamples(f.a, f.b, 1, i).forEach(s => addS(s.p));
      prev = f.b - eps;
    });
    geos.push(ribbon(qSamples(prev, 1, 0), 6, 12, 0.012));
    qSamples(0, 1, 0).forEach((s, k) => { if (k % 2 === 0) addS(s.p); });
    const qm = new THREE.Mesh(mergeGeometries(geos), laneMat); qm.receiveShadow = true; scene.add(qm);
  }

  /* ---------- cielo: gradiente + foto del tramonto all'orizzonte ---------- */
  const sky = new THREE.Group(); scene.add(sky);
  const SKY_TOP = new THREE.Color('#6F86AC');
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2200, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: SKY_TOP }, bot: { value: FOG } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = smoothstep(-0.05, 0.6, vp.y); gl_FragColor = vec4(mix(bot, top, h), 1.0);\n#include <colorspace_fragment>\n}'
  }));
  dome.renderOrder = -2; sky.add(dome);
  const SKY_R = 2000, SKY_H = Math.PI * SKY_R / (1344 / 576);
  const skyTex = texLoader.load('assets/img/' + (mobile ? 'cielo-s' : 'cielo-l') + '.webp', t => sampleSky(t.image));
  skyTex.colorSpace = THREE.SRGBColorSpace; 
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(SKY_R, SKY_R, SKY_H, 64, 1, true), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, transparent: true,
    uniforms: { map: { value: skyTex }, top: { value: SKY_TOP } },
    vertexShader: 'varying vec2 vu; void main(){ vu = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 top; varying vec2 vu;
      void main(){ vec2 uv = vec2(vu.x*2.0, vu.y); float fx = mod(uv.x, 2.0); uv.x = fx > 1.0 ? 2.0 - fx : fx;
        vec3 c = texture2D(map, uv).rgb; float a = 1.0 - smoothstep(0.82, 0.99, vu.y);
        gl_FragColor = vec4(mix(top, c, a), 1.0);
        #include <colorspace_fragment>
      }`
  }));
  cyl.rotation.y = 1.25; cyl.position.y = SKY_H / 2 - SKY_H * 0.035 - 4; cyl.renderOrder = -1; sky.add(cyl);
  function sampleSky(img) {
    try {
      const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, 64, 32);
      const row = y => { const d = x.getImageData(0, y, 64, 1).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } return new THREE.Color().setRGB(r / 64 / 255, g / 64 / 255, b / 64 / 255, THREE.SRGBColorSpace); };
      SKY_TOP.copy(row(1));
      const hz = row(25); FOG.copy(hz).lerp(new THREE.Color('#B98E8E'), 0.5);
      scene.fog.color.copy(FOG); scene.background.copy(FOG);
    } catch (e) { /* tela "sporca": resta il colore di default */ }
  }

  /* ---------- luci ---------- */
  const hemi = new THREE.HemisphereLight('#F2D2C8', '#3F4A3C', 1.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFC49A', 2.1); scene.add(sun); scene.add(sun.target);
  const SUN_DIR = new THREE.Vector3(Math.sin(1.25 + 1.445), 0.26, Math.cos(1.25 + 1.445)).normalize();
  if (!mobile) {
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 1; sc.far = 400;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
  }

  /* ---------- terreno a campi ---------- */
  {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, my = 0;
    mainS.forEach(s => { minX = Math.min(minX, s.p.x); maxX = Math.max(maxX, s.p.x); minZ = Math.min(minZ, s.p.z); maxZ = Math.max(maxZ, s.p.z); my += s.p.y; });
    my /= mainS.length;
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, size = Math.max(maxX - minX, maxZ - minZ) + 1800;
    const seg = mobile ? 110 : 170;
    const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
    const pos = g.attributes.position, dist = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const n = nearest(x, z, 150);
      const ry = n.y ?? my, d = n.y === null ? 999 : n.d;
      const hill = vnoise(x * 0.0045, z * 0.0045) * 6 + vnoise(x * 0.02, z * 0.02) * 1.1;
      pos.setY(i, ry - 0.16 + hill * sstep(7, 80, d) + (d < 7 ? 0 : 0.02));
      dist[i] = d;
    }
    const ng = g.toNonIndexed(); const npos = ng.attributes.position;
    const idx = g.index.array, col = new Float32Array(npos.count * 3);
    const PAL = ['#5E7F36', '#4F6E30', '#74903F', '#A99A4E', '#C2A660', '#8A6B4B', '#6E7F3A', '#88A24A'].map(c => new THREE.Color(c));
    const VERGE = new THREE.Color('#6E7448'), GRASS = new THREE.Color('#5D7A36'), tmp = new THREE.Color();
    const ca = Math.cos(0.42), sa = Math.sin(0.42);
    for (let f = 0; f < idx.length; f += 3) {
      let x = 0, z = 0, d = Infinity;
      for (let k = 0; k < 3; k++) { const vi = idx[f + k]; x += pos.getX(vi); z += pos.getZ(vi); d = Math.min(d, dist[vi]); }
      x /= 3; z /= 3;
      const fx = x * ca - z * sa, fz = x * sa + z * ca;
      const id = hash2(Math.floor(fx / 90), Math.floor(fz / 58));
      if (d < 7.5) tmp.copy(VERGE); else if (d < 13) tmp.copy(GRASS); else tmp.copy(PAL[Math.floor(id * PAL.length)]);
      tmp.multiplyScalar(0.92 + hash2(f, 7) * 0.12);
      for (let k = 0; k < 3; k++) col.set([tmp.r, tmp.g, tmp.b], (f + k) * 3);
    }
    ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
    ng.computeVertexNormals();
    const ground = new THREE.Mesh(ng, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    ground.receiveShadow = true; scene.add(ground);
    g.dispose();
  }

  /* ---------- oggetti lungo la strada ---------- */
  const avoid = []; // punti da tenere liberi (cartelli, cartelloni)
  const clickables = [];
  const postMat = new THREE.MeshLambertMaterial({ color: '#8F959B' });
  const backMat = new THREE.MeshLambertMaterial({ color: '#5E6268' });
  const postGeo = new THREE.CylinderGeometry(0.065, 0.065, 1, 8); postGeo.translate(0, 0.5, 0);

  function faceMat(canvasEl) {
    const t = new THREE.CanvasTexture(canvasEl); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, toneMapped: false, color: '#ECE6E2' });
  }
  /* cartello con faccia w×h a quota y0, pali sotto */
  function signAt(group, canvasEl, w, h, y0, posts = 1) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat(canvasEl));
    face.position.y = y0 + h / 2; group.add(face);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, h * 0.98), backMat);
    back.rotation.y = Math.PI; back.position.set(0, y0 + h / 2, -0.03); group.add(back);
    const xs = posts === 2 ? [-w * 0.3, w * 0.3] : [0];
    xs.forEach(x => { const p = new THREE.Mesh(postGeo, postMat); p.scale.y = y0 + h * 0.85; p.position.set(x, 0, -0.06); p.castShadow = true; group.add(p); });
    return face;
  }
  function placeAt(u, side, off, yaw = 0.2) {
    const g = new THREE.Group();
    const p = P(u), r = RV(u), t = T(u);
    g.position.copy(p).add(r.multiplyScalar(side * off));
    const face = t.clone().multiplyScalar(-1).setY(0).normalize();
    g.lookAt(g.position.clone().add(face));
    g.rotateY(side > 0 ? -yaw : yaw);
    avoid.push(g.position.clone());
    scene.add(g);
    return g;
  }

  const signFaces = {};
  const SIGN_DIM = {
    patenti: [5.4, 0, 1.5, 2], strada: [5.2, 0, 1.4, 2], orari: [2.5, 0, 1.2, 1], istruttori: [2.6, 0, 1.2, 1],
    genitori: [2.6, 0, 1.2, 1], dove: [5.8, 0, 1.6, 2], quiz: [2.5, 0, 1.2, 1]
  };
  STOPS.forEach(st => {
    if (st.id === 'arrivo') return;
    const cv = drawSign(st.sign), [w, , y0, posts] = SIGN_DIM[st.id], h = w * cv.height / cv.width;
    const g = placeAt(st.s, 1, ROAD_W / 2 + 2.6, 0.22);
    const f = signAt(g, cv, w, h, y0, posts);
    f.userData = { kind: 'stop', id: st.id }; clickables.push(f); signFaces[st.id] = f;
  });
  /* cartello d'ingresso */
  { const cv = drawSign('scuola'); const g = placeAt(0.018, 1, ROAD_W / 2 + 2.4, 0.2); const f = signAt(g, cv, 4.4, 2.2, 1.6, 2); f.userData = { kind: 'home' }; }

  /* arrivo: portale a scacchi + semaforo */
  const arrivoU = STOPS.find(s => s.id === 'arrivo').s;
  const lights = [];
  {
    const g = new THREE.Group(), p = P(arrivoU), t = T(arrivoU).setY(0).normalize();
    g.position.copy(p); g.lookAt(p.clone().sub(t)); scene.add(g);
    const cv = drawSign('arrivo'), w = 9.2, h = w * cv.height / cv.width;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat(cv)); face.position.y = 5.2 + h / 2; g.add(face);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat); back.rotation.y = Math.PI; back.position.set(0, 5.2 + h / 2, -0.04); g.add(back);
    [-5.4, 5.4].forEach(x => { const p2 = new THREE.Mesh(postGeo, postMat); p2.scale.set(2.2, 5.2 + h + 0.3, 2.2); p2.position.x = x; p2.castShadow = true; g.add(p2); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(11, 0.18, 0.18), postMat); beam.position.y = 5.2 + h + 0.2; g.add(beam);
    // semaforo sul palo destro
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.4), new THREE.MeshLambertMaterial({ color: '#1b1c1f' }));
    box.position.set(5.4 - 0.05, 3.6, 0.3); g.add(box);
    ['#ff3b2f', '#ffc21a', '#2fd36b'].forEach((c, i) => {
      const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), m); l.position.set(5.35, 4.05 - i * 0.45, 0.51); g.add(l); lights.push(m);
    });
    face.userData = { kind: 'stop', id: 'arrivo' }; clickables.push(face); signFaces.arrivo = face;
    avoid.push(g.position.clone());
  }

  /* cartelloni a sinistra: foto e Apex */
  function billboard(u, tex, w, h, data) {
    const g = placeAt(u, -1, ROAD_W / 2 + 9, 0.55);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#E9E1DB' }));
    face.position.y = 2.6 + h / 2; g.add(face);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, h + 0.35, 0.18), new THREE.MeshLambertMaterial({ color: '#2a2b30' }));
    frame.position.set(0, 2.6 + h / 2, -0.12); frame.castShadow = true; g.add(frame);
    [-w * 0.32, w * 0.32].forEach(x => { const p = new THREE.Mesh(postGeo, postMat); p.scale.set(2.4, 2.7, 2.4); p.position.set(x, 0, -0.15); g.add(p); });
    face.userData = data; clickables.push(face);
    return face;
  }
  const photo = n => { const t = texLoader.load(`assets/img/${n}-${mobile ? 's' : 'l'}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const apexTex = new THREE.CanvasTexture(drawSign('apex')); apexTex.colorSpace = THREE.SRGBColorSpace; apexTex.anisotropy = maxAniso;
  billboard(0.118, apexTex, 8, 4, { kind: 'apex' });
  billboard(0.285, photo('aula'), 7.4, 4.97, { kind: 'stop', id: 'orari' });
  billboard(0.37, photo('lezione-auto'), 7.4, 4.97, { kind: 'stop', id: 'istruttori' });
  billboard(0.455, photo('mani-volante'), 7.4, 4.97, { kind: 'stop', id: 'genitori' });
  billboard(0.83 - 0.12, apexTex, 8, 4, { kind: 'apex' });

  /* cippi della strada per la patente: 7 tappe */
  const strada = STOPS.find(s => s.id === 'strada');
  const cippi = [];
  {
    const body = new THREE.BoxGeometry(0.5, 1.15, 0.3); body.translate(0, 0.575, 0);
    const cap = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 12, 1, false, 0, Math.PI); cap.rotateZ(Math.PI / 2); cap.rotateX(Math.PI / 2); cap.translate(0, 1.15, 0);
    const bm = new THREE.MeshLambertMaterial({ color: '#EFEDE6' }), cm = new THREE.MeshLambertMaterial({ color: '#C8102E' });
    for (let i = 0; i < 7; i++) {
      const u = lerp(strada.s + 0.012, strada.until - 0.004, i / 6);
      const g = placeAt(u, 1, ROAD_W / 2 + 1.3, 0.5);
      const b = new THREE.Mesh(body, bm); b.castShadow = true; g.add(b);
      const c = new THREE.Mesh(cap, cm); g.add(c);
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const x = cv.getContext('2d');
      x.fillStyle = '#EFEDE6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#16171A'; x.font = '900 92px Overpass, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 64, 72);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), toneMapped: false, color: '#E8E2DC' }));
      n.position.set(0, 0.72, 0.152); g.add(n);
      cippi.push(u);
    }
  }

  /* bivi del quiz: palo con segnale della domanda e due frecce VERO / FALSO */
  const forkObjs = [];
  {
    const vMat = faceMat(drawSign('vero')), fMat = faceMat(drawSign('falso'));
    forks.forEach((f, i) => {
      const u = f.a + (f.b - f.a) * 0.3;
      const g = new THREE.Group(); const p = QP(u), t = qCurve.getTangentAt(u).setY(0).normalize();
      g.position.copy(p); g.lookAt(p.clone().sub(t)); scene.add(g);
      const post = new THREE.Mesh(postGeo, postMat); post.scale.y = 4.6; post.castShadow = true; g.add(post);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.88), vMat); v.position.set(-0.75, 2.75, 0.06); g.add(v);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.88), fMat); fl.position.set(0.75, 1.8, 0.06); g.add(fl);
      v.userData = { kind: 'answer', v: true, i }; fl.userData = { kind: 'answer', v: false, i };
      clickables.push(v, fl);
      const pm = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, toneMapped: false, color: '#ECE6E2' });
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), pm); pic.position.set(0, 4.05, 0.06); g.add(pic);
      pictoCanvas(DOMANDE[i].s, 256).then(c => { const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; pm.map = tx; pm.needsUpdate = true; });
      forkObjs.push({ g, v, fl });
      avoid.push(p.clone());
    });
  }

  /* guard-rail (solo dove non ci sono cartelli né svincoli) */
  {
    const rails = [], posts = [];
    const spans = [[-1, 0.03, 0.105], [-1, 0.135, 0.27], [-1, 0.3, 0.36], [-1, 0.385, 0.445], [-1, 0.47, 0.62], [-1, 0.64, 0.7], [-1, 0.72, 0.935],
      [1, 0.03, 0.065], [1, 0.09, 0.16], [1, 0.33, 0.385], [1, 0.41, 0.47], [1, 0.5, 0.555], [1, 0.58, 0.645], [1, 0.915, 0.945]];
    const off = ROAD_W / 2 + 1.05;
    spans.forEach(([side, a, b]) => {
      const s = mainSamples(a, b, 2, side * off);
      const n = s.length, pos = [], idx = [];
      s.forEach((q, i) => { pos.push(q.p.x, q.p.y + 0.48, q.p.z, q.p.x, q.p.y + 0.8, q.p.z); if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } if (i % 2 === 0) posts.push(q.p); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      rails.push(g);
    });
    const rm = new THREE.Mesh(mergeGeometries(rails), new THREE.MeshLambertMaterial({ color: '#AEB3B8', side: THREE.DoubleSide }));
    scene.add(rm);
    const pg = new THREE.BoxGeometry(0.1, 0.85, 0.1); pg.translate(0, 0.42, 0);
    const im = new THREE.InstancedMesh(pg, new THREE.MeshLambertMaterial({ color: '#7F858B' }), posts.length);
    const m = new THREE.Matrix4(); posts.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); });
    scene.add(im);
  }

  /* pioppi in fila (InstancedMesh, un solo materiale) */
  {
    const crown = new THREE.IcosahedronGeometry(1, 0); crown.scale(1.25, 4.4, 1.25); crown.translate(0, 5.4, 0);
    const crown2 = new THREE.IcosahedronGeometry(1, 0); crown2.scale(0.9, 2.2, 0.9); crown2.translate(0.15, 8.6, 0.1);
    const trunk = new THREE.CylinderGeometry(0.13, 0.2, 2.4, 5); trunk.translate(0, 1.2, 0);
    const paint = (g, c) => { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); };
    const parts = [crown, crown2, trunk.toNonIndexed()];
    paint(parts[0], '#4F6B33'); paint(parts[1], '#5B7738'); paint(parts[2], '#4A3A2C');
    parts.forEach(p => { p.deleteAttribute('uv'); });
    const tree = mergeGeometries(parts); tree.computeVertexNormals();
    const MAX = mobile ? 560 : 1500;
    const list = [];
    const ok = (x, z) => { if (nearest(x, z, 30).d < 9.5) return false; for (const a of avoid) if ((a.x - x) ** 2 + (a.z - z) ** 2 < 110) return false; return true; };
    // filari lungo la strada
    for (const side of [-1, 1]) {
      for (let d = 10; d < LEN - 10; d += 9.5) {
        const u = d / LEN;
        const on = Math.sin(u * 23 + (side > 0 ? 1.7 : 0)) + vnoise(u * 9, side * 3) * 0.6 > 0.05;
        if (!on) continue;
        const p = P(u).add(RV(u).multiplyScalar(side * (13.5 + R() * 1.2)));
        if (ok(p.x, p.z)) list.push([p.x, p.z, 0.85 + R() * 0.35]);
      }
    }
    // filari nei campi
    const ca = Math.cos(0.42), sa = Math.sin(0.42);
    let guard = 0;
    while (list.length < MAX && guard++ < 4000) {
      const u = R(), base = P(u), side = R() < 0.5 ? -1 : 1, dist = 30 + R() * 380;
      const o = base.add(RV(u).multiplyScalar(side * dist));
      const along = R() < 0.5;
      const dx = along ? ca : -sa, dz = along ? -sa : -ca; // direzione dei campi
      const n = 6 + Math.floor(R() * 16), sp = 7 + R() * 2;
      for (let k = 0; k < n && list.length < MAX; k++) {
        const x = o.x + dx * sp * k, z = o.z + dz * sp * k;
        if (ok(x, z)) list.push([x, z, 0.8 + R() * 0.45]);
      }
    }
    const im = new THREE.InstancedMesh(tree, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
    list.forEach(([x, z, sc], i) => {
      const y = nearest(x, z, 150).y ?? 0;
      const hill = vnoise(x * 0.0045, z * 0.0045) * 6 + vnoise(x * 0.02, z * 0.02) * 1.1;
      const dd = nearest(x, z, 150).d;
      q.setFromAxisAngle(UP, R() * 6.28); s.set(sc, sc * (0.9 + R() * 0.25), sc); v.set(x, y - 0.16 + hill * sstep(7, 80, dd) - 0.2, z);
      m.compose(v, q, s); im.setMatrixAt(i, m);
      c.setHSL(0.22 + R() * 0.06, 0.25 + R() * 0.2, 0.5 + R() * 0.12); im.setColorAt(i, c.multiplyScalar(1.7));
    });
    im.castShadow = !mobile; scene.add(im);
  }

  /* cascine */
  {
    const body = new THREE.BoxGeometry(1, 1, 1); body.translate(0, 0.5, 0);
    const roof = new THREE.CylinderGeometry(0.72, 0.72, 1.04, 3, 1); roof.rotateZ(Math.PI / 2); roof.rotateY(Math.PI / 2); roof.scale(1, 0.5, 1); roof.translate(0, 1.0, 0);
    const N = mobile ? 10 : 18;
    const bi = new THREE.InstancedMesh(body, new THREE.MeshLambertMaterial({ color: '#ffffff' }), N);
    const ri = new THREE.InstancedMesh(roof, new THREE.MeshLambertMaterial({ color: '#A2503A', flatShading: true }), N);
    const PL = ['#E3C69E', '#D9A98C', '#E8D7B9', '#CFA48A', '#E6BFA0'];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
    let k = 0, guard = 0;
    while (k < N && guard++ < 500) {
      const u = R(), side = R() < 0.5 ? -1 : 1, d = 35 + R() * 240;
      const p = P(u).add(RV(u).multiplyScalar(side * d));
      if (nearest(p.x, p.z, 40).d < 26) continue;
      const hill = vnoise(p.x * 0.0045, p.z * 0.0045) * 6 + vnoise(p.x * 0.02, p.z * 0.02) * 1.1;
      v.set(p.x, p.y - 0.4 + hill * sstep(7, 80, d), p.z); q.setFromAxisAngle(UP, 0.42 + (R() < 0.5 ? 0 : Math.PI / 2));
      s.set(9 + R() * 9, 5 + R() * 3, 7 + R() * 3);
      m.compose(v, q, s); bi.setMatrixAt(k, m); ri.setMatrixAt(k, m);
      bi.setColorAt(k, c.set(PL[k % PL.length])); k++;
    }
    bi.count = ri.count = k; bi.castShadow = !mobile; scene.add(bi, ri);
  }

  /* nebbiolina bassa sui campi */
  {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const N = mobile ? 26 : 60;
    const mist = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: '#E9BFAE', transparent: true, opacity: 0.16, depthWrite: false }), N);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const u = R(), side = R() < 0.5 ? -1 : 1, p = P(u).add(RV(u).multiplyScalar(side * (25 + R() * 160)));
      v.set(p.x, p.y + 0.8 + R() * 1.5, p.z); q.setFromAxisAngle(UP, R() * 3); const sc = 60 + R() * 120; s.set(sc, 1, sc * 0.5);
      m.compose(v, q, s); mist.setMatrixAt(i, m);
    }
    mist.renderOrder = 2; scene.add(mist);
  }

  /* ---------- telecamera ---------- */
  const state = { mode: 'drive', p: 0, qu: 0, laneBlend: 1 };
  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), tmpV = new THREE.Vector3();
  let steer = 0, roll = 0, t0 = performance.now();
  function drivePose(p, out, lookOut) {
    const r = RV(p);
    out.copy(P(p)).addScaledVector(r, LANE); out.y += EYE;
    const la = Math.min(1, p + 26 / LEN), r2 = RV(la);
    lookOut.copy(P(la)).addScaledVector(r2, LANE); lookOut.y += EYE - 0.5;
    if (p + 26 / LEN > 1) lookOut.add(T(1).multiplyScalar((p + 26 / LEN - 1) * LEN));
  }
  function quizPose(u, out, lookOut) {
    const lb = (1 - sstep(0, 0.05, u)) + sstep(0.95, 1, u);
    out.copy(QP(u)).addScaledVector(QR(u), qLat(u) + LANE * lb); out.y += EYE;
    const u2 = Math.min(1, u + 18 / QLEN), lb2 = (1 - sstep(0, 0.05, u2)) + sstep(0.95, 1, u2);
    lookOut.copy(QP(u2)).addScaledVector(QR(u2), qLat(u2) + LANE * lb2); lookOut.y += EYE - 0.45;
  }
  const prevLook = new THREE.Vector3(), prevDir = new THREE.Vector3(0, 0, -1);
  function update(speed = 0) {
    const now = performance.now(), dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    if (state.mode === 'drive') drivePose(state.p, camPos, look); else quizPose(state.qu, camPos, look);
    camPos.y += Math.sin(now / 1000 * 9) * 0.012 * Math.min(1, speed);
    camera.position.copy(camPos);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    // sterzo: variazione di direzione
    const dir = tmpV.copy(look).sub(camPos).setY(0).normalize();
    const cross = prevDir.x * dir.z - prevDir.z * dir.x;
    const ahead = state.mode === 'drive' ? (() => { const a = T(Math.min(1, state.p + 8 / LEN)).setY(0).normalize(), b = T(Math.min(1, state.p + 40 / LEN)).setY(0).normalize(); return a.x * b.z - a.z * b.x; })() : cross * 30;
    steer = lerp(steer, Math.max(-1, Math.min(1, ahead * 3.2)), 1 - Math.exp(-dt * 6));
    roll = lerp(roll, -steer * 0.015 * Math.min(1, speed + 0.2), 1 - Math.exp(-dt * 4));
    camera.rotateZ(roll);
    camera.updateMatrixWorld();
    prevDir.copy(dir);
    const fov = (mobile ? 68 : 58) + Math.min(6, speed * 4);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = lerp(camera.fov, fov, 0.1); camera.updateProjectionMatrix(); }
    sky.position.set(camPos.x, camPos.y, camPos.z);
    if (!mobile) { sun.position.copy(camPos).addScaledVector(SUN_DIR, 160); sun.target.position.copy(camPos).addScaledVector(dir, 40); }
    // semaforo: rosso finché non arrivi
    const arr = state.mode === 'drive' && state.p > arrivoU - 0.02;
    lights[0].color.set(arr ? '#3a1714' : '#ff3b2f'); lights[1].color.set('#3a3010'); lights[2].color.set(arr ? '#2fd36b' : '#123a22');
  }
  function render() { renderer.render(scene, camera); }
  function resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }

  /* proiezione del cartello sullo schermo (per far crescere il pannello dalla sua posizione) */
  const corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function project(id, W, H) {
    const f = signFaces[id]; if (!f) return null;
    const g = f.geometry.parameters, hw = g.width / 2, hh = g.height / 2;
    f.updateWorldMatrix(true, false);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false;
    [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].forEach(([x, y], i) => {
      const v = corners[i].set(x, y, 0).applyMatrix4(f.matrixWorld);
      const camSpace = v.clone().applyMatrix4(camera.matrixWorldInverse); if (camSpace.z > -0.2) behind = true;
      v.project(camera);
      const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    });
    if (behind) return null;
    return { x: x0, y: y0, w: Math.max(2, x1 - x0), h: Math.max(2, y1 - y0) };
  }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y, W, H) {
    ndc.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(ndc, camera); ray.far = 260;
    const hit = ray.intersectObjects(clickables, false)[0];
    return hit ? hit.object.userData : null;
  }

  /* mappa per il navigatore */
  function mapData() {
    const main = [], quiz = [];
    for (let i = 0; i <= 160; i++) { const p = P(i / 160); main.push([p.x, p.z]); }
    for (let i = 0; i <= 60; i++) { const p = QP(i / 60); quiz.push([p.x, p.z]); }
    const at = u => { const p = P(u); return [p.x, p.z]; };
    return { main, quiz, at, qat: u => { const p = QP(u); return [p.x, p.z]; } };
  }

  return {
    renderer, camera, state, LEN, QLEN, forks, sides, cippi, arrivoU, Q0, Q1,
    update, render, resize, project, pick, mapData,
    get steer() { return steer; },
    forkHighlight(i, which) {
      forkObjs.forEach((o, k) => { o.v.scale.setScalar(k === i && which === true ? 1.12 : 1); o.fl.scale.setScalar(k === i && which === false ? 1.12 : 1); });
    }
  };
}
