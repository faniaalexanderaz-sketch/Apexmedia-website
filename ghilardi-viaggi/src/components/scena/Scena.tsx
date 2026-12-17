"use client";
/* La scena: un piano di feltro, una lampada da scrivania fuori campo, il passaporto. Si ridisegna solo quando qualcosa si muove. */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { FOV, MISURE, SBORDO, calcolaLayout, facce, nPosizioni } from "@/lib/misure";
import { anim, chiaveIstantanea, usaLibro } from "@/lib/libro";
import { usaArchivio } from "@/lib/archivio";
import { creaTrame } from "./trame";
import { creaPassaporto } from "./passaporto3d";
import { creaTimbri } from "./timbri3d";

type Font = { titoli: string; dati: string; timbri: string };

const LUCE_LETTURA = 2850;
const caldo = new THREE.Color("#ffdfb8"), chiaro = new THREE.Color("#fff4e6");
const su0 = new THREE.Vector3(0, 1, 0);
const su1 = new THREE.Vector3(0, 0, -1);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3();

function Contenuto({ font, leggero }: { font: Font; leggero: boolean }) {
  const { gl, camera, invalidate, size, scene } = useThree();
  const modo = usaLibro((s) => s.modo);
  const formato = usaLibro((s) => s.formato);
  const { W, H } = MISURE[formato];

  const trame = useMemo(
    () => creaTrame({ fontTitoli: font.titoli, fontDati: font.dati, rapportoCopertina: (W + SBORDO) / (H + SBORDO * 2), rapportoPagina: W / H, leggero }),
    [font, W, H, leggero],
  );
  const passaporto = useMemo(() => creaPassaporto(modo, formato, trame), [modo, formato, trame]);
  const timbri = useMemo(() => creaTimbri(formato, font.timbri), [formato, font.timbri]);
  const cache = useRef(new Map<string, THREE.Texture | null>());
  const luce = useRef<THREE.SpotLight>(null);
  const fondo = useRef<THREE.HemisphereLight>(null);

  useEffect(() => () => passaporto.smonta(), [passaporto]);
  useEffect(() => () => timbri.smonta(), [timbri]);
  useEffect(
    () => () => {
      Object.values(trame).forEach((t) => t.dispose());
    },
    [trame],
  );

  /* istantanee delle pagine: si caricano quando servono e restano in memoria */
  useEffect(() => {
    const mappa = cache.current;
    const caricatore = new THREE.TextureLoader();
    const carica = (chiave: string) => {
      const k = `${formato}/${chiave}`;
      if (mappa.has(k)) return Promise.resolve();
      mappa.set(k, null);
      return new Promise<void>((fatto) => {
        const scadenza = window.setTimeout(fatto, 2500);
        caricatore.load(
          `/istantanee/${k}.webp`,
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            gl.initTexture(t);
            mappa.set(k, t);
            window.clearTimeout(scadenza);
            invalidate();
            fatto();
          },
          undefined,
          () => {
            window.clearTimeout(scadenza);
            fatto();
          },
        );
      });
    };
    anim.prepara = async (pagine) => {
      await Promise.all(pagine.filter((p): p is number => p !== null).map((p) => carica(chiaveIstantanea(p))));
    };
    // tiene pronte le pagine vicine a quella aperta
    const vicine = () => {
      const s = usaLibro.getState();
      const lista: (number | null)[] = [];
      for (const d of [0, 1, -1]) {
        const p = s.pos + d;
        if (p >= 0 && p < nPosizioni(s.modo)) lista.push(...facce(s.modo, p));
      }
      void anim.prepara(lista);
    };
    vicine();
    const via1 = usaLibro.subscribe(vicine);
    const via2 = usaArchivio.subscribe(vicine);
    return () => {
      via1();
      via2();
      anim.prepara = async () => {};
      mappa.forEach((t) => t?.dispose());
      mappa.clear();
    };
  }, [formato, gl, invalidate]);

  useEffect(() => {
    anim.invalida = invalidate;
    scene.add(passaporto.radice, timbri.gruppo);
    invalidate();
    return () => {
      scene.remove(passaporto.radice, timbri.gruppo);
    };
  }, [invalidate, passaporto, timbri, scene]);

  useEffect(() => {
    if (!luce.current) return;
    scene.add(luce.current.target);
  }, [scene]);

  /* la scena è pronta dopo il primo fotogramma completo */
  const pronta = useRef(0);

  useFrame(() => {
    const tex = (p: number | null) => (p === null ? trame.bianca : (cache.current.get(`${formato}/${chiaveIstantanea(p)}`) ?? trame.bianca));
    passaporto.aggiorna(tex);
    timbri.aggiorna(modo, anim.pos, usaArchivio.getState().timbrati, performance.now());

    const L = calcolaLayout(size.width, size.height, 0);
    const k = anim.camera;
    v1.set(...L.eroe.pos);
    v2.set(L.cx, L.D, L.cz);
    camera.position.lerpVectors(v1, v2, k);
    v3.set(...L.eroe.mira);
    v4.set(L.cx, 0, L.cz);
    v3.lerp(v4, k);
    camera.up.lerpVectors(su0, su1, k).normalize();
    camera.lookAt(v3);
    if (anim.vista) {
      // inquadratura libera: serve solo ai render fermi (scripts/pose.cjs)
      camera.position.set(...anim.vista.pos);
      camera.up.set(0, 1, 0);
      camera.lookAt(...anim.vista.mira);
    }

    /* la lampada: radente e raccolta sulla copertina, più alta e larga quando si legge */
    const l = luce.current;
    if (l) {
      l.position.set(-12 + k * 4, 15 + k * 23, -9 + k * 2);
      l.target.position.set(1.2 - k * 1.2, 0, 0.6 - k * 0.6);
      l.intensity = 1560 + k * (LUCE_LETTURA - 1560);
      l.angle = 0.62 + k * 0.2;
      l.target.updateMatrixWorld();
    }
    if (l) l.color.lerpColors(caldo, chiaro, k);
    if (fondo.current) fondo.current.intensity = 0.2 + k * 0.62;

    if (pronta.current < 3) {
      pronta.current++;
      invalidate();
      if (pronta.current === 3) usaLibro.setState({ treD: true });
    }
  });

  return (
    <>
      <color attach="background" args={["#0b0e14"]} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[130, 130]} />
        <meshStandardMaterial map={trame.feltroColore} normalMap={trame.feltroNormale} normalScale={new THREE.Vector2(1.6, 1.6)} roughness={1} metalness={0} envMapIntensity={0.5} />
      </mesh>
      <hemisphereLight ref={fondo} args={["#fff4e2", "#3b3f48", 0.2]} />
      <spotLight
        ref={luce}
        position={[-12, 15, -9]}
        angle={0.62}
        penumbra={1}
        intensity={1560}
        decay={2}
        distance={90}
        color="#ffe2bd"
        castShadow
        shadow-mapSize={leggero ? 1024 : 2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.015}
        shadow-camera-near={6}
        shadow-camera-far={60}
      />
      <Environment resolution={64} frames={1}>
        <color attach="background" args={["#10141c"]} />
        <Lightformer form="rect" intensity={5.5} color="#ffd9ae" position={[-7, 6, -5]} rotation={[0.9, -0.9, 0]} scale={[7, 5, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#93a7c9" position={[8, 5, 3]} rotation={[0.8, 1.1, 0]} scale={[9, 6, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#fff0d6" position={[0, 9, 2]} rotation={[Math.PI / 2, 0, 0]} scale={3} />
      </Environment>
    </>
  );
}

export default function Scena({ font, leggero }: { font: Font; leggero: boolean }) {
  return (
    <Canvas
      className="scena"
      flat
      shadows={{ type: THREE.PCFSoftShadowMap }}
      frameloop="demand"
      dpr={[1, leggero ? 1.5 : 2]}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      camera={{ fov: FOV, near: 2, far: 220, position: [6, 26, 30] }}
      aria-hidden="true"
    >
      <Contenuto font={font} leggero={leggero} />
    </Canvas>
  );
}
