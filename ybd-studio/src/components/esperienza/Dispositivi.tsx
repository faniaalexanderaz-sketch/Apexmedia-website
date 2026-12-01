"use client";

import { forwardRef, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { corpo, lettereLogo, rettangolo, sciaLogo, superficie } from "./forme";
import { chiedi, texturePer } from "./video";

// ---------- Materiali condivisi ----------

export const MAT = {
  alluminio: new THREE.MeshPhysicalMaterial({ color: "#c4bfcb", metalness: 0.9, roughness: 0.34, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
  alluminioScuro: new THREE.MeshPhysicalMaterial({ color: "#2b2633", metalness: 0.85, roughness: 0.38 }),
  tasti: new THREE.MeshStandardMaterial({ color: "#1d1924", roughness: 0.7, metalness: 0.1 }),
  pozzetto: new THREE.MeshStandardMaterial({ color: "#14111a", roughness: 0.9 }),
  trackpad: new THREE.MeshPhysicalMaterial({ color: "#b5b0bd", metalness: 0.6, roughness: 0.22, clearcoat: 0.6 }),
  vetroNero: new THREE.MeshPhysicalMaterial({ color: "#050407", roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 }),
  lenti: new THREE.MeshPhysicalMaterial({ color: "#0b0a10", roughness: 0.05, metalness: 0.2, clearcoat: 1 }),
  anello: new THREE.MeshStandardMaterial({ color: "#8c8796", metalness: 1, roughness: 0.25 }),
  lime: new THREE.MeshStandardMaterial({ color: "#D4FF3A", emissive: "#D4FF3A", emissiveIntensity: 0.9, roughness: 0.35 }),
  panna: new THREE.MeshPhysicalMaterial({ color: "#F6F1E7", roughness: 0.32, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
};

/** Telaio dei telefoni: alluminio anodizzato nei colori del brand. */
export function telaio(colore: string) {
  return new THREE.MeshPhysicalMaterial({ color: colore, metalness: 0.75, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 });
}

const v = new THREE.Vector3();
const ndc = new THREE.Vector3();

// ---------- Schermo con video ----------

type PropsSchermo = {
  w: number;
  h: number;
  r: number;
  slug: string;
  acceso: () => number; // 0..1
  intensita?: number;
  rapportoVideo?: number;
} & Omit<ThreeElements["mesh"], "ref">;

/** Un vetro: nero e lucido da spento (riflette l'ambiente), il video si accende come emissione. */
export const Schermo = forwardRef<THREE.Mesh, PropsSchermo>(function Schermo(
  { w, h, r, slug, acceso, intensita = 1, rapportoVideo = 9 / 16, ...resto },
  rifEsterno,
) {
  const geo = useMemo(() => superficie(w, h, r, rapportoVideo), [w, h, r, rapportoVideo]);
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#000000",
        emissive: "#ffffff",
        emissiveIntensity: 0,
        roughness: 0.08,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        toneMapped: false,
      }),
    [],
  );
  const rif = useRef<THREE.Mesh>(null);

  useFrame(({ camera }) => {
    const m = rif.current;
    if (!m) return;
    const mm = m.material as THREE.MeshPhysicalMaterial;
    const a = acceso();
    mm.emissiveIntensity = a * intensita;
    if (a > 0.02) {
      const tex = texturePer(slug);
      if (mm.emissiveMap !== tex) {
        mm.emissiveMap = tex;
        mm.needsUpdate = true;
      }
      // importanza: visibile e vicino alla camera
      m.getWorldPosition(v);
      ndc.copy(v).project(camera);
      const visibile = Math.abs(ndc.x) < 1.15 && Math.abs(ndc.y) < 1.15 && ndc.z < 1;
      if (visibile) chiedi(slug, a / (1 + v.distanceTo(camera.position)));
    }
  }, -1);

  return (
    <mesh
      ref={(n) => {
        rif.current = n;
        if (typeof rifEsterno === "function") rifEsterno(n);
        else if (rifEsterno) rifEsterno.current = n;
      }}
      geometry={geo}
      material={mat}
      {...resto}
    />
  );
});

// ---------- Laptop ----------

const LAP = { w: 3.0, d: 2.05, base: 0.075, coperchio: 0.045 };

export function Laptop({
  slug,
  coperchio,
  acceso,
  rifSchermo,
  rifVideo,
  ...resto
}: {
  slug: string;
  coperchio: () => number;
  acceso: () => number;
  rifSchermo?: React.Ref<THREE.Mesh>;
  rifVideo?: React.Ref<THREE.Mesh>;
} & ThreeElements["group"]) {
  const cerniera = useRef<THREE.Group>(null);
  const luce = useRef<THREE.RectAreaLight>(null);

  const geo = useMemo(() => {
    const base = new RoundedBoxGeometry(LAP.w, LAP.base, LAP.d, 4, 0.03);
    const coperchio = new RoundedBoxGeometry(LAP.w, LAP.coperchio, LAP.d, 4, 0.02);
    const tasto = new RoundedBoxGeometry(0.17, 0.028, 0.16, 2, 0.012);
    const pozzetto = new THREE.ShapeGeometry(rettangolo(2.66, 1.06, 0.06), 6);
    const trackpad = new THREE.ShapeGeometry(rettangolo(1.15, 0.66, 0.06), 6);
    const cornice = new THREE.ShapeGeometry(rettangolo(2.9, 1.95, 0.06), 6);
    const logoRetro = new THREE.ShapeGeometry(rettangolo(0.36, 0.36, 0.08), 6);
    return { base, coperchio, tasto, pozzetto, trackpad, cornice, logoRetro };
  }, []);

  // tastiera: 5 file da 14 + barra spaziatrice, un solo disegno (instanced)
  const tastiera = useMemo(() => {
    const m = new THREE.InstancedMesh(geo.tasto, MAT.tasti, 71);
    const o = new THREE.Object3D();
    let i = 0;
    for (let riga = 0; riga < 5; riga++) {
      for (let col = 0; col < 14; col++) {
        o.position.set(-1.17 + col * 0.18, 0, -0.62 + riga * 0.18);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        m.setMatrixAt(i++, o.matrix);
      }
    }
    o.position.set(0, 0, -0.62 + 5 * 0.18);
    o.scale.set(5.2, 1, 1);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = false;
    return m;
  }, [geo.tasto]);

  useFrame(() => {
    const a = coperchio();
    // il coperchio ruota sulla cerniera: 0 = chiuso, 1 = aperto a 108°
    if (cerniera.current) cerniera.current.rotation.x = -THREE.MathUtils.degToRad(108) * a;
    if (luce.current) luce.current.intensity = acceso() * 1.3 * Math.min(1, a * 1.4);
  }, -2);

  return (
    <group {...resto}>
      {/* base */}
      <mesh geometry={geo.base} material={MAT.alluminio} position={[0, LAP.base / 2, 0]} castShadow receiveShadow />
      <mesh geometry={geo.pozzetto} material={MAT.pozzetto} position={[0, LAP.base + 0.0008, -0.26]} rotation-x={-Math.PI / 2} />
      <primitive object={tastiera} position={[0, LAP.base + 0.012, 0]} />
      <mesh geometry={geo.trackpad} material={MAT.trackpad} position={[0, LAP.base + 0.0012, 0.62]} rotation-x={-Math.PI / 2} />
      {/* cerniera vera: il pivot è sul bordo posteriore */}
      <mesh material={MAT.alluminioScuro} position={[0, LAP.base, -LAP.d / 2 + 0.03]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.038, 0.038, 2.3, 20]} />
      </mesh>
      <group ref={cerniera} position={[0, LAP.base + 0.004, -LAP.d / 2 + 0.03]}>
        {/* il coperchio, da chiuso, è sdraiato sopra la base con lo schermo verso il basso */}
        <group position={[0, LAP.coperchio / 2, LAP.d / 2 - 0.03]}>
          <mesh geometry={geo.coperchio} material={MAT.alluminio} castShadow />
          {/* logo sul retro */}
          <group position={[0, LAP.coperchio / 2 + 0.002, 0.05]} rotation-x={-Math.PI / 2} scale={0.0018}>
            <mesh geometry={lettereRetro()} material={MAT.alluminioScuro} position={[-153, 50, 0]} scale={[1, -1, 1]} />
          </group>
          {/* lato schermo (verso il basso da chiuso) */}
          <group position={[0, -LAP.coperchio / 2 - 0.0015, 0]} rotation-x={Math.PI / 2}>
            <mesh geometry={geo.cornice} material={MAT.vetroNero} />
            <mesh position={[0, 0.9, 0.002]}>
              <circleGeometry args={[0.018, 16]} />
              <meshStandardMaterial color="#111" roughness={0.2} />
            </mesh>
            {/* lo schermo: fondo scuro con il video "a copertura" + il video verticale al centro */}
            <Schermo
              ref={rifSchermo}
              w={2.74}
              h={1.7}
              r={0.03}
              slug={slug}
              acceso={() => acceso() * 0.22}
              intensita={1}
              rapportoVideo={9 / 16}
              position={[0, -0.04, 0.003]}
            />
            <Schermo
              ref={rifVideo}
              w={0.956}
              h={1.7}
              r={0.0}
              slug={slug}
              acceso={acceso}
              intensita={1}
              position={[0, -0.04, 0.005]}
            />
            <rectAreaLight
              ref={luce}
              width={2.7}
              height={1.7}
              color="#f3ecff"
              intensity={0}
              position={[0, -0.04, 0.06]}
              rotation-y={Math.PI}
            />
          </group>
        </group>
      </group>
    </group>
  );
}

let _lettereRetro: THREE.BufferGeometry | null = null;
function lettereRetro() {
  _lettereRetro ??= lettereLogo(1.5);
  return _lettereRetro;
}

// ---------- Telefono ----------

const TEL = { w: 0.74, h: 1.52, r: 0.105, s: 0.078 };

/**
 * Pezzi del telefono uniti per materiale (telaio, vetro nero, anelli, lenti) e condivisi da tutti
 * i telefoni: 5 draw call per telefono invece di 13.
 */
let _pezzi: { telaio: THREE.BufferGeometry; nero: THREE.BufferGeometry; anelli: THREE.BufferGeometry; lenti: THREE.BufferGeometry } | null = null;
function pezziTelefono() {
  if (_pezzi) return _pezzi;
  const z = TEL.s / 2;
  const m = new THREE.Matrix4();
  const e = new THREE.Euler();
  const metti = (g: THREE.BufferGeometry, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
    const n = (g.index ? g.toNonIndexed() : g.clone()) as THREE.BufferGeometry;
    if (!n.attributes.normal) n.computeVertexNormals();
    n.applyMatrix4(m.compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(e.set(...r)), new THREE.Vector3(1, 1, 1)));
    return n;
  };
  const tasto = new RoundedBoxGeometry(0.012, 0.16, 0.018, 2, 0.005);
  const tastoCorto = new RoundedBoxGeometry(0.012, 0.09, 0.018, 2, 0.005);
  const retro: [number, number, number] = [-0.17, TEL.h / 2 - 0.2, -z - 0.012];
  const lenti: [number, number][] = [
    [0.06, 0.06],
    [-0.06, -0.06],
  ];
  _pezzi = {
    telaio: mergeGeometries([
      metti(corpo(TEL.w, TEL.h, TEL.r, TEL.s, 0.016), [0, 0, 0]),
      metti(tasto, [TEL.w / 2 + 0.004, 0.25, 0]),
      metti(tastoCorto, [-TEL.w / 2 - 0.004, 0.36, 0]),
      metti(tastoCorto, [-TEL.w / 2 - 0.004, 0.22, 0]),
    ])!,
    nero: mergeGeometries([
      metti(new THREE.ShapeGeometry(rettangolo(TEL.w - 0.03, TEL.h - 0.03, TEL.r - 0.015), 10), [0, 0, z + 0.0005]),
      metti(new THREE.ShapeGeometry(rettangolo(0.17, 0.05, 0.025), 8), [0, TEL.h / 2 - 0.085, z + 0.002]),
      metti(corpo(0.29, 0.29, 0.07, 0.03, 0.008), retro, [0, Math.PI, 0]),
    ])!,
    anelli: mergeGeometries(
      lenti.map(([x, y]) => metti(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 24), [retro[0] + x, retro[1] + y, retro[2] - 0.018], [Math.PI / 2, 0, 0])),
    )!,
    lenti: mergeGeometries(
      lenti.map(([x, y]) => metti(new THREE.CylinderGeometry(0.04, 0.04, 0.004, 24), [retro[0] + x, retro[1] + y, retro[2] - 0.025], [Math.PI / 2, 0, 0])),
    )!,
  };
  return _pezzi;
}

export const Telefono = forwardRef<
  THREE.Group,
  { slug: string; colore: string; acceso: () => number } & ThreeElements["group"]
>(function Telefono({ slug, colore, acceso, ...resto }, rif) {
  const geo = useMemo(() => pezziTelefono(), []);
  const mat = useMemo(() => telaio(colore), [colore]);
  const z = TEL.s / 2;

  return (
    <group ref={rif} {...resto}>
      <mesh geometry={geo.telaio} material={mat} />
      <mesh geometry={geo.nero} material={MAT.vetroNero} />
      <mesh geometry={geo.anelli} material={MAT.anello} />
      <mesh geometry={geo.lenti} material={MAT.lenti} />
      <Schermo w={TEL.w - 0.07} h={TEL.h - 0.07} r={TEL.r - 0.03} slug={slug} acceso={acceso} position={[0, 0, z + 0.0012]} />
    </group>
  );
});

// ---------- Tablet ----------

export function Tablet(props: ThreeElements["group"]) {
  const geo = useMemo(
    () => ({
      corpo: corpo(1.95, 1.4, 0.12, 0.055, 0.012),
      vetro: new THREE.ShapeGeometry(rettangolo(1.91, 1.36, 0.1), 10),
    }),
    [],
  );
  const mat = useMemo(() => telaio("#3b3446"), []);
  return (
    <group {...props}>
      <mesh geometry={geo.corpo} material={mat} castShadow />
      <mesh geometry={geo.vetro} material={MAT.vetroNero} position={[0, 0, 0.0285]} />
      <mesh position={[0, 0.64, 0.029]}>
        <circleGeometry args={[0.012, 12]} />
        <meshStandardMaterial color="#000" />
      </mesh>
    </group>
  );
}

// ---------- Logo YBD 3D ----------

export const Logo3D = forwardRef<THREE.Group, ThreeElements["group"]>(function Logo3D(props, rif) {
  const lettere = useMemo(() => lettereLogo(16), []);
  const scia = useMemo(() => sciaLogo(), []);
  return (
    <group ref={rif} {...props}>
      {/* SVG: y verso il basso → si ribalta; centro sulle lettere */}
      <group scale={[0.0078, -0.0078, 0.0078]} position={[-1.3, 0.39, 0]}>
        <mesh geometry={lettere} material={MAT.panna} castShadow />
        {scia.map((g, i) => (
          <mesh key={i} geometry={g} material={MAT.lime} position={[0, 0, 9]} />
        ))}
      </group>
    </group>
  );
});
