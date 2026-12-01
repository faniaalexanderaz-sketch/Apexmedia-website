import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { LETTERE } from "@/components/Logo";

/** Rettangolo con angoli arrotondati, centrato. */
export function rettangolo(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * Superficie piatta arrotondata (uno schermo) con le UV che coprono la superficie
 * come object-fit: cover per un video con il rapporto dato (larghezza/altezza).
 */
export function superficie(w: number, h: number, r: number, rapportoVideo = w / h) {
  const g = new THREE.ShapeGeometry(rettangolo(w, h, r), 10);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rapporto = w / h;
  // cover: si ritaglia il lato in eccesso del video
  const sx = rapporto < rapportoVideo ? rapporto / rapportoVideo : 1;
  const sy = rapporto > rapportoVideo ? rapportoVideo / rapporto : 1;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + w / 2) / w;
    const v = (pos.getY(i) + h / 2) / h;
    uv.setXY(i, 0.5 + (u - 0.5) * sx, 0.5 + (v - 0.5) * sy);
  }
  uv.needsUpdate = true;
  return g;
}

/** Corpo di un dispositivo: lastra arrotondata con bordi smussati (come un telefono vero). */
export function corpo(w: number, h: number, r: number, spessore: number, smusso: number) {
  const g = new THREE.ExtrudeGeometry(rettangolo(w - smusso * 2, h - smusso * 2, Math.max(0.001, r - smusso)), {
    depth: spessore - smusso * 2,
    bevelEnabled: true,
    bevelThickness: smusso,
    bevelSize: smusso,
    bevelSegments: 5,
    curveSegments: 14,
  });
  g.translate(0, 0, -(spessore - smusso * 2) / 2);
  g.computeVertexNormals();
  return g;
}

/** Le lettere YBD del logo, estruse. Unità: quelle dell'SVG (larghezza ~306). */
export function lettereLogo(profondita: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${LETTERE.Y}"/><path d="${LETTERE.B}"/><path d="${LETTERE.D}"/></svg>`;
  const dati = new SVGLoader().parse(svg);
  const forme: THREE.Shape[] = [];
  for (const p of dati.paths) forme.push(...SVGLoader.createShapes(p));
  const g = new THREE.ExtrudeGeometry(forme, {
    depth: profondita,
    bevelEnabled: true,
    bevelThickness: 2.2,
    bevelSize: 1.6,
    bevelSegments: 3,
    curveSegments: 10,
  });
  return g;
}

/** La scia lime della D e la tacca: tubi lungo le stesse curve dell'SVG. */
export function sciaLogo() {
  const curva1 = new THREE.CubicBezierCurve3(
    new THREE.Vector3(296, 8, 0),
    new THREE.Vector3(318, 22, 0),
    new THREE.Vector3(326, 78, 0),
    new THREE.Vector3(296, 92, 0),
  );
  const curva2 = new THREE.CubicBezierCurve3(
    new THREE.Vector3(312, 20, 0),
    new THREE.Vector3(326, 36, 0),
    new THREE.Vector3(326, 64, 0),
    new THREE.Vector3(312, 80, 0),
  );
  const tacca = new THREE.LineCurve3(new THREE.Vector3(247, 62, 0), new THREE.Vector3(256, 38, 0));
  return [
    new THREE.TubeGeometry(curva1, 40, 3.2, 10, false),
    new THREE.TubeGeometry(curva2, 40, 2.2, 10, false),
    new THREE.TubeGeometry(tacca, 4, 3.6, 10, false),
  ];
}
