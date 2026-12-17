"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CLINICA } from "@data/clinica";
import { DATI_VUOTI, FASCE, Faccia, disegnaFronte, disegnaRetro, type Campo, type Caratteri, type Dati, type Forma } from "./incisione";

export type PropsScena = {
  forma: Forma;
  dati: Dati;
  /** true = si vede il retro. */
  retro: boolean;
  onFaccia?: (retro: boolean) => void;
  /** La medaglietta si è fermata dopo una rotazione. */
  onFermo?: (forza: number) => void;
  /** Il laser ha inciso un carattere. */
  onCarattere?: () => void;
  /** Incide tutto subito, senza animazione. */
  immediata?: boolean;
  /** Parte già incisa (rientro nello schermo); le modifiche successive si incidono una alla volta. */
  incisaAllAvvio?: boolean;
  /** Texture più piccole sui telefoni. */
  leggera?: boolean;
  /** Per le riprese statiche: angolo fisso in radianti, nessuna fisica. */
  angoloFisso?: number;
  onPronta?: () => void;
};

const CANE = { w: 3.4, h: 2.3, smusso: 0.36, foro: 0.79 };
const GATTO = { r: 1.3, foro: 0.97 };
const SPESSORE = 0.07;
const BISELLO = 0.022;
const R_ANELLO = 0.3;
const TUBO = 0.026;
const CAMPI: Campo[] = ["nome", "riga1", "riga2", "chip"];

/** Piastrina estrusa con foro. I due lati piatti hanno materiali distinti: 0 fronte, 2 retro, 1 bordo. */
function creaPiastrina(forma: Forma) {
  const sagoma = new THREE.Shape();
  let w: number, h: number, foroY: number;
  if (forma === "cane") {
    w = CANE.w;
    h = CANE.h;
    foroY = CANE.foro;
    const x = w / 2, y = h / 2, c = CANE.smusso, m = 0.05;
    // Rettangolo con angoli smussati; gli spigoli dello smusso sono appena raccordati.
    sagoma.moveTo(-x + c + m, -y);
    sagoma.lineTo(x - c - m, -y);
    sagoma.quadraticCurveTo(x - c, -y, x - c + m * 0.7, -y + m * 0.7);
    sagoma.lineTo(x - m * 0.7, -y + c - m * 0.7);
    sagoma.quadraticCurveTo(x, -y + c, x, -y + c + m);
    sagoma.lineTo(x, y - c - m);
    sagoma.quadraticCurveTo(x, y - c, x - m * 0.7, y - c + m * 0.7);
    sagoma.lineTo(x - c + m * 0.7, y - m * 0.7);
    sagoma.quadraticCurveTo(x - c, y, x - c - m, y);
    sagoma.lineTo(-x + c + m, y);
    sagoma.quadraticCurveTo(-x + c, y, -x + c - m * 0.7, y - m * 0.7);
    sagoma.lineTo(-x + m * 0.7, y - c + m * 0.7);
    sagoma.quadraticCurveTo(-x, y - c, -x, y - c - m);
    sagoma.lineTo(-x, -y + c + m);
    sagoma.quadraticCurveTo(-x, -y + c, -x + m * 0.7, -y + c - m * 0.7);
    sagoma.lineTo(-x + c - m * 0.7, -y + m * 0.7);
    sagoma.quadraticCurveTo(-x + c, -y, -x + c + m, -y);
  } else {
    w = h = GATTO.r * 2;
    foroY = GATTO.foro;
    sagoma.absarc(0, 0, GATTO.r, 0, Math.PI * 2, false);
  }
  const foro = new THREE.Path();
  foro.absarc(0, foroY, 0.135, 0, Math.PI * 2, true);
  sagoma.holes.push(foro);

  const geo = new THREE.ExtrudeGeometry(sagoma, {
    depth: SPESSORE,
    bevelEnabled: true,
    bevelThickness: BISELLO,
    bevelSize: BISELLO,
    bevelSegments: 3,
    curveSegments: forma === "cane" ? 10 : 72,
  });
  geo.translate(0, 0, -SPESSORE / 2);

  // UV dei lati piatti sulla faccia intera; il retro è specchiato perché si legga girando la piastrina.
  const pos = geo.getAttribute("position");
  const nor = geo.getAttribute("normal");
  const uv = geo.getAttribute("uv");
  const piatti = geo.groups.find((g) => g.materialIndex === 0)!;
  const bordo = geo.groups.find((g) => g.materialIndex === 1)!;
  const nuovi: { start: number; count: number; materialIndex: number }[] = [];
  let inizio = piatti.start;
  let segno = 0;
  for (let i = piatti.start; i < piatti.start + piatti.count; i += 3) {
    const s = nor.getZ(i) > 0 ? 1 : -1;
    if (segno !== 0 && s !== segno) {
      nuovi.push({ start: inizio, count: i - inizio, materialIndex: segno > 0 ? 0 : 2 });
      inizio = i;
    }
    segno = s;
    for (let v = i; v < i + 3; v++) {
      const u = (pos.getX(v) + w / 2) / w;
      uv.setXY(v, s > 0 ? u : 1 - u, (pos.getY(v) + h / 2) / h);
    }
  }
  nuovi.push({ start: inizio, count: piatti.start + piatti.count - inizio, materialIndex: segno > 0 ? 0 : 2 });
  geo.clearGroups();
  for (const g of nuovi) geo.addGroup(g.start, g.count, g.materialIndex);
  geo.addGroup(bordo.start, bordo.count, 1);
  uv.needsUpdate = true;
  return { geo, w, h, foroY };
}

function texture(tela: HTMLCanvasElement, colore: boolean, anisotropia: number) {
  const t = new THREE.CanvasTexture(tela);
  t.colorSpace = colore ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = anisotropia;
  return t;
}

function caratteri(): Caratteri {
  const stile = getComputedStyle(document.documentElement);
  return {
    titoli: stile.getPropertyValue("--f-titoli").trim() || "sans-serif",
    testi: stile.getPropertyValue("--f-testi").trim() || "sans-serif",
  };
}

function Medaglietta({ forma, dati, retro, onFaccia, onFermo, onCarattere, immediata, incisaAllAvvio, leggera, angoloFisso, onPronta }: PropsScena) {
  const [avvioInciso] = useState(Boolean(incisaAllAvvio));
  const { gl, viewport, invalidate } = useThree();
  const perno = useRef<THREE.Group>(null);
  const corpo = useRef<THREE.Group>(null);
  const laser = useRef<THREE.Mesh>(null);

  const fisso = angoloFisso !== undefined;
  const moto = useRef({ ang: fisso ? angoloFisso! : 0.7, vel: 0, th: fisso ? 0 : 0.2, om: 0, phi: 0, omPhi: 0, presa: false, x: 0, y: 0, t: 0, mosso: !fisso, picco: 2, forzato: null as number | null });
  const inciso = useRef<{ visibili: Dati; bersaglio: Dati; accumulo: number; laserFino: number; pronti: boolean }>({
    visibili: { ...DATI_VUOTI },
    bersaglio: dati,
    accumulo: 0,
    laserFino: 0,
    pronti: false,
  });
  const richiami = useRef({ onFaccia, onFermo, onCarattere, onPronta });
  useEffect(() => {
    richiami.current = { onFaccia, onFermo, onCarattere, onPronta };
  });

  const modello = useMemo(() => {
    const p = creaPiastrina(forma);
    const lato = leggera ? 640 : 1024;
    const fronte = new Faccia(lato, Math.round((lato * p.h) / p.w), forma === "cane" ? 11 : 23);
    const dietro = new Faccia(lato, Math.round((lato * p.h) / p.w), forma === "cane" ? 47 : 59);
    const ani = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const tf = { map: texture(fronte.colore, true, ani), rm: texture(fronte.ruvido, false, ani), nm: texture(fronte.normale, false, ani) };
    const tr = { map: texture(dietro.colore, true, ani), rm: texture(dietro.ruvido, false, ani), nm: texture(dietro.normale, false, ani) };
    const acciaio = (t: typeof tf) =>
      new THREE.MeshStandardMaterial({
        map: t.map,
        roughnessMap: t.rm,
        metalnessMap: t.rm,
        normalMap: t.nm,
        normalScale: new THREE.Vector2(0.85, 0.85),
        metalness: 1,
        roughness: 1,
        envMapIntensity: 1.1,
      });
    const materiali = [acciaio(tf), new THREE.MeshStandardMaterial({ color: "#c4c9cc", metalness: 1, roughness: 0.3, envMapIntensity: 1.1 }), acciaio(tr)];
    return { ...p, fronte, dietro, tf, tr, materiali };
  }, [forma, leggera, gl]);

  useEffect(() => {
    return () => {
      modello.geo.dispose();
      for (const m of modello.materiali) m.dispose();
      for (const t of [...Object.values(modello.tf), ...Object.values(modello.tr)]) t.dispose();
    };
  }, [modello]);

  // Quando i caratteri sono pronti si incide il retro e si avvia il fronte.
  useEffect(() => {
    let vivo = true;
    const car = caratteri();
    const st = inciso.current;
    st.visibili = { ...DATI_VUOTI };
    st.pronti = false;
    const avvia = () => {
      if (!vivo) return;
      disegnaRetro(modello.dietro, forma, car, CLINICA.telefono);
      for (const t of Object.values(modello.tr)) t.needsUpdate = true;
      st.pronti = true;
      if (immediata || avvioInciso) {
        st.visibili = { ...st.bersaglio };
        disegnaFronte(modello.fronte, forma, st.visibili, st.bersaglio, car);
        modello.fronte.aggiorna();
        for (const t of Object.values(modello.tf)) t.needsUpdate = true;
      }
      invalidate();
      richiami.current.onPronta?.();
    };
    const attese = [document.fonts.load(`700 80px ${car.titoli}`, "ROSSETTI"), document.fonts.load(`500 40px ${car.testi}`, "Alessandria 0131")];
    Promise.all(attese).then(avvia, avvia);
    return () => {
      vivo = false;
    };
  }, [modello, forma, immediata, avvioInciso, invalidate]);

  useEffect(() => {
    inciso.current.bersaglio = dati;
    if (immediata && inciso.current.pronti) {
      inciso.current.visibili = { ...dati };
      disegnaFronte(modello.fronte, forma, dati, dati, caratteri());
      modello.fronte.aggiorna();
      for (const t of Object.values(modello.tf)) t.needsUpdate = true;
    }
    invalidate();
  }, [dati, immediata, modello, forma, invalidate]);

  // Il bottone "Mostra il retro" gira la piastrina verso la faccia richiesta.
  useEffect(() => {
    if (fisso) return;
    const m = moto.current;
    const attuale = Math.round(m.ang / Math.PI);
    const dispari = Math.abs(attuale) % 2 === 1;
    if (dispari !== retro) {
      m.forzato = (attuale + 1) * Math.PI;
      m.mosso = true;
      m.picco = Math.max(m.picco, 3);
      invalidate();
    }
  }, [retro, fisso, invalidate]);

  // Trascinamento con il puntatore: gira attorno all'anello e fa oscillare.
  useEffect(() => {
    if (fisso) return;
    const el = gl.domElement;
    const m = moto.current;
    const giu = (e: PointerEvent) => {
      m.presa = true;
      m.forzato = null;
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = performance.now();
      m.vel = 0;
      el.setPointerCapture(e.pointerId);
      el.style.setProperty("cursor", "grabbing");
    };
    const muovi = (e: PointerEvent) => {
      if (!m.presa) return;
      const ora = performance.now();
      const dx = e.clientX - m.x, dy = e.clientY - m.y;
      const dt = Math.max(8, ora - m.t) / 1000;
      const passo = dx * 0.011;
      m.ang += passo;
      m.vel = m.vel * 0.5 + (passo / dt) * 0.5;
      m.om += dx * 0.0035;
      m.omPhi += dy * 0.0018;
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = ora;
      m.mosso = true;
      m.picco = Math.max(m.picco, Math.abs(m.vel));
      invalidate();
    };
    const su = (e: PointerEvent) => {
      if (!m.presa) return;
      m.presa = false;
      if (performance.now() - m.t > 90) m.vel = 0;
      m.vel = Math.max(-16, Math.min(16, m.vel));
      el.style.setProperty("cursor", "grab");
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {}
      invalidate();
    };
    el.style.setProperty("cursor", "grab");
    el.style.setProperty("touch-action", "pan-y");
    el.addEventListener("pointerdown", giu);
    el.addEventListener("pointermove", muovi);
    el.addEventListener("pointerup", su);
    el.addEventListener("pointercancel", su);
    return () => {
      el.removeEventListener("pointerdown", giu);
      el.removeEventListener("pointermove", muovi);
      el.removeEventListener("pointerup", su);
      el.removeEventListener("pointercancel", su);
    };
  }, [gl, fisso, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const m = moto.current;
    let attivo = false;

    if (!fisso) {
      if (!m.presa) {
        if (m.forzato === null && Math.abs(m.vel) > 2.6) {
          m.vel *= Math.exp(-1.25 * dt);
        } else {
          const bersaglio = m.forzato ?? Math.round(m.ang / Math.PI) * Math.PI;
          m.vel += (-24 * (m.ang - bersaglio) - 4.6 * m.vel) * dt;
        }
        m.ang += m.vel * dt;
      }
      m.om += (-27 * Math.sin(m.th) - 1.7 * m.om) * dt;
      m.th += m.om * dt;
      m.omPhi += (-30 * Math.sin(m.phi) - 2.4 * m.omPhi) * dt;
      m.phi += m.omPhi * dt;
      m.th = Math.max(-0.6, Math.min(0.6, m.th));
      m.phi = Math.max(-0.35, Math.min(0.35, m.phi));

      const bersaglio = m.forzato ?? Math.round(m.ang / Math.PI) * Math.PI;
      const fermoGiro = !m.presa && Math.abs(m.vel) < 0.02 && Math.abs(m.ang - bersaglio) < 0.004;
      const fermoPendolo = Math.abs(m.om) < 0.01 && Math.abs(m.th) < 0.002 && Math.abs(m.omPhi) < 0.01 && Math.abs(m.phi) < 0.002;
      if (fermoGiro && m.mosso) {
        m.ang = bersaglio;
        m.vel = 0;
        m.forzato = null;
        m.mosso = false;
        richiami.current.onFermo?.(Math.max(0.4, Math.min(1, m.picco / 7)));
        richiami.current.onFaccia?.(Math.abs(Math.round(m.ang / Math.PI)) % 2 === 1);
        m.picco = 0;
      }
      attivo = m.presa || !fermoGiro || !fermoPendolo;
    }

    if (perno.current && corpo.current) {
      perno.current.rotation.z = m.th;
      perno.current.rotation.x = m.phi;
      corpo.current.rotation.y = m.ang;
    }

    // Incisione: un carattere alla volta, campo dopo campo.
    const st = inciso.current;
    if (st.pronti && !immediata) {
      st.accumulo += dt;
      let campo: Campo | null = null;
      for (const c of CAMPI) {
        if (st.visibili[c] !== st.bersaglio[c]) {
          campo = c;
          break;
        }
      }
      if (campo) {
        attivo = true;
        if (st.accumulo >= 0.036) {
          st.accumulo = 0;
          const ora = st.visibili[campo], fine = st.bersaglio[campo];
          let nuovo: string;
          let aggiunto = false;
          if (fine.startsWith(ora)) {
            nuovo = fine.slice(0, ora.length + 1);
            aggiunto = true;
          } else {
            let comune = 0;
            while (comune < ora.length && comune < fine.length && ora[comune] === fine[comune]) comune++;
            nuovo = ora.slice(0, comune);
          }
          st.visibili = { ...st.visibili, [campo]: nuovo };
          const punti = disegnaFronte(modello.fronte, forma, st.visibili, st.bersaglio, caratteri());
          const [da, a] = FASCE[forma][campo];
          modello.fronte.aggiorna(da * modello.fronte.h, a * modello.fronte.h);
          for (const t of Object.values(modello.tf)) t.needsUpdate = true;
          if (aggiunto && nuovo.trim().length && nuovo[nuovo.length - 1] !== " ") {
            richiami.current.onCarattere?.();
            if (laser.current) {
              const p = punti[campo];
              laser.current.position.set((p.x / modello.fronte.w - 0.5) * modello.w, (0.5 - p.y / modello.fronte.h) * modello.h, SPESSORE / 2 + BISELLO + 0.004);
              st.laserFino = performance.now() + 110;
            }
          }
        }
      }
    }
    if (laser.current) {
      const acceso = performance.now() < st.laserFino;
      laser.current.visible = acceso;
      if (acceso) attivo = true;
    }
    if (attivo) invalidate();
  });

  // L'insieme si adatta al riquadro: cinghia in alto, piastrina al centro.
  const scala = Math.min(viewport.width / 4.5, viewport.height / 4.9);
  const yForo = -(2 * R_ANELLO) + TUBO + 0.05;
  return (
    <group scale={scala} position={[0, viewport.height / 2 - 0.92 * scala, 0]}>
      {/* Chiodo d'acciaio nella parete e anello a D: fermi */}
      <group position={[0, 0.493, 0]}>
        <mesh position={[0, 0, -0.41]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.02, 40]} />
          <meshStandardMaterial color="#b9bec1" metalness={1} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.52, 24]} />
          <meshStandardMaterial color="#c9cdd0" metalness={1} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.072, 0.072, 0.03, 32]} />
          <meshStandardMaterial color="#c9cdd0" metalness={1} roughness={0.26} />
        </mesh>
      </group>
      <mesh position={[0, 0.24, 0]} scale={[1, 1.12, 1]} castShadow>
        <torusGeometry args={[0.3, 0.034, 14, 56]} />
        <meshStandardMaterial color="#c9cdd0" metalness={1} roughness={0.24} />
      </mesh>
      <group ref={perno}>
        <group ref={corpo}>
          <mesh position={[0, -R_ANELLO + 0.01, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[R_ANELLO, TUBO, 12, 56]} />
            <meshStandardMaterial color="#c9cdd0" metalness={1} roughness={0.22} />
          </mesh>
          <group position={[0, yForo - modello.foroY, 0]}>
            <mesh geometry={modello.geo} material={modello.materiali} castShadow />
            <mesh ref={laser} visible={false}>
              <circleGeometry args={[0.035, 16]} />
              <meshBasicMaterial color="#fff3d8" toneMapped={false} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
        </group>
      </group>
      {/* Parete invisibile che riceve l'ombra */}
      <mesh position={[0, -1.6, -0.42]} receiveShadow>
        <planeGeometry args={[14, 12]} />
        <shadowMaterial transparent opacity={0.16} color="#3b3427" />
      </mesh>
    </group>
  );
}

export default function Scena(props: PropsScena) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, props.leggera ? 1.5 : 2]}
      shadows="percentage"
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: props.angoloFisso !== undefined }}
      camera={{ fov: 24, position: [0, 0, 12], near: 1, far: 40 }}
    >
      <directionalLight
        position={[-2.6, 4.2, 7]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={14}
        shadow-blurSamples={20}
        shadow-bias={-0.0004}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#b9b3a6"]} />
        <Lightformer form="rect" intensity={3.2} color="#fffaf0" position={[-3, 5, 4]} scale={[9, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#f3eee4" position={[6, 1, 3]} scale={[3, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#4f6b57" position={[-6, -1, 2]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.25} color="#2b2a27" position={[0, -5, 2]} scale={[12, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#ffffff" position={[0, 2, -6]} scale={[10, 6, 1]} target={[0, 0, 0]} />
      </Environment>
      <Medaglietta key={props.forma} {...props} />
    </Canvas>
  );
}
