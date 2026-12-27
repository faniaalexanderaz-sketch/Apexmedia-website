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
import { ARIA_LOGO, BASAMENTO, PAROLA, STANZA, camera, geometria, matriceMondo, postoElemento, proporzioneElemento, proporzioneImmagine, statoTransizione, type Geometria, type Vicina } from "./disposizione";
import { caso, limita, mescola, rimbalzoMorbido } from "./matematica";
import { battito, entrataElemento, motoElemento, versoDi } from "./moto";
import { SALITA, crescitaColonna, durataCrescita, fretta, numeroNellaParola, parolaCheConta, scriviNumero, testoContatore, testoPiuLargo } from "./numeri";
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

// Filtro finale delle transizioni digitali: lavora sull'immagine gia' disegnata. Tutto dipende da `forza` e dal passo, mai dall'orologio.
const FILTRO_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FILTRO_FRAG = `
uniform sampler2D mappa; uniform int tipo; uniform float forza; uniform float aspetto; uniform float passo;
varying vec2 vUv;
float caso(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 uv = vUv;
  vec3 c;
  if (tipo == 1) {
    // mosaico: da nitido a tessere grandi un sesto dello schermo
    float n = mix(220.0, 5.0, pow(forza, 0.55));
    vec2 q = vec2(n, n / aspetto);
    c = texture2D(mappa, (floor(uv * q) + 0.5) / q).rgb;
  } else if (tipo == 2) {
    // i tre colori si allontanano dal centro, ognuno con il suo ingrandimento
    vec2 d = uv - 0.5;
    float k = forza * forza;
    c.r = texture2D(mappa, 0.5 + d * (1.0 - 0.42 * k) + vec2(0.16 * k, 0.0)).r;
    c.g = texture2D(mappa, 0.5 + d * (1.0 + 0.10 * k)).g;
    c.b = texture2D(mappa, 0.5 + d * (1.0 + 0.55 * k) - vec2(0.16 * k, 0.0)).b;
    c = mix(c, vec3(dot(c, vec3(0.333))) + (c - dot(c, vec3(0.333))) * 1.6, k);
  } else if (tipo == 3) {
    // righe che scappano di lato: ogni fascia ha il suo spostamento, che cambia a scatti con il passo
    float fascia = floor(uv.y * mix(14.0, 34.0, caso(vec2(passo, 3.0))));
    float salto = (caso(vec2(fascia, passo)) - 0.5) * 2.0;
    float soglia = 1.0 - forza;
    float sposta = abs(salto) > soglia * 0.9 ? salto * forza * 0.9 : salto * forza * 0.08;
    vec2 u = vec2(fract(uv.x + sposta), uv.y);
    float sep = 0.03 * forza;
    c = vec3(texture2D(mappa, vec2(fract(u.x + sep), u.y)).r, texture2D(mappa, u).g, texture2D(mappa, vec2(fract(u.x - sep), u.y)).b);
    c *= 1.0 - 0.18 * forza * step(0.5, fract(uv.y * 160.0));
  } else {
    c = texture2D(mappa, uv).rgb;
    if (tipo == 4) c = mix(c, vec3(1.0) - c, forza);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
const TIPI_FILTRO = { nessuno: 0, pixel: 1, colori: 2, disturbo: 3, inverti: 4 } as const;

/** Quanti secondi impiega il numero di una parola a salire (solo con `parola.conta`). */
const SALITA_PAROLA = 0.9;
/** Lato di una piastrella della trama, in unita' di scena. */
const PIASTRELLA = { carta: 14, griglia: 8 } as const;

/**
 * Trama delle superfici: una tela disegnata dal seme che moltiplica il colore pieno (bianco = colore com'e').
 * "carta" e' una grana con fibre, "griglia" un foglio a quadretti. Stesso seme, stessa tela.
 */
function telaTrama(tipo: Scena["trama"], seme: number): THREE.CanvasTexture | null {
  if (tipo === "liscia") return null;
  const lato = 512;
  const tela = document.createElement("canvas");
  tela.width = lato; tela.height = lato;
  const c = tela.getContext("2d")!;
  const r = caso(seme + 4242);
  if (tipo === "carta") {
    const dati = c.createImageData(lato, lato);
    for (let i = 0; i < dati.data.length; i += 4) {
      const v = 255 - Math.floor(r() * r() * 52);
      dati.data[i] = v; dati.data[i + 1] = v; dati.data[i + 2] = v; dati.data[i + 3] = 255;
    }
    c.putImageData(dati, 0, 0);
    c.lineCap = "round";
    for (let i = 0; i < 1100; i++) {
      const x = r() * lato, y = r() * lato, a = r() * Math.PI, l = 5 + r() * 22;
      c.strokeStyle = `rgba(0,0,0,${(0.03 + r() * 0.08).toFixed(3)})`;
      c.lineWidth = 0.7 + r() * 1.1;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  } else {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, lato, lato);
    const riga = (p: number, spessore: number, forza: number): void => {
      c.fillStyle = `rgba(0,0,0,${forza})`;
      c.fillRect(p - spessore / 2, 0, spessore, lato); c.fillRect(0, p - spessore / 2, lato, spessore);
    };
    for (let i = 0; i <= 8; i++) riga((i * lato) / 8, 2.5, 0.1);
    for (const p of [0, lato / 2, lato]) riga(p, 6, 0.13);
  }
  const t = new THREE.CanvasTexture(tela);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Ripete la trama su una superficie di misure date (le coordinate della tela vanno da 0 a 1 su tutta la superficie). */
function ripeti(geo: THREE.BufferGeometry, larga: number, alta: number, piastrella: number): void {
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (larga / piastrella), uv.getY(i) * (alta / piastrella));
  uv.needsUpdate = true;
}

interface ElementoVivo { dati: ElementoScena; gruppo: THREE.Group; x: number; y: number; z: number; fase: number; lato: number; fretta: number; aggiorna?: (tau: number) => void }
interface LetteraViva { mesh: THREE.Mesh; x: number; indice: number; fase: number; car: number }
/** Una parola con il numero che sale: il testo finito, dove sta il numero e le forme delle dieci cifre. */
interface Conta { testo: string; da: number; a: number; cifre: Map<string, THREE.BufferGeometry> }
interface SetVivo {
  dati: SceneDaDisegnare["scene"][number];
  mondo: THREE.Group;
  lettere: LetteraViva[];
  parola: THREE.Group;
  elementi: ElementoVivo[];
  luce: THREE.DirectionalLight;
  conta: Conta | null;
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
  const emisfero = new THREE.HemisphereLight(0xffffff, 0xf1eef8, 1.92);
  scena3d.add(emisfero);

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
  const quadroFinale: THREE.Mesh<THREE.PlaneGeometry, THREE.Material> = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matFinale);
  scenaFinale.add(quadroFinale);
  const matFiltro = new THREE.ShaderMaterial({
    uniforms: { mappa: { value: null as THREE.Texture | null }, tipo: { value: 0 }, forza: { value: 0 }, aspetto: { value: W / H }, passo: { value: 0 } },
    vertexShader: FILTRO_VERT, fragmentShader: FILTRO_FRAG, depthTest: false, depthWrite: false, toneMapped: false,
  });

  // Telo delle transizioni di carta e di luce: sta davanti a tutto, in coordinate dello schermo.
  const scenaTelo = new THREE.Scene();
  const matTelo = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false });
  const matOmbraTelo = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthTest: false, depthWrite: false });
  const ombraTelo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matOmbraTelo);
  const telo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matTelo);
  scenaTelo.add(ombraTelo, telo);
  // forme delle altre tende: disco e anello per il cerchio, tessere per barre e griglia (tutte dello stesso colore del telo)
  const discoTelo = new THREE.Mesh(new THREE.CircleGeometry(1, 96), matTelo);
  const anelloTelo = new THREE.Mesh(new THREE.RingGeometry(1, 40, 96, 1), matTelo);
  const TESSERE = 84;
  const tessere = Array.from({ length: TESSERE }, () => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matTelo));
  scenaTelo.add(discoTelo, anelloTelo, ...tessere);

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
    const buio = s.ambiente === "buio";
    const lato = s.ambiente === "stanza" ? STANZA.lato : 90;
    const fondo = s.ambiente === "aperto" || buio ? -70 : STANZA.parete;
    const opaco = (c: THREE.ColorRepresentation) => new THREE.MeshLambertMaterial({ color: c });
    // le grandi superfici portano la trama (carta ruvida o quadretti); il resto resta liscio
    const tela = telaTrama(s.trama, s.seme);
    // le superfici chiare, in piena luce, uscirebbero bianche bruciate: si scuriscono quel tanto che basta perche' la luce
    // le riporti al loro colore (la carta resta carta, e si vedono grana e quadretti). I colori pieni non cambiano.
    const conTrama = (c: THREE.ColorRepresentation) => {
      const col = new THREE.Color(c);
      const luce = 0.2126 * col.r + 0.7152 * col.g + 0.0722 * col.b;
      const u = limita((luce - 0.45) / 0.45, 0, 1);
      return new THREE.MeshLambertMaterial({ color: col.multiplyScalar(1 - 0.3 * u * u * (3 - 2 * u)), map: tela });
    };
    const piano = (w: number, h: number, mat: THREE.Material, trama = false) => {
      const geo = new THREE.PlaneGeometry(w, h);
      if (trama && tela && s.trama !== "liscia") ripeti(geo, w, h, PIASTRELLA[s.trama]);
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; return m;
    };

    const lungo = STANZA.davanti - fondo;
    const terra = piano(lato * 2, lungo, conTrama(s.ambiente === "fondale" ? parete : pavimento), true);
    terra.rotation.x = -Math.PI / 2;
    terra.position.set(0, 0, fondo + lungo / 2);
    mondo.add(terra);

    const muro = piano(lato * 2, STANZA.altezza, conTrama(parete), true);
    muro.position.set(0, STANZA.altezza / 2, fondo);
    mondo.add(muro);

    if (s.ambiente === "stanza") {
      for (const segno of [-1, 1]) {
        const fianco = piano(lungo, STANZA.altezza, conTrama(tinta(s.colori.parete, -0.07)), true);
        fianco.rotation.y = -segno * Math.PI / 2;
        fianco.position.set(segno * lato, STANZA.altezza / 2, fondo + lungo / 2);
        mondo.add(fianco);
      }
      // battiscopa e fasce: danno la misura della stanza e fanno leggere il movimento della camera
      const zoccolo = new THREE.Mesh(new THREE.BoxGeometry(lato * 2, 0.5, 0.16), opaco(tinta(s.colori.parete, -0.16)));
      zoccolo.position.set(0, 0.25, fondo + 0.08);
      mondo.add(zoccolo);
      // sui quadretti niente fasce: farebbero a pugni con le righe del foglio
      const quante = 3 + Math.floor(r() * 3);
      const fasce = s.trama === "griglia" ? 0 : quante;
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
      const geoCurva = new THREE.CylinderGeometry(6, 6, lato * 2, 24, 1, true, Math.PI, Math.PI / 2);
      if (tela && s.trama !== "liscia") ripeti(geoCurva, 6 * Math.PI / 2, lato * 2, PIASTRELLA[s.trama]);
      const curva = new THREE.Mesh(geoCurva, new THREE.MeshLambertMaterial({ color: parete, map: tela, side: THREE.BackSide }));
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
    if (s.ambiente !== "aperto" && !buio) {
      const disco = new THREE.Mesh(new THREE.CircleGeometry(mescola(5.5, 7, r()), 72), opaco(tinta(s.colori.parete, 0.07)));
      disco.position.set(mescola(-3, 3, r()), mescola(5.5, 8, r()), fondo + 0.06);
      disco.receiveShadow = true;
      mondo.add(disco);
    }
    // righe sul pavimento che puntano verso la camera: rendono evidente la profondita'
    // (al buio sono appena piu' chiare del pavimento: si vedono solo dove arriva la luce)
    const righe = opaco(tinta(s.ambiente === "fondale" ? s.colori.parete : s.colori.pavimento, buio ? 0.06 : -0.045));
    const passo = s.ambiente === "stanza" ? 5 : 7.5;
    for (let x = -lato + passo / 2; s.trama !== "griglia" && x < lato; x += passo) {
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
    // con il numero che sale le cifre hanno tutte la stessa larghezza: cambiando cifra niente si sposta
    const num = s.parola.conta && set.dati.inizio > 0 ? numeroNellaParola(testo) : null; // la prima immagine del video mostra gia' il numero vero
    const passoCifra = Math.max(...[..."0123456789"].map((c) => larghezzaTesto(ANTON, c)));
    const nelNumero = (i: number): boolean => num !== null && i >= num.inizio && i < num.fine;
    const larghezze = [...testo].map((ch, i) => (nelNumero(i) && /\d/.test(ch) ? passoCifra : larghezzaTesto(ANTON, ch)));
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
    // una lettera con il perno al centro della sua base: cosi' salta e si schiaccia da terra
    const lettera = (ch: string): { geo: THREE.BufferGeometry; centroX: number } => {
      const geo = new TextGeometry(ch, { font: ANTON, size: 1, depth: spessore / k, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 2 });
      geo.computeBoundingBox();
      const centroX = (geo.boundingBox!.min.x + geo.boundingBox!.max.x) / 2;
      const centroZ = (geo.boundingBox!.min.z + geo.boundingBox!.max.z) / 2;
      geo.translate(-centroX, 0, -centroZ);
      return { geo, centroX };
    };
    if (num) set.conta = { testo, da: num.inizio, a: num.fine, cifre: new Map([..."0123456789"].map((c) => [c, lettera(c).geo])) };
    [...testo].forEach((ch, i) => {
      const w = larghezze[i]!;
      if (ch.trim()) {
        const fatta = lettera(ch);
        const geo = fatta.geo;
        // una cifra che cambia sta al centro del suo posto; le altre lettere dove le mette il font
        const centroX = nelNumero(i) && /\d/.test(ch) ? w / 2 : fatta.centroX;
        const mesh = new THREE.Mesh(geo, [faccia, fianco]);
        mesh.castShadow = true; mesh.receiveShadow = true;
        const cx = (x + centroX) * k;
        mesh.position.set(cx, 0, 0);
        mesh.userData.k = k;
        mesh.userData.ky = k * allunga;
        set.parola.add(mesh);
        set.lettere.push({ mesh, x: cx, indice: set.lettere.length, fase: r() * Math.PI * 2, car: i });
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

  /** Un numero che sale su un cartellino. Le cifre hanno tutte la stessa larghezza: mentre cambiano niente balla. */
  function contatore(e: ElementoScena, alt: number, s: Scena): { gruppo: THREE.Group; larga: number; aggiorna: (tau: number) => void } {
    const n = e.numero!;
    const dim = alt * 0.6;
    const passoCifra = Math.max(...[..."0123456789"].map((c) => larghezzaTesto(ANTON, c)));
    const largo = (ch: string): number => (/\d/.test(ch) ? passoCifra : larghezzaTesto(ANTON, ch)) * dim;
    const largaTesto = (t: string): number => [...t].reduce((a, ch) => a + largo(ch), 0);
    const larga = largaTesto(testoPiuLargo(n)) + alt * 0.7;
    const gr = new THREE.Group();
    const carta = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(larga, alt, alt * 0.14), 8), new THREE.MeshLambertMaterial({ color: e.colore, side: THREE.DoubleSide }));
    carta.castShadow = true; carta.receiveShadow = true;
    const mat = new THREE.MeshBasicMaterial({ color: chiaro(e.colore) ? s.colori.inchiostro : s.colori.carta, side: THREE.DoubleSide });
    const forme = new Map<string, THREE.BufferGeometry>();
    const forma = (ch: string): THREE.BufferGeometry => {
      let g = forme.get(ch);
      if (!g) {
        g = new THREE.ShapeGeometry(ANTON.generateShapes(ch, dim), 6);
        g.computeBoundingBox();
        g.translate(-(g.boundingBox!.min.x + g.boundingBox!.max.x) / 2, 0, 0);
        forme.set(ch, g);
      }
      return g;
    };
    const zero = forma("0");
    const scritta = new THREE.Group();
    scritta.position.set(0, -(zero.boundingBox!.max.y - zero.boundingBox!.min.y) / 2, 0.015);
    gr.add(carta, scritta);
    const pezzi: THREE.Mesh[] = [];
    let mostrato = "";
    const aggiorna = (tau: number): void => {
      const testo = testoContatore(n, tau, dati.fps);
      if (testo === mostrato) return;
      mostrato = testo;
      const car = [...testo];
      let x = -largaTesto(testo) / 2;
      car.forEach((ch, i) => {
        let m = pezzi[i];
        if (!m) { m = new THREE.Mesh(zero, mat); pezzi[i] = m; scritta.add(m); }
        const w = largo(ch);
        m.visible = ch.trim() !== "";
        if (m.visible) { m.geometry = forma(ch); m.position.x = x + w / 2; }
        x += w;
      });
      for (let i = car.length; i < pezzi.length; i++) pezzi[i]!.visible = false;
    };
    aggiorna(0);
    return { gruppo: gr, larga, aggiorna };
  }

  /** Grafico a colonne che cresce: una base con i nomi, le colonne che salgono una dopo l'altra, il valore su un cartellino. */
  function barre(e: ElementoScena, alt: number, s: Scena): { gruppo: THREE.Group; aggiorna: (tau: number) => void } {
    const voci = e.valori!;
    const u = alt / 4.2;
    const bw = 0.85 * u, passo = 1.15 * u, larga = (voci.length * 0.85 + (voci.length - 1) * 0.3 + 0.7) * u;
    const baseH = 0.62 * u, maxH = 2.6 * u, chipH = 0.5 * u, fondo = -alt / 2;
    const gr = new THREE.Group();
    // la base e' di carta, come la striscia della frase: si stacca da qualunque sfondo, anche scuro
    const base = new THREE.Mesh(new RoundedBoxGeometry(larga, baseH, 1.1 * u, 3, 0.07 * u), new THREE.MeshLambertMaterial({ color: s.colori.carta }));
    base.position.y = fondo + baseH / 2;
    base.castShadow = true; base.receiveShadow = true;
    gr.add(base);
    const massimo = Math.max(...voci.map((v) => v.valore), 1e-9);
    const interi = voci.every((v) => Number.isInteger(v.valore));
    const sullaBase = chiaro(s.colori.carta) ? s.colori.inchiostro : "#FFFFFF";
    const colonne = voci.map((v, i) => {
      const x = (i - (voci.length - 1) / 2) * passo;
      const alta = Math.max(0.02 * u, maxH * (v.valore / massimo));
      const geo = new THREE.BoxGeometry(bw, 1, bw).translate(0, 0.5, 0);
      const col = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? new THREE.Color(e.colore) : tinta(e.colore, 0.06), roughness: 0.5, metalness: 0.03 }));
      col.position.set(x, fondo + baseH, 0);
      col.castShadow = true; col.receiveShadow = true;
      // il nome sotto, sulla faccia davanti della base: se e' lungo si stringe, non esce mai dal suo posto
      const nome = v.etichetta.trim();
      if (nome) {
        const dim = 0.26 * u;
        const scritta = testoPiatto(JAKARTA, [nome], dim, sullaBase);
        const w = larghezzaTesto(JAKARTA, nome) * dim;
        if (w > passo * 0.94) scritta.scale.x = (passo * 0.94) / w;
        scritta.position.set(x, fondo + baseH / 2, 0.55 * u + 0.012);
        gr.add(scritta);
      }
      // il valore su un cartellino di carta che sta sopra la colonna
      const cifra = scriviNumero(v.valore, interi ? 0 : 1);
      const dimV = 0.3 * u;
      const cartellino = new THREE.Group();
      const wc = larghezzaTesto(ANTON, cifra) * dimV + 0.34 * u;
      const fogl = new THREE.Mesh(new THREE.ShapeGeometry(rettangoloTondo(wc, chipH, 0.08 * u), 6), new THREE.MeshLambertMaterial({ color: s.colori.carta, side: THREE.DoubleSide }));
      fogl.castShadow = true;
      const numero = testoPiatto(ANTON, [cifra], dimV, sullaBase);
      numero.position.z = 0.012;
      cartellino.add(fogl, numero);
      cartellino.position.set(x, 0, bw / 2 + 0.02);
      gr.add(col, cartellino);
      return { col, cartellino, alta };
    });
    const aggiorna = (tau: number): void => {
      const sec = tau / dati.fps;
      colonne.forEach((c, i) => {
        const k = crescitaColonna(i, sec);
        c.col.scale.y = Math.max(0.001, c.alta * k);
        c.col.visible = k > 0;
        // il cartellino spunta quando la colonna e' quasi arrivata e resta appoggiato sopra
        const spunta = limita((k - 0.75) / 0.25, 0, 1);
        c.cartellino.visible = spunta > 0;
        c.cartellino.scale.setScalar(Math.max(0.001, spunta));
        c.cartellino.position.y = fondo + baseH + c.alta * k + 0.1 * u + chipH / 2;
      });
    };
    aggiorna(0);
    return { gruppo: gr, aggiorna };
  }

  /**
   * Un telefono dal disegno originale (nessun marchio): una lastra con gli angoli tondi e lo schermo acceso.
   * Sullo schermo va l'immagine scelta dalla libreria, riempita dall'alto; senza immagine resta del colore dell'elemento.
   */
  function telefono(e: ElementoScena, img: { url: string; larghezza: number; altezza: number } | undefined, alt: number): THREE.Group {
    const gr = new THREE.Group();
    const w = alt * 0.49, sp = alt * 0.04, raggio = alt * 0.06, smusso = sp * 0.2;
    const corpo = new THREE.Mesh(
      new THREE.ExtrudeGeometry(rettangoloTondo(w, alt, raggio), { depth: sp, bevelEnabled: true, bevelThickness: smusso, bevelSize: smusso, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -sp / 2),
      new THREE.MeshStandardMaterial({ color: img ? "#17171B" : e.colore, roughness: 0.35, metalness: 0.4 }),
    );
    corpo.castShadow = true; corpo.receiveShadow = true;
    const sw = w * 0.93, sh = alt * 0.965;
    const geoSchermo = new THREE.ShapeGeometry(rettangoloTondo(sw, sh, raggio * 0.82), 10);
    const pos = geoSchermo.getAttribute("position"), uv = geoSchermo.getAttribute("uv");
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / sw + 0.5, pos.getY(i) / sh + 0.5);
    const matSchermo = new THREE.MeshBasicMaterial({ color: img ? 0x0c0c10 : tinta(e.colore, 0.22), toneMapped: false });
    const schermo = new THREE.Mesh(geoSchermo, matSchermo);
    schermo.position.z = sp / 2 + smusso + 0.006;
    const occhio = new THREE.Mesh(new THREE.CircleGeometry(alt * 0.011, 20), new THREE.MeshBasicMaterial({ color: 0x0a0a0c, toneMapped: false }));
    occhio.position.set(0, sh / 2 - alt * 0.03, sp / 2 + smusso + 0.012);
    gr.add(corpo, schermo, occhio);
    if (img) attese.push(new Promise<void>((fatto) => {
      caricatore.load(img.url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        // l'immagine riempie lo schermo senza deformarsi: di una piu' alta si vede la parte in alto, di una piu' larga il centro
        const ri = img.larghezza / Math.max(1, img.altezza), rs = sw / sh;
        if (ri > rs) { tex.repeat.set(rs / ri, 1); tex.offset.set((1 - rs / ri) / 2, 0); }
        else { tex.repeat.set(1, ri / rs); tex.offset.set(0, 1 - ri / rs); }
        matSchermo.map = tex; matSchermo.color.set(0xffffff); matSchermo.needsUpdate = true;
        fatto();
        disegna(ultimoT);
      }, undefined, () => fatto()); // immagine non trovata: resta lo schermo spento, mai un'immagine inventata
    }));
    return gr;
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

    if (s.ambiente === "buio") {
      // al buio: poca luce diffusa e un faro dall'alto che fa una pozza di luce sulla parola
      luce.intensity = 0.3;
      luce.castShadow = false;
      const faro = new THREE.SpotLight(0xffffff, 3.6, 0, 0.5, 0.8, 0);
      faro.position.set(-v * 5, 30, 20);
      faro.target.position.set(0, 3.2, 0);
      faro.castShadow = true;
      faro.shadow.mapSize.set(2048, 2048);
      Object.assign(faro.shadow.camera, { near: 5, far: 95 });
      faro.shadow.bias = -0.0006;
      faro.shadow.normalBias = 0.05;
      faro.shadow.radius = 4;
      mondo.add(faro, faro.target);
    }

    const set: SetVivo = { dati: d, mondo, lettere: [], parola: new THREE.Group(), elementi: [], luce, conta: null };
    stanza(s, mondo);
    basamentoEFrase(s, mondo);
    parolaConSpessore(s, set);
    mondo.add(set.parola);

    s.elementi.forEach((e, i) => {
      let gruppo: THREE.Group;
      let proporzione = 1;
      let aggiorna: ((tau: number) => void) | undefined;
      if (e.tipo === "contatore") {
        if (!e.numero) return;
        const c = contatore(e, postoElemento(g, e, 1, i, s.seme).altezza, s);
        gruppo = c.gruppo; aggiorna = c.aggiorna;
        proporzione = c.larga / postoElemento(g, e, 1, i, s.seme).altezza;
      } else if (e.tipo === "barre") {
        if (!e.valori || e.valori.length < 2) return;
        proporzione = proporzioneElemento(e);
        const b = barre(e, postoElemento(g, e, proporzione, i, s.seme).altezza, s);
        gruppo = b.gruppo; aggiorna = b.aggiorna;
      } else if (e.tipo === "telefono") {
        const img = e.media ? d.immagini[e.media] : undefined;
        proporzione = proporzioneElemento(e);
        gruppo = telefono(e, img && img.larghezza > 0 && img.altezza > 0 ? img : undefined, postoElemento(g, e, proporzione, i, s.seme).altezza);
      } else if (e.tipo === "ritaglio") {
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
      const resto = (d.durata - e.ritardo) / dati.fps;
      const corsa = e.tipo === "contatore" ? fretta(SALITA, resto) : e.tipo === "barre" ? fretta(durataCrescita(e.valori?.length ?? 2), resto) : 1;
      set.elementi.push({ dati: e, gruppo: perno, x: p.x, y: p.y, z: p.z, fase: p.fase, lato: p.x < 0 ? -1 : 1, fretta: corsa, ...(aggiorna ? { aggiorna } : {}) });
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
    // il numero dentro la parola sale da zero: ogni cifra prende la forma giusta per l'istante, le altre lettere non si toccano
    if (set.conta) {
      const adesso = parolaCheConta(set.conta.testo, (fLocale / (SALITA_PAROLA * fps)) * fretta(SALITA_PAROLA, set.dati.durata / fps));
      for (const l of set.lettere) {
        if (l.car < set.conta.da || l.car >= set.conta.a) continue;
        const ch = adesso[l.car] ?? " ";
        l.mesh.visible = ch !== " ";
        const cifra = set.conta.cifre.get(ch);
        if (cifra && l.mesh.geometry !== cifra) l.mesh.geometry = cifra;
      }
    }

    for (const e of set.elementi) {
      const ent = entrataElemento(e.dati.entrata, fLocale - e.dati.ritardo, fps, e.lato);
      e.gruppo.visible = ent.visibile;
      if (!ent.visibile) continue;
      const m = motoElemento(e.dati.moto, Math.max(0, (fLocale - e.dati.ritardo) / fps), e.fase);
      e.gruppo.position.set(e.x + ent.dx, e.y + ent.dy + m.dy, e.z + ent.dz);
      e.gruppo.rotation.set(0, ent.rotY + m.rotY, ent.rotZ + m.rotZ);
      e.gruppo.scale.setScalar(ent.scala * m.scala * (1 + b * 0.04));
      // numeri e grafici accelerano quanto serve per arrivare e restare fermi da leggere, anche in una scena corta
      e.aggiorna?.((fLocale - e.dati.ritardo) * e.fretta);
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
    const pos = t.telo.posizione;
    const aFogli = t.telo.tipo === "pieno" || t.telo.tipo === "sale" || t.telo.tipo === "diagonale" || t.telo.tipo === "laterale";
    telo.visible = aFogli;
    ombraTelo.visible = t.telo.tipo === "sale" || t.telo.tipo === "diagonale" || t.telo.tipo === "laterale";
    discoTelo.visible = false; anelloTelo.visible = false;
    for (const q of tessere) q.visible = false;
    if (t.telo.tipo === "iride") {
      // prima meta': un disco cresce dal centro fino agli angoli; seconda meta': si apre un foro sulla scena nuova
      const raggio = Math.hypot(a, 1) * 1.04;
      if (pos <= 0) { discoTelo.visible = true; discoTelo.scale.setScalar(Math.max(0.0001, (1 + pos) * raggio)); }
      else { anelloTelo.visible = true; anelloTelo.scale.setScalar(Math.max(0.0001, pos * raggio)); }
    } else if (t.telo.tipo === "barre") {
      // fasce alternate: entrano da un lato, si chiudono, ripartono dal lato opposto (le prime leggermente in anticipo)
      const n = a < 1 ? 7 : 5, alta = 2 / n;
      for (let i = 0; i < n; i++) {
        const lato = (i % 2 === 0 ? 1 : -1) * v;
        const k = limita((1 - Math.abs(pos)) * 1.36 - 0.3 * (i / (n - 1)), 0, 1);
        const larga = 2 * a * k;
        if (larga <= 0) continue;
        const q = tessere[i]!;
        q.visible = true;
        q.scale.set(larga, alta * 1.012, 1);
        // in entrata e' appoggiata al lato da cui parte; in uscita a quello opposto
        const appoggio = pos <= 0 ? -lato : lato;
        q.position.set(appoggio * (a - larga / 2), 1 - alta * (i + 0.5), 0);
        q.rotation.z = 0;
      }
    } else if (t.telo.tipo === "griglia") {
      // tessere che crescono in diagonale e si ritirano nello stesso ordine
      const colonne = a < 1 ? 6 : 10, righe = Math.min(Math.floor(TESSERE / colonne), Math.max(2, Math.round(colonne / a)));
      const lw = (2 * a) / colonne, lh = 2 / righe;
      for (let r = 0; r < righe; r++) for (let c = 0; c < colonne; c++) {
        const d = ((v > 0 ? c : colonne - 1 - c) / (colonne - 1) + r / (righe - 1)) / 2; // 0 il primo angolo, 1 l'ultimo
        const k = pos <= 0 ? limita((1 + pos) * 1.6 - 0.6 * d, 0, 1) : limita((1 - pos) * 1.6 - 0.6 * (1 - d), 0, 1);
        if (k <= 0) continue;
        const q = tessere[r * colonne + c]!;
        q.visible = true;
        q.scale.set(lw * k * 1.012, lh * k * 1.012, 1);
        q.position.set(-a + lw * (c + 0.5), 1 - lh * (r + 0.5), 0);
        q.rotation.z = (1 - k) * 0.6 * v;
      }
    } else if (t.telo.tipo === "laterale") {
      const largo = 2 * a + 0.5;
      telo.scale.set(largo, 2.4, 1); telo.rotation.z = -v * 0.035;
      telo.position.set(v * pos * (a + largo / 2 + 0.1), 0, 0);
    } else if (t.telo.tipo === "pieno") {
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
    const buio = set.dati.scena.ambiente === "buio";
    emisfero.intensity = buio ? 0.42 : 1.92;
    scena3d.environmentIntensity = buio ? 0.2 : 0.55;
    renderer.setRenderTarget(bersaglio);
    renderer.setClearColor(buio ? set.dati.scena.colori.parete : set.dati.scena.colori.carta, 1);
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
    // transizioni digitali: il filtro lavora sull'immagine finita, con la forza dell'istante esatto del fotogramma
    const filtro = statoTransizione(set.dati.scena, set.dati.durata, fl, set.dati.prima, set.dati.dopo).filtro;
    if (filtro.tipo !== "nessuno" && filtro.forza > 0.0005) {
      matFiltro.uniforms.mappa!.value = matFinale.map;
      matFiltro.uniforms.tipo!.value = TIPI_FILTRO[filtro.tipo];
      matFiltro.uniforms.forza!.value = limita(filtro.forza, 0, 1);
      matFiltro.uniforms.passo!.value = Math.floor(f / 2) + 1; // il disturbo cambia ogni due fotogrammi del video, sempre uguale a ogni esportazione
      quadroFinale.material = matFiltro;
    } else quadroFinale.material = matFinale;
    renderer.render(scenaFinale, camFinale);
  }

  return { disegna, pronto };
}
