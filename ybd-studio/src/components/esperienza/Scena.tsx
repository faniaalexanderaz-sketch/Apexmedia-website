"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, advance, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Noise } from "@react-three/postprocessing";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { Laptop, Logo3D, Tablet, Telefono } from "./Dispositivi";
import { POSE, S, VIDEO_MAX, type Qualita } from "./stato";
import { regia } from "./video";

RectAreaLightUniformsLib.init();

const FONDO = "#16121F";

/** I telefoni: i primi due sono sul tavolo, gli altri arrivano dal buio quando esplode la spirale. */
const TELEFONI = [
  { slug: "lancio-gioco", colore: "#FF5A4E", tavolo: { p: [3.95, 0.04, 1.5], r: [-Math.PI / 2, 0, -0.28] } },
  { slug: "parrucchiere-prezzi", colore: "#B9A8FF", tavolo: { p: [-0.95, 0.04, 1.35], r: [-Math.PI / 2, 0, 0.4] } },
  { slug: "black-friday", colore: "#2c2635", tavolo: null },
  { slug: "incasso-bar", colore: "#F6F1E7", tavolo: null },
  { slug: "prezzo-ancora", colore: "#D4FF3A", tavolo: null },
  { slug: "tessera-fedelta", colore: "#FF5A4E", tavolo: null },
  { slug: "barbiere-prezzi", colore: "#2c2635", tavolo: null },
  { slug: "troppa-scelta", colore: "#B9A8FF", tavolo: null },
  { slug: "temu-gioco", colore: "#F6F1E7", tavolo: null },
  { slug: "apple-trucchi", colore: "#D4FF3A", tavolo: null },
] as const;

const SPIRALE = { centro: [1.6, 0, -0.8] as const, raggio: 2.35, passoAngolo: 0.72, passoY: 0.86, base: 2.4, scala: 1.25 };

const smorza = (dt: number, k: number) => (S.cattura ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * k));
const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
const vC = new THREE.Vector3();
const vN = new THREE.Vector3();
const q = new THREE.Quaternion();
const qTavolo = new THREE.Quaternion();
const qSpirale = new THREE.Quaternion();
const eul = new THREE.Euler();
const m4 = new THREE.Matrix4();

function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Regia della camera: pose dallo scroll + entrata nello schermo + parallasse. */
function Camera({ schermo, video }: { schermo: React.RefObject<THREE.Mesh | null>; video: React.RefObject<THREE.Mesh | null> }) {
  const pos = useRef(new THREE.Vector3(...POSE.hero.c));
  const tgt = useRef(new THREE.Vector3(...POSE.hero.t));
  const tempo = useRef(0);

  useFrame(({ camera, size }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const verticale = size.width / size.height < 0.9;
    const fov = verticale ? 52 : 34;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    tempo.current += Math.min(dt, 0.1);

    // posa di base (animata da GSAP), allontanata sul telefono verticale
    vA.set(S.cx, S.cy, S.cz);
    vB.set(S.tx, S.ty, S.tz);
    if (verticale) {
      vC.subVectors(vA, vB).multiplyScalar(1.5);
      vB.x += S.dxTel;
      vB.y += S.dyTel;
      vA.copy(vB).add(vC);
    }

    // apertura: si parte vicini al logo sul tavolo e si arretra
    if (S.intro < 1) {
      const k = 1 - easeInOut(Math.min(1, S.intro));
      vA.lerp(vC.set(2.7, 0.85, 4.4), k);
      vB.lerp(vN.set(2.6, 0.1, 1.75), k);
    }

    // dentro lo schermo: la camera si mette davanti al vetro, alla distanza giusta per riempire la vista
    if (S.schermo > 0.001 && schermo.current && video.current) {
      const bersaglio = verticale ? video.current : schermo.current;
      const g = bersaglio.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const bb = g.boundingBox!;
      const w = bb.max.x - bb.min.x;
      const h = bb.max.y - bb.min.y;
      bersaglio.getWorldPosition(vC);
      vN.set(0, 0, 1).applyQuaternion(bersaglio.getWorldQuaternion(q));
      const tanV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
      const aspetto = size.width / size.height;
      // "cover": la superficie riempie tutta la pagina
      const distanza = Math.min(h / 2 / tanV, w / 2 / (tanV * aspetto)) * 0.97;
      const k = easeInOut(Math.min(1, S.schermo));
      vA.lerp(vB.copy(vC).addScaledVector(vN, distanza), k);
      vB.set(S.tx + (verticale ? S.dxTel : 0), S.ty + (verticale ? S.dyTel : 0), S.tz).lerp(vC, k);
    }

    // parallasse leggera (mouse) o deriva lenta (telefono); spenta con movimento ridotto
    if (!S.ridotto && S.schermo < 0.5) {
      const amp = 1 - S.schermo * 2;
      const px = S.qualita === "leggera" ? Math.sin(tempo.current * 0.35) * 0.5 : S.px;
      const py = S.qualita === "leggera" ? Math.cos(tempo.current * 0.27) * 0.3 : S.py;
      vA.x += px * 0.45 * amp;
      vA.y += py * 0.25 * amp;
    }

    const s = smorza(dt, 7);
    pos.current.lerp(vA, s);
    tgt.current.lerp(vB, s);
    cam.position.copy(pos.current);
    cam.lookAt(tgt.current);
  });
  return null;
}

/** Telefoni: dal tavolo (o dal buio) alla spirale. */
function Telefoni() {
  const rif = useRef<(THREE.Group | null)[]>([]);
  const partenze = useMemo(
    () =>
      TELEFONI.map((t, i) => {
        if (t.tavolo) {
          eul.set(t.tavolo.r[0], t.tavolo.r[1], t.tavolo.r[2]);
          return { p: new THREE.Vector3(...t.tavolo.p), q: new THREE.Quaternion().setFromEuler(eul) };
        }
        // dal buio dietro il laptop, già un po' alzati
        const a = (i / TELEFONI.length) * Math.PI * 2;
        eul.set(-0.6, a, 0.4);
        return {
          p: new THREE.Vector3(0.8 + Math.cos(a) * 9, -2.5 + (i % 3), -8 + Math.sin(a) * 4),
          q: new THREE.Quaternion().setFromEuler(eul),
        };
      }),
    [],
  );

  useFrame(() => {
    const e = S.esplosione;
    const giro = S.spirale * Math.PI * 1.25;
    rif.current.forEach((g, i) => {
      if (!g) return;
      // ognuno parte un po' dopo il precedente
      const ki = THREE.MathUtils.clamp((e - i * 0.045) / 0.6, 0, 1);
      const k = easeInOut(ki);
      const a = i * SPIRALE.passoAngolo + giro;
      vA.set(
        SPIRALE.centro[0] + Math.sin(a) * SPIRALE.raggio,
        SPIRALE.base + i * SPIRALE.passoY,
        SPIRALE.centro[2] + Math.cos(a) * SPIRALE.raggio,
      );
      // in spirale lo schermo guarda verso l'esterno (verso chi è davanti)
      m4.lookAt(vB.set(SPIRALE.centro[0], vA.y, SPIRALE.centro[2]), vA, THREE.Object3D.DEFAULT_UP);
      qSpirale.setFromRotationMatrix(m4);
      qSpirale.multiply(q.setFromAxisAngle(vN.set(0, 0, 1), Math.sin(a * 0.5) * 0.12));
      const p = partenze[i];
      // arco: si alzano prima di raggiungere il posto
      g.position.lerpVectors(p.p, vA, k);
      g.position.y += Math.sin(k * Math.PI) * 0.9;
      qTavolo.copy(p.q);
      g.quaternion.slerpQuaternions(qTavolo, qSpirale, k);
      g.scale.setScalar(1 + (SPIRALE.scala - 1) * k);
      g.visible = TELEFONI[i].tavolo !== null || ki > 0.001;
    });
  }, -2);

  return (
    <>
      {TELEFONI.map((t, i) => (
        <Telefono
          key={t.slug}
          ref={(n) => {
            rif.current[i] = n;
          }}
          slug={t.slug}
          colore={t.colore}
          acceso={
            i === 0
              ? () => Math.max(THREE.MathUtils.clamp(S.intro * 3, 0, 1), S.esplosione > 0 ? 1 : 0)
              : () => THREE.MathUtils.clamp((S.esplosione - i * 0.045) * 2.2, 0, 1)
          }
        />
      ))}
    </>
  );
}

function Mondo({ qualita }: { qualita: Qualita }) {
  const schermo = useRef<THREE.Mesh>(null);
  const video = useRef<THREE.Mesh>(null);
  const logo = useRef<THREE.Group>(null);
  const luceTel = useRef<THREE.PointLight>(null);
  const ambiente = useRef(0);

  useFrame(({ scene }, dt) => {
    // il logo scatta su con un rimbalzo elastico durante l'apertura
    if (logo.current) {
      const t = THREE.MathUtils.clamp((S.intro - 0.25) / 0.55, 0, 1);
      const el = t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
      const sc = 0.6 * (0.55 + 0.45 * el);
      logo.current.scale.setScalar(sc);
      logo.current.position.y = 0.001 + Math.sin(Math.min(1, t * 1.6) * Math.PI) * 0.35;
      logo.current.visible = S.esplosione < 0.95;
    }
    // la luce dello schermo del telefono illumina il logo
    if (luceTel.current) luceTel.current.intensity = THREE.MathUtils.clamp(S.intro * 3, 0, 1) * 3.2 * (1 - S.esplosione);
    // l'ambiente si accende con l'apertura
    const obiettivo = THREE.MathUtils.clamp((S.intro - 0.3) / 0.7, 0, 1);
    ambiente.current += (obiettivo - ambiente.current) * smorza(dt, 5);
    scene.environmentIntensity = 0.08 + ambiente.current * 0.75;
    regia(VIDEO_MAX[qualita]);
  });

  return (
    <>
      <color attach="background" args={[FONDO]} />
      <fog attach="fog" args={[FONDO, 9, 30]} />
      <Camera schermo={schermo} video={video} />

      {/* luce principale morbida + controluce lime */}
      <directionalLight position={[4, 7, 5]} intensity={0.55} color="#fff3e6" />
      <spotLight position={[-6, 5, -4]} angle={0.5} penumbra={1} intensity={18} color="#D4FF3A" distance={18} />

      {/* il piano di lavoro */}
      <mesh position={[1.6, -0.14, 0]} receiveShadow>
        <boxGeometry args={[11, 0.28, 6.4]} />
        <meshStandardMaterial color="#231e2c" roughness={0.82} metalness={0.05} />
      </mesh>

      <Laptop
        slug="menu-ristorante"
        position={[0.8, 0, -0.2]}
        coperchio={() => S.coperchio}
        acceso={() => S.acceso}
        rifSchermo={schermo}
        rifVideo={video}
      />
      <Tablet position={[3.35, 0.03, -1.45]} rotation={[-Math.PI / 2, 0, -0.3]} />
      <Logo3D ref={logo} position={[2.55, 0.001, 1.75]} rotation={[-Math.PI / 2, 0, 0.1]} scale={0.6} />
      <pointLight ref={luceTel} position={[3.5, 0.75, 1.6]} color="#ffe9d6" intensity={0} distance={4.5} decay={1.6} />
      <Telefoni />

      <ContactShadows
        position={[1.6, 0.001, 0]}
        scale={[11, 6.4]}
        blur={2.4}
        far={2.2}
        opacity={0.75}
        resolution={qualita === "alta" ? 1024 : 512}
        frames={qualita === "alta" ? Infinity : 60}
        color="#000000"
      />

      <Suspense fallback={null}>
        {qualita === "leggera" ? (
          // sul telefono niente file da scaricare: luci da studio disegnate nel codice
          <Environment resolution={64} frames={1}>
            <Lightformer intensity={2} position={[0, 5, -6]} scale={[10, 4, 1]} />
            <Lightformer intensity={1.2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#D4FF3A" />
            <Lightformer intensity={1.5} position={[6, 3, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
          </Environment>
        ) : (
          <Environment files="/3d/studio.hdr" environmentIntensity={0.8} />
        )}
      </Suspense>

      {qualita !== "leggera" ? <Effetti alta={qualita === "alta"} /> : null}
    </>
  );
}

function Effetti({ alta }: { alta: boolean }) {
  const fuoco = useMemo(() => new THREE.Vector3(0.8, 1.0, -0.6), []);
  const dof = useRef<{ bokehScale: number } | null>(null);
  useFrame(() => {
    if (dof.current) dof.current.bokehScale = S.fuoco * 3;
  });
  return (
    <EffectComposer multisampling={alta ? 4 : 0}>
      {alta ? (
        <DepthOfField
          ref={dof as never}
          target={fuoco}
          focalLength={0.04}
          bokehScale={0}
          height={480}
        />
      ) : (
        <></>
      )}
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.82} luminanceSmoothing={0.2} />
      <Noise opacity={0.035} premultiply />
    </EffectComposer>
  );
}

export default function Scena({ qualita, onPronta }: { qualita: Qualita; onPronta: () => void }) {
  const dpr: [number, number] = qualita === "alta" ? [1, 2] : qualita === "media" ? [1, 1.5] : [1, 1.5];
  const segnalato = useRef(false);
  // un solo ciclo per tutto: il ticker di GSAP muove Lenis, ScrollTrigger e poi disegna la scena
  useEffect(() => {
    (window as unknown as { __ybdPasso?: (ms: number) => void }).__ybdPasso = (ms) => advance(ms / 1000);
    return () => {
      delete (window as unknown as { __ybdPasso?: unknown }).__ybdPasso;
    };
  }, []);
  return (
    <Canvas
      frameloop="never"
      dpr={dpr}
      camera={{ fov: 34, near: 0.05, far: 60, position: POSE.hero.c as unknown as [number, number, number] }}
      gl={{
        antialias: qualita !== "alta",
        powerPreference: "high-performance",
        toneMapping: THREE.AgXToneMapping,
        toneMappingExposure: 1.1,
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl, camera }) => {
        (window as unknown as { __ybdCam?: THREE.Camera }).__ybdCam = camera;
        gl.setClearColor(FONDO);
        // diagnostica (draw call, triangoli) per le misure
        (window as unknown as { __ybdGl?: THREE.WebGLRenderer }).__ybdGl = gl;
      }}
      aria-hidden="true"
    >
      <Mondo qualita={qualita} />
      <Pronta
        onPronta={() => {
          if (!segnalato.current) {
            segnalato.current = true;
            onPronta();
          }
        }}
      />
    </Canvas>
  );
}

/** Avvisa quando sono passati alcuni fotogrammi veri (ambiente caricato): si può togliere l'immagine statica. */
function Pronta({ onPronta }: { onPronta: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 4) onPronta();
  });
  return null;
}
