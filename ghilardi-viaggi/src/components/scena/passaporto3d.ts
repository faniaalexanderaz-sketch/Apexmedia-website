/* Il passaporto costruito nel codice: piatti in tela, dorso, blocchi di pagine, fogli che si curvano, elastico. */
import * as THREE from "three";
import { COPERTINA, MISURE, SBORDO, SPESSORE, altezze, nFogli, type Formato, type Modo } from "@/lib/misure";
import { anim } from "@/lib/libro";
import type { Trame } from "./trame";

const SEG_X = 30;
const SEG_Z = 8;
const N_VOLI = 3;

/* Faccia di pagina sul piano orizzontale: x da 0 a W, z da −H/2 a H/2. */
function faccia(W: number, H: number, su: boolean, uInvertita = false) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -H / 2, W, 0, -H / 2, W, 0, H / 2, 0, 0, H / 2], 3));
  const u0 = uInvertita ? 1 : 0, u1 = uInvertita ? 0 : 1;
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, 1, u1, 1, u1, 0, u0, 0], 2));
  const n = su ? 1 : -1;
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, n, 0, 0, n, 0, 0, n, 0, 0, n, 0], 3));
  g.setIndex(su ? [0, 3, 2, 0, 2, 1] : [0, 2, 3, 0, 1, 2]);
  return g;
}

/* Piatto della copertina: angoli arrotondati dal lato del taglio, spigolo vivo dal lato del dorso. */
function piatto(Wc: number, Hc: number, spessore: number) {
  const r = 0.34;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(Wc - r, 0);
  s.absarc(Wc - r, r, r, -Math.PI / 2, 0, false);
  s.lineTo(Wc, Hc - r);
  s.absarc(Wc - r, Hc - r, r, 0, Math.PI / 2, false);
  s.lineTo(0, Hc);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: spessore - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 8 });
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / Wc, p.getY(i) / Hc);
  g.translate(0, -Hc / 2, 0.015);
  g.rotateX(-Math.PI / 2); // y del disegno → −z, profondità → y
  return g;
}

function miscela(mat: THREE.MeshStandardMaterial, uMix: { value: number }) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uMix = uMix;
    sh.uniforms.uCarta = { value: new THREE.Color("#EFEBE2") };
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "uniform float uMix;\nuniform vec3 uCarta;\nvoid main() {")
      .replace("#include <map_fragment>", "#include <map_fragment>\n\tdiffuseColor.rgb = mix( uCarta, diffuseColor.rgb, uMix );");
  };
}

export type Passaporto3D = ReturnType<typeof creaPassaporto>;

export function creaPassaporto(modo: Modo, formato: Formato, tr: Trame) {
  const { W, H } = MISURE[formato];
  const n = nFogli(modo);
  const th = SPESSORE[modo];
  const c = COPERTINA;
  const T = c + n * th + 0.008; // quota del lato inferiore del piatto davanti, a passaporto chiuso
  const Wc = W + SBORDO;
  const Hc = H + SBORDO * 2;
  const radice = new THREE.Group();
  const uMix = { value: 0 };

  /* materiali */
  const matTela = new THREE.MeshStandardMaterial({ map: tr.telaColore, normalMap: tr.telaNormale, roughness: 0.88, metalness: 0, normalScale: new THREE.Vector2(1.1, 1.1) });
  const matFronte = new THREE.MeshStandardMaterial({
    map: tr.copColore, normalMap: tr.copNormale, roughnessMap: tr.copORM, metalnessMap: tr.copORM,
    roughness: 1, metalness: 1, normalScale: new THREE.Vector2(1.25, 1.25), envMapIntensity: 1.5,
  });
  const carta = (alfa: THREE.Texture, lato: THREE.Side = THREE.FrontSide) =>
    new THREE.MeshStandardMaterial({ map: tr.bianca, alphaMap: alfa, alphaTest: 0.5, roughness: 0.94, metalness: 0, side: lato, envMapIntensity: 0.6 });
  const matBordo = new THREE.MeshStandardMaterial({ map: tr.bordo, roughness: 0.95 });
  const matNulla = new THREE.MeshBasicMaterial({ visible: false });

  /* piatto dietro, fermo sul feltro */
  const geoPiatto = piatto(Wc, Hc, c);
  const dietro = new THREE.Mesh(geoPiatto, [matTela, matTela]);
  dietro.castShadow = dietro.receiveShadow = true;
  radice.add(dietro);

  /* piatto davanti: ruota intorno al cardine */
  const cardine = new THREE.Group();
  cardine.position.set(0, (T + c) / 2, 0);
  const davanti = new THREE.Mesh(geoPiatto, [matFronte, matTela]);
  davanti.position.y = (T - c) / 2;
  davanti.castShadow = davanti.receiveShadow = true;
  cardine.add(davanti);
  const matRisguardo = carta(tr.alfaDx);
  const risguardo = new THREE.Mesh(faccia(W, H, false, true), matRisguardo);
  risguardo.position.y = (T - c) / 2 - 0.002;
  risguardo.receiveShadow = true;
  cardine.add(risguardo);
  radice.add(cardine);

  /* dorso: mezzo cilindro che si appiattisce aprendo */
  const R = (T + c) / 2;
  const geoDorso = new THREE.CylinderGeometry(R, R, Hc, 14, 1, true, Math.PI, Math.PI);
  geoDorso.rotateX(Math.PI / 2);
  const matDorso = matTela.clone();
  matDorso.side = THREE.DoubleSide;
  const dorso = new THREE.Mesh(geoDorso, matDorso);
  dorso.castShadow = true;
  radice.add(dorso);

  /* blocchi di pagine */
  const geoBlocco = new THREE.BoxGeometry(W - 0.03, 1, H - 0.03);
  const matBlocco = [matBordo, matBordo, matNulla, matNulla, matBordo, matBordo];
  const bloccoDx = new THREE.Mesh(geoBlocco, matBlocco);
  const bloccoSx = new THREE.Mesh(geoBlocco, matBlocco);
  bloccoDx.position.x = (W - 0.03) / 2;
  bloccoSx.position.x = -(W - 0.03) / 2;
  bloccoDx.castShadow = bloccoSx.castShadow = true;
  radice.add(bloccoDx, bloccoSx);

  /* pagine ferme */
  const matFermaDx = carta(tr.alfaDx);
  const matFermaSx = carta(tr.alfaSx);
  miscela(matFermaDx, uMix);
  miscela(matFermaSx, uMix);
  const fermaDx = new THREE.Mesh(faccia(W, H, true), matFermaDx);
  const fermaSx = new THREE.Mesh(faccia(W, H, true), matFermaSx);
  fermaSx.position.x = -W;
  fermaDx.receiveShadow = fermaSx.receiveShadow = true;
  radice.add(fermaDx, fermaSx);

  /* ombra nella cucitura */
  const cucitura = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.3, H).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: tr.cucitura, transparent: true, depthWrite: false, toneMapped: false }),
  );
  radice.add(cucitura);

  /* fogli in volo */
  const voli = Array.from({ length: N_VOLI }, () => {
    const nv = (SEG_X + 1) * (SEG_Z + 1);
    const pos = new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3);
    const nor = new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3);
    const uvF = new Float32Array(nv * 2), uvR = new Float32Array(nv * 2);
    const idx: number[] = [];
    for (let j = 0; j <= SEG_Z; j++) {
      for (let i = 0; i <= SEG_X; i++) {
        const k = j * (SEG_X + 1) + i;
        uvF[k * 2] = i / SEG_X; uvF[k * 2 + 1] = 1 - j / SEG_Z;
        uvR[k * 2] = 1 - i / SEG_X; uvR[k * 2 + 1] = 1 - j / SEG_Z;
        if (i < SEG_X && j < SEG_Z) {
          const a = k, b = k + 1, d = k + SEG_X + 1, e = d + 1;
          idx.push(a, d, e, a, e, b);
        }
      }
    }
    const gF = new THREE.BufferGeometry(), gR = new THREE.BufferGeometry();
    for (const [g, uv] of [[gF, uvF], [gR, uvR]] as const) {
      g.setAttribute("position", pos);
      g.setAttribute("normal", nor);
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), W * 1.6);
    }
    const mF = carta(tr.alfaDx, THREE.FrontSide), mR = carta(tr.alfaSx, THREE.BackSide);
    mF.shadowSide = THREE.DoubleSide;
    const fronte = new THREE.Mesh(gF, mF), retro = new THREE.Mesh(gR, mR);
    fronte.castShadow = true;
    fronte.receiveShadow = retro.receiveShadow = true;
    fronte.visible = retro.visible = false;
    fronte.frustumCulled = retro.frustumCulled = false;
    radice.add(fronte, retro);
    return { pos, nor, fronte, retro, mF, mR };
  });

  /* elastico */
  const elastico = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.035, Hc + 0.05),
    new THREE.MeshStandardMaterial({ color: "#14161b", roughness: 0.78, normalMap: tr.feltroNormale, normalScale: new THREE.Vector2(0.4, 0.4) }),
  );
  elastico.castShadow = true;
  radice.add(elastico);

  /* ombra d'appoggio sul feltro */
  const appoggio = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: tr.appoggio, transparent: true, depthWrite: false, opacity: 0.55, toneMapped: false }),
  );
  appoggio.position.y = 0.004;
  appoggio.renderOrder = -1;
  radice.add(appoggio);

  /* Curva di un foglio: t = 0 disteso a destra, t = 1 disteso a sinistra.
     Ogni striscia del foglio ha il suo anticipo: il bordo libero parte prima e arriva dopo, l'angolo in basso guida. */
  function piega(v: (typeof voli)[number], t: number, y0: number) {
    const p = v.pos.array as Float32Array, nn = v.nor.array as Float32Array;
    const ds = W / SEG_X;
    for (let j = 0; j <= SEG_Z; j++) {
      const q = j / SEG_Z;
      const tv = Math.min(1, Math.max(0, t + 0.075 * Math.sin(Math.PI * t) * (2 * q - 1)));
      const onda = 0.27 * Math.sin(2 * Math.PI * tv);
      let x = 0, y = 0, prima = 0;
      for (let i = 0; i <= SEG_X; i++) {
        const u = i / SEG_X;
        const tau = Math.min(1, Math.max(0, tv + onda * (2 * u - 1)));
        const phi = Math.PI * tau;
        if (i > 0) {
          const pm = (phi + prima) / 2;
          x += Math.cos(pm) * ds;
          y += Math.sin(pm) * ds;
        }
        prima = phi;
        const k = (j * (SEG_X + 1) + i) * 3;
        p[k] = x; p[k + 1] = y0 + y; p[k + 2] = -H / 2 + q * H;
        nn[k] = -Math.sin(phi); nn[k + 1] = Math.cos(phi); nn[k + 2] = 0;
      }
    }
    v.pos.needsUpdate = true;
    v.nor.needsUpdate = true;
  }

  /* Porta la scena allo stato di `anim`. `tex` dà l'istantanea di una pagina (o la carta bianca). */
  function aggiorna(tex: (pagina: number | null) => THREE.Texture) {
    const a = anim.apertura;
    const alt = altezze(modo, anim.pos);
    const aperto = a > 0.999;

    cardine.rotation.z = a * Math.PI;
    dorso.position.set(0, R * (1 - 0.72 * a), 0);
    dorso.scale.set(Math.max(0.001, 1 - a), 1 - 0.72 * a, 1);
    dorso.visible = a < 0.98;

    const hDx = Math.max(0.001, alt.dx - c - 0.004);
    bloccoDx.scale.y = hDx;
    bloccoDx.position.y = c + hDx / 2;
    const hSx = Math.max(0.001, alt.sx - c - 0.004);
    bloccoSx.scale.y = hSx;
    bloccoSx.position.y = c + hSx / 2;
    bloccoSx.visible = aperto && hSx > 0.004;

    fermaDx.position.y = alt.dx;
    fermaSx.position.y = alt.sx;
    fermaSx.visible = aperto && (modo === "doppia" || anim.pos > 0.01);
    uMix.value = anim.mix;
    matFermaDx.map = tex(anim.fermaDx);
    matFermaSx.map = modo === "doppia" ? tex(anim.fermaSx) : tr.bianca;
    // il risguardo porta sempre la prima pagina di sinistra, così la si vede mentre la copertina gira
    matRisguardo.map = modo === "doppia" ? tex(0) : tr.bianca;

    cucitura.position.set(0, Math.max(alt.dx, alt.sx) + 0.02, 0);
    cucitura.visible = aperto;

    voli.forEach((v, i) => {
      const dato = anim.voli[i];
      v.fronte.visible = v.retro.visible = !!dato;
      if (!dato) return;
      v.mF.map = tex(dato.fronte);
      v.mR.map = tex(dato.retro);
      piega(v, dato.t, dato.yDx + (dato.ySx - dato.yDx) * dato.t);
    });

    // elastico: si tende verso il bordo, salta via e scivola fuori dall'inquadratura
    const e = anim.elastico;
    const tira = Math.min(1, e / 0.45);
    const via = Math.max(0, (e - 0.45) / 0.55);
    elastico.position.set(W * 0.885 + tira * 0.9 + via * 26, T + c + 0.02 - via * (T + c), 0);
    elastico.rotation.y = via * 0.7;
    elastico.rotation.z = -tira * 0.12;
    elastico.scale.set(1, 1, 1 + tira * 0.02);
    elastico.visible = e < 0.999;

    // l'ombra d'appoggio copre il passaporto chiuso oppure aperto
    const larg = Wc * (1 + a);
    appoggio.scale.set(larg * 1.32, 1, Hc * 1.26);
    appoggio.position.x = Wc / 2 - (a * Wc) / 2;
  }

  function smonta() {
    radice.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
  }

  return { radice, aggiorna, smonta, W, H, T };
}
