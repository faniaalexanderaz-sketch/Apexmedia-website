"use client";
/* R3F muta gli oggetti di three a ogni fotogramma (posizioni, opacità) e passa ref nella scena:
   è il modo previsto dalla libreria, per questo queste due regole qui sono spente. */
/* eslint-disable react-hooks/immutability, react-hooks/refs */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  MeshStandardMaterial,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";

// Il dente costruito nel codice: profili ruotati (LatheGeometry), niente modelli scaricati.
// `stato.p` va da 0 a 4 e lo scrive la sezione (uno strato per tocco); qui si legge a ogni fotogramma senza re-render.

export type StatoDente = { p: number };

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

const v = (pts: [number, number][]) => pts.map(([r, y]) => new Vector2(r, y));

/** Cuspidi e sezione leggermente ovale: il dente non deve sembrare un vaso. */
function modella(g: BufferGeometry, cuspide = 0.085, daY = 0.85) {
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const t = Math.min(1, Math.max(0, (y - daY) / 0.5));
    pos.setY(i, y + cuspide * t * Math.cos(2 * a) - 0.03 * t * Math.cos(4 * a));
    pos.setX(i, x * 1.1);
  }
  g.computeVertexNormals();
  return g;
}

function geometrie() {
  const smalto = modella(
    new LatheGeometry(v([[0.5, -0.04], [0.6, 0.25], [0.7, 0.55], [0.745, 0.8], [0.72, 1.0], [0.62, 1.18], [0.42, 1.3], [0.16, 1.35], [0.001, 1.34]]), 72),
  );
  const radice = new LatheGeometry(v([[0.001, -2.32], [0.1, -2.24], [0.22, -1.95], [0.32, -1.45], [0.4, -0.85], [0.46, -0.32], [0.505, 0.02]]), 64);
  radice.computeVertexNormals();
  radice.scale(1.1, 1, 1);
  const dentina = modella(
    new LatheGeometry(v([[0.001, -2.16], [0.17, -1.92], [0.27, -1.42], [0.34, -0.82], [0.39, -0.3], [0.43, 0.0], [0.52, 0.3], [0.58, 0.6], [0.56, 0.9], [0.44, 1.08], [0.2, 1.15], [0.001, 1.15]]), 64),
    0.07,
    0.8,
  );
  const polpa = modella(
    new LatheGeometry(v([[0.001, -2.06], [0.04, -1.8], [0.07, -1.0], [0.1, -0.3], [0.19, 0.15], [0.25, 0.45], [0.22, 0.68], [0.1, 0.78], [0.001, 0.78]]), 48),
    0.1,
    0.55,
  );

  // Impianto: corpo conico, filetto ad elica, moncone.
  const corpo = new CylinderGeometry(0.25, 0.17, 1.85, 40, 1);
  corpo.translate(0, -1.08, 0);
  const elica: Vector3[] = [];
  const giri = 8.5;
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    const y = -0.24 - t * 1.62;
    const r = 0.27 - t * 0.08;
    const a = t * giri * Math.PI * 2;
    elica.push(new Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const filetto = new TubeGeometry(new CatmullRomCurve3(elica), 520, 0.032, 8, false);
  const moncone = new CylinderGeometry(0.19, 0.25, 0.34, 40, 1);
  moncone.translate(0, -0.02, 0);
  return { smalto, radice, dentina, polpa, corpo, filetto, moncone };
}

const ETICHETTE = [
  { id: "smalto", testo: "Smalto", attacco: [0.75, 0.9, 0] },
  { id: "dentina", testo: "Dentina", attacco: [-0.7, 0.3, 0], sinistra: true },
  { id: "polpa", testo: "Polpa", attacco: [0.25, 0.3, 0] },
  { id: "radice", testo: "Radice", attacco: [0.42, -0.9, 0] },
  { id: "vite", testo: "Vite in titanio", attacco: [0.3, -1.1, 0] },
  { id: "corona", testo: "Corona in ceramica", attacco: [0.75, 0.85, 0] },
] as const;

function Scena({ stato, etichette }: { stato: React.RefObject<StatoDente>; etichette: React.RefObject<(HTMLSpanElement | null)[]> }) {
  const g = useMemo(() => geometrie(), []);
  const m = useMemo(
    () => ({
      smalto: new MeshStandardMaterial({ color: "#F4F1EC", roughness: 0.42, metalness: 0, side: DoubleSide }),
      dentina: new MeshStandardMaterial({ color: "#E6D6B8", roughness: 0.75, transparent: true }),
      polpa: new MeshStandardMaterial({ color: "#D27F68", roughness: 0.6, transparent: true }),
      radice: new MeshStandardMaterial({ color: "#D8C9A8", roughness: 0.8, side: DoubleSide, transparent: true }),
      metallo: new MeshStandardMaterial({ color: "#B4BECB", roughness: 0.32, metalness: 0.55, transparent: true }),
    }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(g).forEach((x) => x.dispose());
      Object.values(m).forEach((x) => x.dispose());
    },
    [g, m],
  );

  const r = {
    smalto: useRef<Group>(null),
    dentina: useRef<Group>(null),
    polpa: useRef<Group>(null),
    radice: useRef<Group>(null),
    impianto: useRef<Group>(null),
    tutto: useRef<Group>(null),
  };
  const ancore = useRef<Group[]>([]);
  const { camera, size } = useThree();
  const tmp = useMemo(() => new Vector3(), []);
  const curr = useRef(0);

  useFrame((s, dt) => {
    // Inseguimento morbido del valore dello scroll.
    curr.current += (stato.current.p - curr.current) * Math.min(1, dt * 6);
    const p = curr.current;
    const e0 = smooth(p);
    const e1 = smooth(p - 1);
    const e2 = smooth(p - 2);
    const e3 = smooth(p - 3);
    const giro = s.clock.elapsedTime * 0.12 + p * 0.55;

    const sm = r.smalto.current!;
    sm.position.set(0.12 * e0 * (1 - e3), 0.72 * e0 * (1 - e3) + 0.17 * e3, 0);
    const dn = r.dentina.current!;
    dn.position.set(-1.05 * e1, 0.12 * e1, 0);
    const po = r.polpa.current!;
    po.position.set(1.05 * e1, 0.12 * e1, 0);
    const ra = r.radice.current!;
    ra.position.set(0, -0.75 * e2, 0);
    const im = r.impianto.current!;
    im.position.set(0, -0.6 * (1 - e3), 0);
    im.visible = e3 > 0.01;
    [sm, dn, po, ra, im].forEach((x) => (x.rotation.y = giro));
    m.dentina.opacity = m.polpa.opacity = 1 - e3;
    m.radice.opacity = 1 - e3;
    dn.visible = po.visible = ra.visible = e3 < 0.99;
    m.metallo.opacity = e3;
    r.tutto.current!.rotation.x = 0.12 + Math.sin(s.clock.elapsedTime * 0.3) * 0.03;

    // Etichette HTML che seguono il modello (proiezione 3D → schermo).
    const vis = [e0 * (1 - e3), e1 * (1 - e3), e1 * (1 - e3), e2 * (1 - e3), e3, e3];
    ancore.current.forEach((a, i) => {
      const el = etichette.current?.[i];
      if (!el || !a) return;
      a.getWorldPosition(tmp).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${(y - 9).toFixed(1)}px)`;
      el.style.opacity = String(Math.max(0, Math.min(1, (vis[i] - 0.4) * 2.5)));
    });
  });

  const ancora = (i: number) => (el: Group | null) => {
    if (el) ancore.current[i] = el;
  };
  const pos = (i: number) => ETICHETTE[i].attacco as unknown as [number, number, number];

  return (
    <group ref={r.tutto} position={[0, 0.1, 0]} scale={0.86}>
      <group ref={r.smalto}>
        <mesh geometry={g.smalto} material={m.smalto} />
      </group>
      <group ref={r.dentina}>
        <mesh geometry={g.dentina} material={m.dentina} />
      </group>
      <group ref={r.polpa}>
        <mesh geometry={g.polpa} material={m.polpa} />
      </group>
      <group ref={r.radice}>
        <mesh geometry={g.radice} material={m.radice} />
      </group>
      <group ref={r.impianto}>
        <mesh geometry={g.corpo} material={m.metallo} />
        <mesh geometry={g.filetto} material={m.metallo} />
        <mesh geometry={g.moncone} material={m.metallo} />
      </group>
      {/* Punti d'attacco delle etichette, figli dei rispettivi strati */}
      <Attacco parent={r.smalto} at={pos(0)} cb={ancora(0)} />
      <Attacco parent={r.dentina} at={pos(1)} cb={ancora(1)} />
      <Attacco parent={r.polpa} at={pos(2)} cb={ancora(2)} />
      <Attacco parent={r.radice} at={pos(3)} cb={ancora(3)} />
      <Attacco parent={r.impianto} at={pos(4)} cb={ancora(4)} />
      <Attacco parent={r.smalto} at={pos(5)} cb={ancora(5)} />
    </group>
  );
}

/** Un oggetto vuoto agganciato a uno strato (fuori dalla rotazione: le etichette non girano). */
function Attacco({ parent, at, cb }: { parent: React.RefObject<Group | null>; at: [number, number, number]; cb: (g: Group | null) => void }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    const p = parent.current;
    if (p && ref.current) ref.current.position.set(p.position.x + at[0], p.position.y + at[1], at[2]);
  });
  return (
    <group
      ref={(g) => {
        ref.current = g;
        cb(g);
      }}
    />
  );
}

export default function Dente3D({ stato, attivo }: { stato: React.RefObject<StatoDente>; attivo: boolean }) {
  const etichette = useRef<(HTMLSpanElement | null)[]>([]);
  return (
    <>
      <Canvas
        frameloop={attivo ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9.2], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden
      >
        <hemisphereLight args={["#ffffff", "#3D5E85", 1.1]} />
        <directionalLight position={[-3, 4, 5]} intensity={2.1} />
        <directionalLight position={[4, 1, -3]} intensity={0.9} color="#D6E9F8" />
        <ambientLight intensity={0.35} />
        <Scena stato={stato} etichette={etichette} />
      </Canvas>
      {ETICHETTE.map((e, i) => (
        <span
          key={e.id}
          className={`etichetta-3d${"sinistra" in e ? " etichetta-3d--sinistra" : ""}`}
          style={{ opacity: 0 }}
          ref={(el) => {
            etichette.current[i] = el;
          }}
        >
          {e.testo}
        </span>
      ))}
    </>
  );
}

