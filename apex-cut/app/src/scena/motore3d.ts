// Disegno delle scene collage con Three.js.
// Una sola regola: ogni fotogramma si calcola dal suo istante. Niente orologio, niente caso senza seme,
// niente memoria del fotogramma precedente. Anteprima ed esportazione chiamano la stessa funzione disegna(t).
import * as THREE from "three";
import { Font } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { ElementoScena, Scena } from "../core/schema";
import antonJson from "../../risorse/font/anton.typeface.json";
import jakartaJson from "../../risorse/font/plus-jakarta-sans-700.typeface.json";
import { ARIA_LOGO, BASAMENTO, PAROLA, STANZA, camera, geometria, matriceMondo, postoElemento, proporzioneImmagine, statoTransizione, type Geometria, type Vicina } from "./disposizione";
import { caso, limita, mescola, rimbalzoMorbido } from "./matematica";
import { battito, entrataElemento, motoElemento, versoDi } from "./moto";
import type { StatoTransizione } from "./transizioni";

export interface SceneDaDisegnare {
  larghezza: number;
  altezza: number;
  fps: number;
  /** 1 in esportazione, piu' basso in anteprima per restare fluida. */
  scalaPixel: number;
  scene: Array<{
    id: string;
    inizio: number;
    durata: number;
    scena: Scena;
    /** C'e' un'altra scena attaccata subito prima. */
    prima: boolean;
    dopo: (Vicina & { colori: Scena["colori"] }) | null;
    /** Immagini dei ritagli: identificativo del media → file e misure. */
    /** `logo`: file ufficiale di una marca, da mostrare dritto e intatto su un cartellino. */
    immagini: Record<string, { url: string; larghezza: number; altezza: number; logo?: boolean }>;
  }>;
}

type FontDati = ConstructorParameters<typeof Font>[0];
const ANTON = new Font(antonJson as unknown as FontDati);
const JAKARTA = new Font(jakartaJson as unknown as FontDati);

/** Campioni della sfocatura di movimento: piu' campioni, scia piu' liscia. In anteprima la meta'. */
const CAMPIONI_SFOCATURA = 12;
const OTTURATORE = 0.7; // frazione di fotogramma coperta dalla sfocatura di movimento

function tinta(hex: string, quanto: number): THREE.Color {
  // quanto > 0 schiarisce, < 0 scurisce: resta la stessa tinta, piena.
  const hsl = { h: 0, s: 0, l: 0 };
  new THREE.Color(hex).getHSL(hsl, THREE.SRGBColorSpace);
  return new THREE.Color().setHSL(hsl.h, hsl.s, limita(hsl.l + quanto, 0.03, 0.97), THREE.SRGBColorSpace);
}

/** Vero se il colore e' chiaro: sopra ci va la scritta scura. */
function chiaro(hex: string): boolean {
  const c = new THREE.Color(hex).convertLinearToSRGB();
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.55;
}

/** Larghezza di un testo a dimensione 1, dalle misure del font. */
function larghezzaTesto(font: Font, testo: string): number {
  const d = font.data as unknown as { glyphs: Record<string, { ha: number }>; resolution: number };
  let w = 0;
  for (const ch of testo) w += (d.glyphs[ch] ?? d.glyphs["?"])?.ha ?? 0;
  return w / d.resolution;
}

/** Spezza una frase in righe che stanno nella larghezza data (a dimensione 1). */
export function spezza(font: Font, frase: string, larghezzaMax: number, righeMax: number): string[] | null {
  const parole = frase.trim().split(/\s+/).filter(Boolean);
  const righe: string[] = [];
  let riga = "";
  for (const p of parole) {
    const prova = riga ? `${riga} ${p}` : p;
    if (larghezzaTesto(font, prova) <= larghezzaMax || !riga) riga = prova;
    else { righe.push(riga); riga = p; }
  }
  if (riga) righe.push(riga);
  if (righe.length > righeMax || righe.some((r) => larghezzaTesto(font, r) > larghezzaMax)) return null;
  return righe;
}

function rettangoloTondo(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Testo piatto (per strisce ed etichette): forme vere, nitide a qualunque distanza. */
function testoPiatto(font: Font, righe: string[], dimensione: number, colore: THREE.ColorRepresentation): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: colore, side: THREE.DoubleSide });
  const interlinea = dimensione * 1.32;
  righe.forEach((riga, i) => {
    const geo = new THREE.ShapeGeometry(font.generateShapes(riga, dimensione), 6);
    geo.computeBoundingBox();
    const bb = geo.boundingBox!;
    geo.translate(-(bb.min.x + bb.max.x) / 2, 0, 0);
    const m = new THREE.Mesh(geo, mat);
    m.position.y = ((righe.length - 1) / 2 - i) * interlinea - dimensione * 0.36;
    g.add(m);
  });
  return g;
}

// Bordo di carta attorno a un ritaglio: allarga la sagoma dell'immagine (anche se e' scontornata).
const BORDO_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const BORDO_FRAG = `
uniform sampler2D mappa; uniform vec3 colore; uniform vec2 raggio; uniform vec2 margine;
varying vec2 vUv;
float alfa(vec2 uv){ if(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0) return 0.0; return texture2D(mappa, uv).a; }
void main(){
  vec2 uv = vUv * (1.0 + 2.0 * margine) - margine;
  float a = alfa(uv);
  for(int i=0;i<16;i++){
    float ang = float(i) * 0.3926991;
    vec2 d = vec2(cos(ang), sin(ang)) * raggio;
    a = max(a, alfa(uv + d));
    a = max(a, alfa(uv + d * 0.55));
  }
  if(a < 0.5) discard;
  gl_FragColor = vec4(colore, 1.0);
  #include <colorspace_fragment>
}`;

interface ElementoVivo { dati: ElementoScena; gruppo: THREE.Group; x: number; y: number; z: number; fase: number; lato: number }
interface LetteraViva { mesh: THREE.Mesh; x: number; indice: number; fase: number }
interface SetVivo {
  dati: SceneDaDisegnare["scene"][number];
  mondo: THREE.Group;
  lettere: LetteraViva[];
  parola: THREE.Group;
  elementi: ElementoVivo[];
  luce: THREE.DirectionalLight;
}

export interface MotoreScene {
  /** Disegna il fotogramma dell'istante t (secondi dall'inizio del video). */
  disegna: (t: number) => void;
  /** Si risolve quando tutte le immagini dei ritagli sono caricate. */
  pronto: Promise<void>;
}

export function avvia(canvas: HTMLCanvasElement, dati: SceneDaDisegnare): MotoreScene {
  const W = Math.max(2, Math.round(dati.larghezza * dati.scalaPixel));
  const H = Math.max(2, Math.round(dati.altezza * dati.scalaPixel));
  const g: Geometria = geometria(dati.larghezza, dati.altezza);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;

  const scena3d = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scena3d.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scena3d.environmentIntensity = 0.55;
  pmrem.dispose();
  scena3d.add(new THREE.HemisphereLight(0xffffff, 0xf1eef8, 1.92));

  const cam = new THREE.PerspectiveCamera();
  // Ogni campione si disegna qui, poi si fonde sullo schermo: media mobile = sfocatura di movimento vera.
  const bersaglio = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthBuffer: true });
  const somma = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });
  const camFinale = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const scenaSomma = new THREE.Scene();
  const matSomma = new THREE.MeshBasicMaterial({ map: bersaglio.texture, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, toneMapped: false });
  scenaSomma.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matSomma));
  const scenaFinale = new THREE.Scene();
  const matFinale = new THREE.MeshBasicMaterial({ map: somma.texture, depthTest: false, depthWrite: false, toneMapped: false });
  scenaFinale.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matFinale));

  // Telo delle transizioni di carta e di luce: sta davanti a tutto, in coordinate dello schermo.
  const scenaTelo = new THREE.Scene();
  const matTelo = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false });
  const matOmbraTelo = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthTest: false, depthWrite: false });
  const ombraTelo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matOmbraTelo);
  const telo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matTelo);
  scenaTelo.add(ombraTelo, telo);

  renderer.shadowMap.autoUpdate = false;
  let setDelleOmbre: SetVivo | null = null;
  const caricatore = new THREE.TextureLoader();
  const attese: Promise<void>[] = [];
  let ultimoT = 0;

  // ---------- costruzione di un set ----------

  function stanza(s: Scena, mondo: THREE.Group): void {
    const r = caso(s.seme + 101);
    const parete = new THREE.Color(s.colori.parete);
    const pavimento = new THREE.Color(s.colori.pavimento);
    const lato = s.ambiente === "stanza" ? STANZA.lato : 90;
    const fondo = s.ambiente === "aperto" ? -70 : STANZA.parete;
    const opaco = (c: THREE.ColorRepresentation) => new THREE.MeshLambertMaterial({ color: c });
    const piano = (w: number, h: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = true; return m; };

    const lungo = STANZA.davanti - fondo;
    const terra = piano(lato * 2, lungo, opaco(s.ambiente === "fondale" ? parete : pavimento));
    terra.rotation.x = -Math.PI / 2;
    terra.position.set(0, 0, fondo + lungo / 2);
    mondo.add(terra);

    const muro = piano(lato * 2, STANZA.altezza, opaco(parete));
    muro.position.set(0, STANZA.altezza / 2, fondo);
    mondo.add(muro);

    if (s.ambiente === "stanza") {
      for (const segno of [-1, 1]) {
        const fianco = piano(lungo, STANZA.altezza, opaco(tinta(s.colori.parete, -0.07)));
        fianco.rotation.y = -segno * Math.PI / 2;
        fianco.position.set(segno * lato, STANZA.altezza / 2, fondo + lungo / 2);
        mondo.add(fianco);
      }
      // battiscopa e fasce: danno la misura della stanza e fanno leggere il movimento della camera
      const zoccolo = new THREE.Mesh(new THREE.BoxGeometry(lato * 2, 0.5, 0.16), opaco(tinta(s.colori.parete, -0.16)));
      zoccolo.position.set(0, 0.25, fondo + 0.08);
      mondo.add(zoccolo);
      const fasce = 3 + Math.floor(r() * 3);
      const scura = opaco(tinta(s.colori.parete, -0.05));
      for (let i = 0; i < fasce; i++) {
        const w = mescola(1.2, 3.4, r());
        const f = piano(w, STANZA.altezza, scura);
        f.position.set(mescola(-lato + 2, lato - 2, (i + r() * 0.6) / fasce), STANZA.altezza / 2, fondo + 0.03);
        mondo.add(f);
      }
    }
    if (s.ambiente === "fondale") {
      // fondale da studio: il pavimento sale nella parete con una curva, e un tappeto tondo sotto il set
      const curva = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, lato * 2, 24, 1, true, Math.PI, Math.PI / 2), new THREE.MeshLambertMaterial({ color: parete, side: THREE.BackSide }));
      curva.rotation.z = Math.PI / 2;
      curva.position.set(0, 6, fondo + 6);
      curva.receiveShadow = true;
      mondo.add(curva);
      const tappeto = new THREE.Mesh(new THREE.CircleGeometry(9.5, 64), opaco(pavimento));
      tappeto.rotation.x = -Math.PI / 2;
      tappeto.position.set(0, 0.02, 0.5);
      tappeto.receiveShadow = true;
      mondo.add(tappeto);
    }
    if (s.ambiente === "aperto") {
      // all'aperto: cielo pieno, un sole piu' chiaro del cielo (mai del colore della parola) e sagome lontane che scorrono piu' piano del set
      const sole = new THREE.Mesh(new THREE.CircleGeometry(11, 64), new THREE.MeshBasicMaterial({ color: tinta(s.colori.parete, 0.13) }));
      sole.position.set(mescola(-9, 9, r()), mescola(11, 15, r()), fondo + 0.5);
      mondo.add(sole);
      for (let i = 0; i < 9; i++) {
        const h = mescola(3, 10, r());
        const blocco = new THREE.Mesh(new THREE.BoxGeometry(mescola(4, 8, r()), h, 4), opaco(tinta(s.colori.pavimento, mescola(-0.1, 0.06, r()))));
        blocco.position.set(mescola(-60, 60, (i + r() * 0.7) / 9), h / 2, mescola(-58, -34, r()));
        blocco.castShadow = true; blocco.receiveShadow = true;
        mondo.add(blocco);
      }
    }
    // un grande disco di carta sulla parete, dietro la parola: stacca il soggetto dal fondo
    if (s.ambiente !== "aperto") {
      const disco = new THREE.Mesh(new THREE.CircleGeometry(mescola(5.5, 7, r()), 72), opaco(tinta(s.colori.parete, 0.07)));
      disco.position.set(mescola(-3, 3, r()), mescola(5.5, 8, r()), fondo + 0.06);
      disco.receiveShadow = true;
      mondo.add(disco);
    }
    // righe sul pavimento che puntano verso la camera: rendono evidente la profondita'
    const righe = opaco(tinta(s.ambiente === "fondale" ? s.colori.parete : s.colori.pavimento, -0.045));
    const passo = s.ambiente === "stanza" ? 5 : 7.5;
    for (let x = -lato + passo / 2; x < lato; x += passo) {
      const riga = piano(0.22, lungo, righe);
      riga.rotation.x = -Math.PI / 2;
      riga.position.set(x, 0.012, fondo + lungo / 2);
      mondo.add(riga);
    }
  }

  function materiale(tipo: Scena["parola"]["materiale"], colore: THREE.ColorRepresentation): THREE.Material {
    if (tipo === "opaco") return new THREE.MeshLambertMaterial({ color: colore });
    if (tipo === "lucido") return new THREE.MeshStandardMaterial({ color: colore, roughness: 0.22, metalness: 0.05 });
    return new THREE.MeshStandardMaterial({ color: colore, roughness: 0.28, metalness: 0.85 });
  }

  function parolaConSpessore(s: Scena, set: SetVivo): void {
    const testo = s.parola.testo.trim().toLocaleUpperCase("it");
    if (!testo) return;
    const spessore = mescola(PAROLA.spessoreMin, PAROLA.spessoreMax, s.parola.spessore);
    const spazio = 0.035;
    // misure a dimensione 1
    const larghezze = [...testo].map((ch) => larghezzaTesto(ANTON, ch));
    const larga = larghezze.reduce((a, b) => a + b, 0) + spazio * (larghezze.length - 1);
    const prova = new TextGeometry("H", { font: ANTON, size: 1, depth: 0.1, curveSegments: 4 });
    prova.computeBoundingBox();
    const alta = prova.boundingBox!.max.y - prova.boundingBox!.min.y;
    prova.dispose();
    const k = Math.min(PAROLA.larghezzaMax / larga, PAROLA.altezzaMax / alta);
    // le parole lunghe verrebbero basse: si allungano in altezza come nei manifesti, senza esagerare
    const allunga = Math.min(1.4, PAROLA.altezzaMax / (alta * k));
    const faccia = materiale(s.parola.materiale, s.colori.parola);
    const fianco = materiale(s.parola.materiale, s.colori.fianco);
    const r = caso(s.seme + 7);
    let x = -larga / 2;
    [...testo].forEach((ch, i) => {
      const w = larghezze[i]!;
      if (ch.trim()) {
        const geo = new TextGeometry(ch, { font: ANTON, size: 1, depth: spessore / k, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 2 });
        geo.computeBoundingBox();
        const centroX = (geo.boundingBox!.min.x + geo.boundingBox!.max.x) / 2;
        const centroZ = (geo.boundingBox!.min.z + geo.boundingBox!.max.z) / 2;
        // il perno della lettera e' al centro della sua base: cosi' salta e si schiaccia da terra
        geo.translate(-centroX, 0, -centroZ);
        const mesh = new THREE.Mesh(geo, [faccia, fianco]);
        mesh.castShadow = true; mesh.receiveShadow = true;
        const cx = (x + centroX) * k;
        mesh.position.set(cx, 0, 0);
        mesh.userData.k = k;
        mesh.userData.ky = k * allunga;
        set.parola.add(mesh);
        set.lettere.push({ mesh, x: cx, indice: set.lettere.length, fase: r() * Math.PI * 2 });
      }
      x += w + spazio;
    });
    set.parola.position.set(0, BASAMENTO.altezza, 0);
  }

  function basamentoEFrase(s: Scena, mondo: THREE.Group): void {
    const r = caso(s.seme + 53);
    const base = new THREE.Mesh(new RoundedBoxGeometry(BASAMENTO.larghezza, BASAMENTO.altezza, BASAMENTO.profondita, 4, 0.14), new THREE.MeshLambertMaterial({ color: s.colori.inchiostro }));
    base.position.set(0, BASAMENTO.altezza / 2, 0);
    base.castShadow = true; base.receiveShadow = true;
    mondo.add(base);
    const frase = s.frase.trim();
    if (!frase) return;
    // la dimensione piu' grande che fa stare la frase in una o due righe
    const largaMax = BASAMENTO.larghezza - 1.3;
    let dim = 0.78, righe: string[] | null = null;
    for (; dim >= 0.3; dim -= 0.04) {
      righe = spezza(JAKARTA, frase, largaMax / dim, 1) ?? (dim <= 0.62 ? spezza(JAKARTA, frase, largaMax / dim, 2) : null);
      if (righe) break;
    }
    if (!righe) { righe = (spezza(JAKARTA, frase, largaMax / 0.3, 3) ?? [frase]).slice(0, 3); dim = 0.3; }
    const largaRiga = Math.max(...righe.map((x) => larghezzaTesto(JAKARTA, x))) * dim;
    const w = Math.min(BASAMENTO.larghezza - 0.5, largaRiga + 1.0);
    const h = Math.min(BASAMENTO.altezza - 0.5, righe.length * dim * 1.32 + 0.55);
    const striscia = new THREE.Group();
    const carta = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(w, h, 0.08), 6), new THREE.MeshLambertMaterial({ color: s.colori.carta }));
    carta.receiveShadow = true;
    const ombra = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(w, h, 0.08), 6), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
    ombra.position.set(0.07, -0.08, -0.012);
    const scritta = testoPiatto(JAKARTA, righe, dim, s.colori.inchiostro);
    scritta.position.z = 0.012;
    striscia.add(ombra, carta, scritta);
    striscia.position.set(0, BASAMENTO.altezza / 2, BASAMENTO.profondita / 2 + 0.03);
    striscia.rotation.z = mescola(-0.022, 0.022, r());
    mondo.add(striscia);
  }

  function solido(e: ElementoScena, alt: number): THREE.Mesh {
    const m = alt / 2;
    let geo: THREE.BufferGeometry;
    switch (e.solido) {
      case "sfera": geo = new THREE.SphereGeometry(m, 40, 28); break;
      case "cilindro": geo = new THREE.CylinderGeometry(m * 0.62, m * 0.62, alt, 40); break;
      case "cono": geo = new THREE.ConeGeometry(m * 0.75, alt, 40); break;
      case "moneta": geo = new THREE.CylinderGeometry(m, m, alt * 0.16, 48).rotateX(Math.PI / 2); break;
      case "anello": geo = new THREE.TorusGeometry(m * 0.72, m * 0.28, 22, 56); break;
      case "pillola": geo = new THREE.CapsuleGeometry(m * 0.42, alt * 0.58, 10, 28).rotateZ(Math.PI / 2); break;
      default: geo = new RoundedBoxGeometry(alt * 0.82, alt * 0.82, alt * 0.82, 4, alt * 0.07);
    }
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: e.colore, roughness: 0.42, metalness: e.solido === "moneta" || e.solido === "anello" ? 0.55 : 0.04 }));
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  function ritaglio(e: ElementoScena, img: { url: string; larghezza: number; altezza: number }, alt: number, larga: number, carta: string): THREE.Group {
    const gr = new THREE.Group();
    const bordo = 0.045; // spessore del bordo di carta, rispetto all'altezza
    const mx = (bordo * alt) / larga, my = bordo;
    const uniforms = { mappa: { value: null as THREE.Texture | null }, colore: { value: new THREE.Color(carta) }, raggio: { value: new THREE.Vector2(mx, my) }, margine: { value: new THREE.Vector2(mx * 1.15, my * 1.15) } };
    const matBordo = new THREE.ShaderMaterial({ uniforms, vertexShader: BORDO_VERT, fragmentShader: BORDO_FRAG, side: THREE.DoubleSide });
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(larga * (1 + 2.3 * mx), alt * (1 + 2.3 * my)), matBordo);
    fondo.position.z = -0.02;
    const matFoto = new THREE.MeshBasicMaterial({ transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
    const foto = new THREE.Mesh(new THREE.PlaneGeometry(larga, alt), matFoto);
    // l'ombra segue la sagoma vera, non il rettangolo
    const profondita = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
    foto.castShadow = true;
    foto.customDepthMaterial = profondita;
    gr.add(fondo, foto);
    gr.visible = false;
    attese.push(new Promise<void>((fatto) => {
      caricatore.load(img.url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        uniforms.mappa.value = tex; matFoto.map = tex; profondita.map = tex;
        matFoto.needsUpdate = true; profondita.needsUpdate = true;
        gr.visible = true;
        fatto();
        disegna(ultimoT);
      }, undefined, () => fatto()); // immagine non trovata: la scena esce comunque, senza quel ritaglio
    }));
    return gr;
  }

  /**
   * Un logo ufficiale: il file com'e', dritto, su un cartellino di carta (chiaro o scuro). Nessun bordo sulla sagoma,
   * nessun ritocco. Gli SVG vengono disegnati grandi su una tela cosi' restano nitidi a qualsiasi misura.
   */
  function logo(e: ElementoScena, img: { url: string; larghezza: number; altezza: number }, alt: number, larga: number): THREE.Group {
    const gr = new THREE.Group();
    // il cartellino e' lo spazio assegnato (larga x alt); il logo sta dentro, con aria uguale su tutti i lati
    const aria = (alt * ARIA_LOGO) / (1 + 2 * ARIA_LOGO);
    const carta = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(larga, alt, aria * 0.5), 8), new THREE.MeshLambertMaterial({ color: e.colore, side: THREE.DoubleSide }));
    carta.castShadow = true; carta.receiveShadow = true;
    const mat = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
    const k = Math.min((larga - 2 * aria) / img.larghezza, (alt - 2 * aria) / img.altezza); // proporzioni del file, mai deformate
    const piano = new THREE.Mesh(new THREE.PlaneGeometry(img.larghezza * k, img.altezza * k), mat);
    piano.position.z = 0.02;
    piano.renderOrder = 2;
    gr.add(carta, piano);
    gr.visible = false;
    attese.push(new Promise<void>((fatto) => {
      const pronto = (tex: THREE.Texture): void => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        mat.map = tex; mat.needsUpdate = true;
        gr.visible = true;
        fatto();
        disegna(ultimoT);
      };
      if (/\.svg(\?|$)/i.test(img.url)) {
        const im = new Image();
        im.onload = () => {
          const lato = 1536, k = lato / Math.max(img.larghezza, img.altezza);
          const tela = document.createElement("canvas");
          tela.width = Math.max(1, Math.round(img.larghezza * k)); tela.height = Math.max(1, Math.round(img.altezza * k));
          try { tela.getContext("2d")!.drawImage(im, 0, 0, tela.width, tela.height); pronto(new THREE.CanvasTexture(tela)); }
          catch { fatto(); } // file non disegnabile: la scena esce senza logo, mai con un logo rifatto
        };
        im.onerror = () => fatto();
        im.src = img.url;
      } else caricatore.load(img.url, pronto, undefined, () => fatto());
    }));
    return gr;
  }

  function etichetta(e: ElementoScena, alt: number, s: Scena): { gruppo: THREE.Group; larga: number } {
    const testo = (e.testo ?? "").trim();
    const dim = alt * 0.46;
    const larga = larghezzaTesto(JAKARTA, testo) * dim + alt * 0.9;
    const gr = new THREE.Group();
    const forma = rettangoloTondo(larga, alt, alt * 0.14);
    const carta = new THREE.Mesh(new THREE.ShapeGeometry(forma, 8), new THREE.MeshLambertMaterial({ color: e.colore, side: THREE.DoubleSide }));
    carta.castShadow = true; carta.receiveShadow = true;
    const scritta = testoPiatto(JAKARTA, [testo], dim, chiaro(e.colore) ? s.colori.inchiostro : s.colori.carta);
    scritta.position.z = 0.015;
    gr.add(carta, scritta);
    return { gruppo: gr, larga };
  }

  function costruisci(d: SceneDaDisegnare["scene"][number]): SetVivo {
    const s = d.scena;
    const mondo = new THREE.Group();
    mondo.matrixAutoUpdate = false;
    const luce = new THREE.DirectionalLight(0xffffff, 1.7);
    const v = versoDi(s.seme + 5);
    luce.position.set(-v * 11, 25, 30);
    luce.target.position.set(0, 3, -2);
    luce.castShadow = true;
    luce.shadow.mapSize.set(2048, 2048);
    Object.assign(luce.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 2, far: 110 });
    luce.shadow.bias = -0.0006;
    luce.shadow.normalBias = 0.05;
    luce.shadow.radius = 3.5;
    mondo.add(luce, luce.target);

    const set: SetVivo = { dati: d, mondo, lettere: [], parola: new THREE.Group(), elementi: [], luce };
    stanza(s, mondo);
    basamentoEFrase(s, mondo);
    parolaConSpessore(s, set);
    mondo.add(set.parola);

    s.elementi.forEach((e, i) => {
      let gruppo: THREE.Group;
      let proporzione = 1;
      if (e.tipo === "ritaglio") {
        const img = e.media ? d.immagini[e.media] : undefined;
        if (!img || img.larghezza < 1 || img.altezza < 1) return;
        proporzione = proporzioneImmagine(img.larghezza, img.altezza, img.logo);
        const p = postoElemento(g, e, proporzione, i, s.seme);
        gruppo = img.logo ? logo(e, img, p.altezza, p.larghezza) : ritaglio(e, img, p.altezza, p.larghezza, s.colori.carta);
      } else if (e.tipo === "etichetta") {
        const p0 = postoElemento(g, e, 1, i, s.seme);
        const et = etichetta(e, p0.altezza, s);
        gruppo = et.gruppo;
        proporzione = et.larga / p0.altezza;
      } else {
        const p0 = postoElemento(g, e, 1, i, s.seme);
        gruppo = new THREE.Group();
        gruppo.add(solido(e, p0.altezza));
      }
      const p = postoElemento(g, e, proporzione, i, s.seme);
      const perno = new THREE.Group();
      perno.add(gruppo);
      gruppo.rotation.z = (e.rotazione * Math.PI) / 180;
      mondo.add(perno);
      set.elementi.push({ dati: e, gruppo: perno, x: p.x, y: p.y, z: p.z, fase: p.fase, lato: p.x < 0 ? -1 : 1 });
    });
    mondo.visible = false;
    scena3d.add(mondo);
    return set;
  }

  const sets = dati.scene.map(costruisci);
  const pronto = Promise.all(attese).then(() => undefined);
  // HyperFrames aspetta questa promessa prima di catturare i fotogrammi.
  const w = window as unknown as { __hf?: { buildReady?: Record<string, Promise<void>> } };
  w.__hf = w.__hf ?? {};
  w.__hf.buildReady = w.__hf.buildReady ?? {};
  w.__hf.buildReady["apex-scene"] = pronto;

  // ---------- disegno di un istante ----------

  function trova(f: number): SetVivo | null {
    for (const s of sets) if (f >= s.dati.inizio && f < s.dati.inizio + s.dati.durata) return s;
    return null;
  }

  function posa(set: SetVivo, fLocale: number): StatoTransizione {
    const d = set.dati, s = d.scena, fps = dati.fps;
    const t = statoTransizione(s, d.durata, fLocale, d.prima, d.dopo);
    set.mondo.matrix.copy(matriceMondo(g, t));
    set.mondo.matrixWorldNeedsUpdate = true;
    camera(g, s, d.durata, fLocale, t, fps, cam);

    // parola: alla prima immagine e' gia' al suo posto e leggibile, poi "atterra"; a ogni secondo un colpo
    const b = battito(fLocale, fps);
    const sec = fLocale / fps;
    for (const l of set.lettere) {
      const k = l.mesh.userData.k as number, ky = l.mesh.userData.ky as number;
      // alla prima immagine la parola e' gia' intera e al suo posto: "atterra" allungata e si assesta
      const arrivo = rimbalzoMorbido(limita((fLocale - l.indice * 0.9) / (0.3 * fps), 0, 1), 2.6);
      const salto = b * ((l.indice + Math.floor(sec)) % 2 === 0 ? 0.32 : 0.12) * s.energia;
      const sx = mescola(0.94, 1, arrivo) * (1 + b * 0.035);
      const sy = mescola(1.16, 1, arrivo) * (1 + b * 0.07) * (1 + Math.sin(sec * 2.3 + l.fase) * 0.012);
      l.mesh.scale.set(k * sx, ky * sy, k);
      l.mesh.position.y = salto;
      l.mesh.rotation.z = Math.sin(sec * 1.7 + l.fase) * 0.012 * s.energia;
    }

    for (const e of set.elementi) {
      const ent = entrataElemento(e.dati.entrata, fLocale - e.dati.ritardo, fps, e.lato);
      e.gruppo.visible = ent.visibile;
      if (!ent.visibile) continue;
      const m = motoElemento(e.dati.moto, Math.max(0, (fLocale - e.dati.ritardo) / fps), e.fase);
      e.gruppo.position.set(e.x + ent.dx, e.y + ent.dy + m.dy, e.z + ent.dz);
      e.gruppo.rotation.set(0, ent.rotY + m.rotY, ent.rotZ + m.rotZ);
      e.gruppo.scale.setScalar(ent.scala * m.scala * (1 + b * 0.04));
    }
    return t;
  }

  function disegnaTelo(set: SetVivo, t: StatoTransizione, fLocale: number): void {
    if (t.telo.tipo === "nessuno" || t.telo.opacita <= 0) return;
    // il telo appartiene alla scena che entra: durante l'uscita usa i colori di quella dopo
    const esce = fLocale > set.dati.durata / 2 && set.dati.dopo;
    const colori = esce ? set.dati.dopo!.colori : set.dati.scena.colori;
    const seme = esce ? set.dati.dopo!.seme : set.dati.scena.seme;
    const v = versoDi(seme);
    matTelo.color.set(t.telo.tinta === "bianco" ? "#FFFFFF" : colori[t.telo.tinta]);
    matTelo.opacity = t.telo.opacita;
    const a = g.aspetto;
    ombraTelo.visible = t.telo.tipo !== "pieno";
    if (t.telo.tipo === "pieno") {
      telo.scale.set(2 * a, 2, 1); telo.position.set(0, 0, 0); telo.rotation.z = 0;
    } else if (t.telo.tipo === "sale") {
      const alto = 2.3;
      telo.scale.set(2.6 * a, alto, 1); telo.rotation.z = v * 0.05;
      telo.position.set(0, t.telo.posizione * (1 + alto / 2 + 0.12), 0);
    } else {
      // foglio di traverso: largo quanto basta a coprire gli angoli, non di piu'
      const largo = 2 * a + 1.1;
      telo.scale.set(largo, 4.2, 1); telo.rotation.z = v * 0.42;
      telo.position.set(v * t.telo.posizione * (a + largo / 2 + 0.95), 0, 0);
    }
    ombraTelo.scale.copy(telo.scale).multiplyScalar(1.012);
    ombraTelo.rotation.copy(telo.rotation);
    ombraTelo.position.copy(telo.position).add(new THREE.Vector3(0.012, -0.018, 0));
    camFinale.left = -a; camFinale.right = a; camFinale.updateProjectionMatrix();
    renderer.render(scenaTelo, camFinale);
    camFinale.left = -1; camFinale.right = 1; camFinale.updateProjectionMatrix();
  }

  function campione(f: number, principale: SetVivo): void {
    let set = trova(f);
    let fLocale: number;
    if (set) fLocale = f - set.dati.inizio;
    else { set = principale; fLocale = limita(f - set.dati.inizio, 0, set.dati.durata - 0.001); }
    for (const s of sets) s.mondo.visible = s === set;
    // le ombre si ricalcolano una volta per fotogramma (e quando cambia il set), non a ogni campione
    if (set !== setDelleOmbre) { renderer.shadowMap.needsUpdate = true; setDelleOmbre = set; }
    const t = posa(set, fLocale);
    renderer.setRenderTarget(bersaglio);
    renderer.setClearColor(set.dati.scena.colori.carta, 1);
    renderer.clear();
    renderer.render(scena3d, cam);
    disegnaTelo(set, t, fLocale);
  }

  function disegna(tempo: number): void {
    ultimoT = tempo;
    setDelleOmbre = null;
    const f = Math.round(tempo * dati.fps * 1000) / 1000;
    const set = trova(f);
    if (!set) { if (canvas.style.visibility !== "hidden") canvas.style.visibility = "hidden"; return; }
    if (canvas.style.visibility !== "visible") canvas.style.visibility = "visible";
    // la sfocatura di movimento serve solo quando qualcosa corre: durante le transizioni
    const fl = f - set.dati.inizio;
    const mIn = set.dati.prima ? Math.floor(set.dati.scena.durataEntrata / 2) : 0;
    const mOut = set.dati.dopo ? Math.floor(set.dati.dopo.durataEntrata / 2) : 0;
    const veloce = fl < mIn + 0.5 || fl > set.dati.durata - mOut - 0.5;
    const n = veloce ? (dati.scalaPixel < 1 ? CAMPIONI_SFOCATURA / 2 : CAMPIONI_SFOCATURA) : 1;
    if (n === 1) {
      campione(f, set);
      matFinale.map = bersaglio.texture;
    } else {
      matSomma.opacity = 1 / n;
      for (let i = 0; i < n; i++) {
        campione(f + ((i + 0.5) / n - 0.5) * OTTURATORE, set);
        renderer.setRenderTarget(somma);
        if (i === 0) { renderer.setClearColor(0x000000, 1); renderer.clear(); }
        renderer.render(scenaSomma, camFinale);
      }
      matFinale.map = somma.texture;
    }
    renderer.setRenderTarget(null);
    renderer.render(scenaFinale, camFinale);
  }

  return { disegna, pronto };
}
