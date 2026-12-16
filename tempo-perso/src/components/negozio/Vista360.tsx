"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import type { Orologio, Materiale } from "@data/orologi";

type Props = { o: Orologio; materiale: Materiale; tinta: string; incisione: string; vista: "fronte" | "fianco" | "fondello" | null };

/** Modello three.js pulito dell'orologio: cassa tornita, quadrante dalla foto, fondello inciso. */
export function Vista360({ o, materiale, tinta, incisione, vista }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<{ cinturino: (m: Materiale, t: string) => void; incidi: (s: string) => void; gira: (v: Props["vista"]) => void } | null>(null);

  useEffect(() => {
    const el = box.current!;
    let raf = 0;
    let pronto = false;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const scena = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scena.environmentIntensity = 0.75;
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const luce = new THREE.DirectionalLight(0xfff4e6, 1.6);
    luce.position.set(-3, 4, 5);
    scena.add(luce);
    scena.add(new THREE.AmbientLight(0xffffff, 0.15));

    const orologio = new THREE.Group();
    scena.add(orologio);
    const sabbiato = o.tono === "sabbiato";
    const acciaio = new THREE.MeshPhysicalMaterial({ color: 0xb4b7bc, metalness: 1, roughness: sabbiato ? 0.5 : 0.18, clearcoat: sabbiato ? 0 : 0.5, envMapIntensity: 0.85 });
    const acciaioSat = new THREE.MeshPhysicalMaterial({ color: 0xa9acb1, metalness: 1, roughness: sabbiato ? 0.55 : 0.34, envMapIntensity: 0.8 });

    // cassa: profilo tornito (unità: raggio cassa = 1)
    const profilo = [
      [0, -0.36], [0.78, -0.36], [0.9, -0.33], [0.98, -0.24], [1.02, -0.08], [1.02, 0.08], [0.99, 0.18], [0.95, 0.24], [0.9, 0.27], [0.86, 0.27],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const cassa = new THREE.Mesh(new THREE.LatheGeometry(profilo, 96), acciaio);
    cassa.rotation.x = Math.PI / 2;
    orologio.add(cassa);

    // quadrante dalla foto ritagliata
    const caricatore = new THREE.TextureLoader();
    const texQ = caricatore.load(`/img/orologi/${o.slug}-quadrante.jpg`, () => disegna());
    texQ.colorSpace = THREE.SRGBColorSpace;
    texQ.anisotropy = 8;
    const s = 0.88 * o.scalaQuadrante;
    texQ.repeat.set(s, s);
    texQ.offset.set((1 - s) / 2, (1 - s) / 2);
    const quadrante = new THREE.Mesh(new THREE.CircleGeometry(0.87, 96), new THREE.MeshStandardMaterial({ map: texQ, roughness: 0.55, metalness: 0.05 }));
    quadrante.position.z = 0.2;
    orologio.add(quadrante);
    // vetro zaffiro
    const vetro = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 64, 16, 0, Math.PI * 2, 0, Math.asin(0.87 / 2.6)),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transparent: true, opacity: 0.12, clearcoat: 1 }),
    );
    vetro.rotation.x = Math.PI / 2;
    vetro.position.z = 0.27 - 2.6 * Math.cos(Math.asin(0.87 / 2.6));
    orologio.add(vetro);

    // anse
    const forma = new THREE.Shape();
    forma.moveTo(-0.06, 0);
    forma.lineTo(0.06, 0);
    forma.quadraticCurveTo(0.065, 0.24, 0.045, 0.4);
    forma.lineTo(-0.045, 0.4);
    forma.quadraticCurveTo(-0.065, 0.24, -0.06, 0);
    const ansaG = new THREE.ExtrudeGeometry(forma, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 12 });
    ansaG.translate(0, 0, -0.1);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const a = new THREE.Mesh(ansaG, acciaioSat);
      a.position.set(sx * 0.47, sy * 0.84, -0.06);
      a.rotation.z = sy > 0 ? 0 : Math.PI;
      a.rotation.x = sy > 0 ? -0.32 : 0.32;
      orologio.add(a);
    }
    // corona
    const corona = new THREE.Mesh(new THREE.CylinderGeometry(o.corona === "cipolla" ? 0.17 : 0.13, o.corona === "cipolla" ? 0.17 : 0.13, 0.22, 28), acciaio);
    corona.rotation.z = Math.PI / 2;
    corona.position.set(1.12, 0, 0);
    orologio.add(corona);
    if (o.pulsanti) {
      for (const ang of [0.6, -0.6]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 20), acciaio);
        p.rotation.z = Math.PI / 2 - ang;
        p.position.set(Math.cos(ang) * 1.1, Math.sin(ang) * 1.1, 0);
        orologio.add(p);
      }
    }

    // fondello con incisione (texture disegnata in canvas)
    const tela = document.createElement("canvas");
    tela.width = tela.height = 1024;
    const texF = new THREE.CanvasTexture(tela);
    texF.colorSpace = THREE.SRGBColorSpace;
    const fondello = new THREE.Mesh(new THREE.CircleGeometry(0.8, 96), new THREE.MeshPhysicalMaterial({ map: texF, metalness: 1, roughness: 0.32, color: 0xffffff }));
    fondello.position.z = -0.365;
    fondello.rotation.y = Math.PI;
    orologio.add(fondello);
    const incidi = (testo: string) => {
      const c = tela.getContext("2d")!;
      const g = c.createRadialGradient(420, 380, 40, 512, 512, 520);
      g.addColorStop(0, "#e8e6e1");
      g.addColorStop(1, "#a9abaf");
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 1024);
      c.strokeStyle = "rgba(255,255,255,0.08)";
      for (let r = 60; r < 512; r += 6) {
        c.beginPath();
        c.arc(512, 512, r, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = "rgba(18,19,20,0.6)";
      c.textAlign = "center";
      c.textBaseline = "middle";
      const anello = `TEMPO PERSO · ${o.nome.toUpperCase()} · ACCIAIO 316L · ${o.impermeabilita.toUpperCase()} · ALESSANDRIA · `;
      c.font = `500 34px ${getComputedStyle(document.body).getPropertyValue("--font-mono") || "monospace"}`;
      const passo = (Math.PI * 2) / anello.length;
      for (let i = 0; i < anello.length; i++) {
        c.save();
        c.translate(512, 512);
        c.rotate(i * passo);
        c.fillText(anello[i], 0, -400);
        c.restore();
      }
      if (testo.trim()) {
        const fam = getComputedStyle(document.body).getPropertyValue("--font-gilda") || "serif";
        const corpo = testo.length > 14 ? 64 : testo.length > 9 ? 80 : 100;
        c.font = `${corpo}px ${fam}`;
        c.fillStyle = "rgba(255,255,255,0.5)";
        c.fillText(testo.trim(), 512, 515);
        c.fillStyle = "rgba(18,19,20,0.7)";
        c.fillText(testo.trim(), 512, 512);
      }
      texF.needsUpdate = true;
      disegna();
    };
    incidi(incisione);

    // cinturino: due fasce curvate dietro le anse
    const cinturino = new THREE.Group();
    orologio.add(cinturino);
    const fascia = () => {
      const g = new THREE.BoxGeometry(0.8, 1.9, 0.07, 1, 24, 1);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) + 0.95;
        pos.setZ(i, pos.getZ(i) - y * y * 0.32);
      }
      g.computeVertexNormals();
      return g;
    };
    const geoF = fascia();
    const matC = new THREE.MeshPhysicalMaterial({ color: 0x333333, roughness: 0.6, metalness: 0, sheen: 0.4 });
    const su = new THREE.Mesh(geoF, matC);
    su.position.set(0, 1.18 + 0.95, -0.1);
    const giu = new THREE.Mesh(geoF, matC);
    giu.rotation.z = Math.PI;
    giu.position.set(0, -1.18 - 0.95, -0.1);
    cinturino.add(su, giu);
    const maglie = document.createElement("canvas");
    maglie.width = 128;
    maglie.height = 512;
    {
      const c = maglie.getContext("2d")!;
      c.fillStyle = "#e9e9e9";
      c.fillRect(0, 0, 128, 512);
      for (let y = 0; y < 512; y += 48) {
        c.fillStyle = "#6f7277";
        c.fillRect(0, y, 128, 3);
        c.fillStyle = "#ffffff";
        c.fillRect(0, y + 3, 128, 2);
      }
      c.fillStyle = "#8d9096";
      c.fillRect(38, 0, 2, 512);
      c.fillRect(88, 0, 2, 512);
    }
    const texMaglie = new THREE.CanvasTexture(maglie);
    texMaglie.colorSpace = THREE.SRGBColorSpace;
    const vestiCinturino = (m: Materiale, t: string) => {
      matC.map = m === "acciaio" ? texMaglie : null;
      matC.needsUpdate = true;
      matC.color.set(t);
      matC.metalness = m === "acciaio" ? 1 : 0;
      matC.roughness = m === "acciaio" ? 0.32 : m === "camoscio" ? 0.95 : 0.55;
      matC.sheen = m === "camoscio" ? 1 : 0.3;
      disegna();
    };
    vestiCinturino(materiale, tinta);

    const scala = 0.8 + (o.diametro - 36) * 0.035;
    orologio.scale.setScalar(scala);

    // interazione: trascina per girare, inerzia, frecce
    let rotY = -0.5, rotX = 0.18, velY = 0, velX = 0, trascina = false, ultimoX = 0, ultimoY = 0, fermo = 0;
    let animando = false;
    const dentro = (e: PointerEvent) => {
      trascina = true;
      ultimoX = e.clientX;
      ultimoY = e.clientY;
      el.setPointerCapture(e.pointerId);
      gsap.killTweensOf(stato);
      avvia();
    };
    const stato = { y: rotY, x: rotX };
    const muovi = (e: PointerEvent) => {
      if (!trascina) return;
      velY = (e.clientX - ultimoX) * 0.009;
      velX = (e.clientY - ultimoY) * 0.006;
      ultimoX = e.clientX;
      ultimoY = e.clientY;
    };
    const fuori = () => {
      trascina = false;
    };
    el.addEventListener("pointerdown", dentro);
    el.addEventListener("pointermove", muovi);
    el.addEventListener("pointerup", fuori);
    el.addEventListener("pointercancel", fuori);
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") velY = -0.12;
      else if (e.key === "ArrowRight") velY = 0.12;
      else return;
      e.preventDefault();
      avvia();
    };
    el.addEventListener("keydown", tasti);

    const tick = () => {
      if (!animando) {
        rotY += velY;
        rotX = Math.max(-0.6, Math.min(0.6, rotX + velX));
        if (!trascina) {
          velY *= 0.94;
          velX *= 0.9;
        } else {
          velY *= 0.5;
          velX *= 0.5;
        }
        stato.y = rotY;
        stato.x = rotX;
      } else {
        rotY = stato.y;
        rotX = stato.x;
      }
      orologio.rotation.y = rotY;
      orologio.rotation.x = rotX;
      renderer.render(scena, camera);
      if (!trascina && !animando && Math.abs(velY) < 0.0005 && Math.abs(velX) < 0.0005) {
        if (++fermo > 10) {
          raf = 0;
          return;
        }
      } else fermo = 0;
      raf = requestAnimationFrame(tick);
    };
    function avvia() {
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function disegna() {
      if (pronto) avvia();
    }
    const gira = (v: Props["vista"]) => {
      if (!v) return;
      const y = v === "fronte" ? 0 : v === "fianco" ? -Math.PI / 2 + 0.25 : Math.PI;
      // percorso più breve
      const base = Math.round((stato.y - y) / (Math.PI * 2)) * Math.PI * 2;
      velY = velX = 0;
      animando = true;
      avvia();
      gsap.to(stato, { y: y + base, x: v === "fianco" ? 0.05 : 0.12, duration: 1.1, ease: "tp.molla", onComplete: () => { animando = false; } });
    };
    // giro d'ingresso
    gsap.from(stato, { y: -2.6, duration: 1.6, ease: "tp.molla", onStart: () => { animando = true; avvia(); }, onComplete: () => { animando = false; } });

    const ridim = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.8 ? 9.4 : 7.2;
      camera.updateProjectionMatrix();
      avvia();
    };
    const ro = new ResizeObserver(ridim);
    ro.observe(el);
    ridim();

    api.current = { cinturino: vestiCinturino, incidi, gira };
    pronto = true;
    avvia();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", dentro);
      el.removeEventListener("pointermove", muovi);
      el.removeEventListener("pointerup", fuori);
      el.removeEventListener("pointercancel", fuori);
      el.removeEventListener("keydown", tasti);
      renderer.dispose();
      pmrem.dispose();
      scena.traverse((x) => {
        const m = x as THREE.Mesh;
        m.geometry?.dispose();
      });
      el.removeChild(renderer.domElement);
      api.current = null;
    };
    // il modello si ricrea solo cambiando orologio
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.slug]);

  useEffect(() => api.current?.cinturino(materiale, tinta), [materiale, tinta]);
  useEffect(() => api.current?.incidi(incisione), [incisione]);
  useEffect(() => api.current?.gira(vista), [vista]);

  return <div ref={box} className="vista360" tabIndex={0} aria-label={`Modello 3D del ${o.nome}: trascina o usa le frecce per girarlo`} role="img" data-cursore />;
}
