// Scena Three.js della hero: latta di caviale laccata nera con coperchio d'oro inciso.
// Costruita nel codice (nessun GLB da scaricare: ~0 KB di asset). Se arriva un GLB definitivo
// basta sostituire creaLatta() con un GLTFLoader: le API setProgresso/setPuntatore restano uguali.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface ScenaLatta {
  setProgresso(p: number): void;
  setPuntatore(x: number, y: number): void;
  /** Vista della scheda: trascinando si ruota la latta */
  trascina(dx: number, dy: number): void;
  ridimensiona(): void;
  fotogramma(tempo: number): void;
  avvia(): void;
  ferma(): void;
  distruggi(): void;
}

function texturaCoperchio(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(400, 380, 40, 512, 512, 560);
  grad.addColorStop(0, "#f6e6b8");
  grad.addColorStop(0.45, "#c9a24b");
  grad.addColorStop(1, "#7a5e22");
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(60,40,10,.55)";
  for (const [r, w] of [
    [470, 6],
    [430, 2],
    [415, 1],
    [250, 1.5],
  ] as const) {
    g.lineWidth = w;
    g.beginPath();
    g.arc(512, 512, r, 0, Math.PI * 2);
    g.stroke();
  }
  // scritta incisa sul bordo
  g.fillStyle = "rgba(60,40,10,.65)";
  g.font = "500 34px Georgia, serif";
  g.textAlign = "center";
  const scritta = "AURUM NOIR · MAISON DE L'EXCEPTIONNEL · CAVIALE D'ALLEVAMENTO · ";
  for (let i = 0; i < scritta.length; i++) {
    const a = (i / scritta.length) * Math.PI * 2;
    g.save();
    g.translate(512 + Math.sin(a) * 445, 512 - Math.cos(a) * 445);
    g.rotate(a);
    g.fillText(scritta[i], 0, 12);
    g.restore();
  }
  // monogramma AN
  g.save();
  g.translate(512 - 240, 512 - 160);
  g.scale(5, 5);
  g.fillStyle = "rgba(55,36,8,.75)";
  const p = new Path2D(
    "M29.6 6h3.2L17.4 56h-2.6zM29.6 6h3.6l15.4 50h-6.9zM21.2 38.6h19.6l.5 1.7H20.7zM47.6 8.2h1.8v47.9h-1.8zM47.6 6h5.8l21.2 50h-5.6zM72.8 6h1.8v50h-1.8z",
  );
  g.fill(p);
  g.beginPath();
  g.arc(85.5, 52.5, 4.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  // il tappo del cilindro mappa la texture ruotata: la raddrizziamo perché il monogramma si legga di fronte
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI / 2;
  return t;
}

function texturaOmbra(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(0,0,0,.85)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function creaScena(canvas: HTMLCanvasElement, opz: { perle?: number; vista?: boolean; toniPerle?: number[] } = {}): ScenaLatta {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 4.1, 10.4);

  const chiave = new THREE.DirectionalLight(0xffe2b0, 2.4);
  chiave.position.set(3, 6, 4);
  const controluce = new THREE.DirectionalLight(0x9fb4ff, 1.1);
  controluce.position.set(-4, 2, -5);
  scena.add(chiave, controluce);

  const oro = new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 1, roughness: 0.24 });
  const lacca = new THREE.MeshPhysicalMaterial({ color: 0x0b0a09, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });

  const latta = new THREE.Group();
  const R = 1.5;
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.62, 128, 1, true), lacca);
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(R, 96), lacca);
  fondo.rotation.x = Math.PI / 2;
  fondo.position.y = -0.31;
  const interno = new THREE.Mesh(
    new THREE.CylinderGeometry(R - 0.03, R - 0.03, 0.6, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x8a7a5c, metalness: 1, roughness: 0.4, side: THREE.BackSide }),
  );
  const filetto1 = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.012, 8, 180), oro);
  filetto1.rotation.x = Math.PI / 2;
  filetto1.position.y = 0.3;
  const filetto2 = filetto1.clone();
  filetto2.position.y = -0.08;
  latta.add(corpo, fondo, interno, filetto1, filetto2);

  // letto di perle
  const n = opz.perle ?? 1500;
  const perla = new THREE.SphereGeometry(0.058, 14, 10);
  const matPerla = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 });
  const perle = new THREE.InstancedMesh(perla, matPerla, n);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  const toni = opz.toniPerle ?? [0x1b1d1c, 0x22231f, 0x2c2a24, 0x3a3326, 0x16191a];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt(i / n) * (R - 0.1);
    const strato = i % 7 === 0 ? 0.05 : 0;
    m.makeTranslation(Math.cos(a) * r + (Math.random() - 0.5) * 0.02, 0.2 + strato + Math.random() * 0.03, Math.sin(a) * r + (Math.random() - 0.5) * 0.02);
    perle.setMatrixAt(i, m);
    perle.setColorAt(i, col.setHex(toni[i % toni.length]));
  }
  latta.add(perle);

  // coperchio
  const coperchio = new THREE.Group();
  const tappo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.07, 128), [
    oro,
    new THREE.MeshStandardMaterial({ map: texturaCoperchio(), metalness: 1, roughness: 0.28 }),
    oro,
  ]);
  const gonna = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.24, 128, 1, true), oro);
  gonna.position.y = -0.12;
  coperchio.add(tappo, gonna);
  coperchio.position.y = 0.34;
  latta.add(coperchio);

  const ombra = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), new THREE.MeshBasicMaterial({ map: texturaOmbra(), transparent: true, depthWrite: false }));
  ombra.rotation.x = -Math.PI / 2;
  ombra.position.y = -0.36;
  latta.add(ombra);

  latta.rotation.x = 0.12;
  scena.add(latta);

  let progresso = 0;
  let puntX = 0,
    puntY = 0,
    rotX = 0,
    rotY = 0;
  let raf = 0;
  let inizio = performance.now();
  let manoY = 0.6,
    manoX = 0,
    velY = 0;

  function aggiorna(tempo: number) {
    const e = progresso < 0.5 ? 4 * progresso ** 3 : 1 - (-2 * progresso + 2) ** 3 / 2; // easeInOutCubic
    // il coperchio sale e si appoggia dietro la latta, inclinato verso chi guarda: si vede il monogramma
    coperchio.position.y = 0.34 + e * 1.4;
    coperchio.position.z = -e * 2.05;
    coperchio.rotation.x = e ** 1.5 * 0.95;
    coperchio.rotation.y = e * 0.08;
    camera.position.y = 4.1 - e * 0.7;
    camera.position.z = 10.4 + e * 0.9;
    camera.lookAt(0, 0.4 + e * 0.6, 0);
    // il prodotto segue il cursore con inerzia
    if (opz.vista) {
      // inerzia del trascinamento
      manoY += velY;
      velY *= 0.94;
      latta.rotation.y = manoY;
      latta.rotation.x = 0.12 + manoX;
      return;
    }
    rotX += (puntY * 0.16 - rotX) * 0.05;
    rotY += (puntX * 0.4 - rotY) * 0.05;
    latta.rotation.x = 0.12 + rotX;
    latta.rotation.y = rotY + tempo * 0.08;
    latta.position.y = Math.sin(tempo * 0.9) * 0.04;
  }

  function disegna() {
    renderer.render(scena, camera);
  }

  function ciclo(ora: number) {
    aggiorna((ora - inizio) / 1000);
    disegna();
    raf = requestAnimationFrame(ciclo);
  }

  function ridimensiona() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  ridimensiona();

  return {
    setProgresso: (p) => (progresso = Math.min(1, Math.max(0, p))),
    setPuntatore: (x, y) => ((puntX = x), (puntY = y)),
    trascina(dx, dy) {
      velY = dx * 0.012;
      manoY += dx * 0.012;
      manoX = Math.max(-0.35, Math.min(0.5, manoX + dy * 0.006));
    },
    ridimensiona,
    fotogramma(tempo) {
      // per registrare il video mobile: anello perfetto di 6 s
      const fase = (tempo % 6) / 6;
      progresso = (1 - Math.cos(fase * Math.PI * 2)) / 2;
      rotX = 0;
      rotY = Math.sin(fase * Math.PI * 2) * 0.35;
      aggiorna(0);
      latta.rotation.y = rotY;
      latta.position.y = Math.sin(fase * Math.PI * 2) * 0.04;
      disegna();
    },
    avvia() {
      if (!raf) {
        inizio = performance.now() - 1;
        raf = requestAnimationFrame(ciclo);
      }
    },
    ferma() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    distruggi() {
      cancelAnimationFrame(raf);
      scena.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
