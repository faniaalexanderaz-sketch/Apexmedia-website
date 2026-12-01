// Stato condiviso tra la timeline GSAP (scroll) e la scena 3D (useFrame).
// GSAP anima questi numeri, la scena li legge a ogni fotogramma. Niente React state: zero re-render.

export type Qualita = "alta" | "media" | "leggera" | "nessuna";

export const S = {
  // apertura (0 → 1, a tempo, saltabile)
  intro: 0,
  // camera "di base" (posizione e punto guardato), animata dallo scroll
  cx: 0, cy: 0, cz: 0,
  tx: 0, ty: 0, tz: 0,
  // correzione del punto guardato sul telefono verticale (il testo sta sopra, la scena sotto e al centro)
  dxTel: 0, dyTel: 0,
  // momenti della scena
  coperchio: 0, // 0 chiuso → 1 aperto
  acceso: 0, // schermo del laptop
  schermo: 0, // 0 fuori → 1 la camera è dentro lo schermo
  esplosione: 0, // i telefoni si alzano e vanno a spirale
  spirale: 0, // viaggio lungo la spirale
  fuoco: 0, // profondità di campo (solo qualità alta)
  // input
  px: 0, py: 0, // puntatore -1..1
  // modalità
  qualita: "alta" as Qualita,
  cattura: false, // registrazione fotogramma per fotogramma: niente smorzamenti
  ridotto: false, // prefers-reduced-motion
};

/** Pose della camera (scena in metri; il piano di lavoro è a y = 0). */
export const POSE = {
  hero: { c: [1.0, 7.2, 10.6], t: [-0.9, 0.0, 0.3], tel: [2.4, 2.2] },
  laptop: { c: [0.8, 2.6, 5.0], t: [0.8, 1.0, -0.7], tel: [0, 0] },
  spiraleInizio: { c: [0.0, 3.8, 8.2], t: [0.0, 3.6, -0.8], tel: [1.6, 2.2] },
  spiraleFine: { c: [0.0, 9.8, 8.2], t: [0.0, 9.4, -0.8], tel: [1.6, 2.2] },
} as const;

export function decidiQualita(): Qualita {
  if (typeof window === "undefined") return "alta";
  try {
    const c = document.createElement("canvas");
    if (!c.getContext("webgl2") && !c.getContext("webgl")) return "nessuna";
  } catch {
    return "nessuna";
  }
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return "nessuna";
  const forza = new URLSearchParams(location.search).get("q");
  if (forza === "alta" || forza === "media" || forza === "leggera" || forza === "nessuna") return forza;
  const telefono = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || matchMedia("(pointer: coarse)").matches;
  if (telefono) return "leggera";
  if ((navigator.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) return "media";
  return "alta";
}

export const VIDEO_MAX: Record<Qualita, number> = { alta: 5, media: 4, leggera: 3, nessuna: 0 };
