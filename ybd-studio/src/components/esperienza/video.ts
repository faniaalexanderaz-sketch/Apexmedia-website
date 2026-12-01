import * as THREE from "three";

/**
 * I video veri del portfolio come texture. Ogni video si crea solo quando serve,
 * finché non ha fotogrammi si vede la sua copertina. Il regista (in Scena) decide
 * a ogni fotogramma quali possono girare: al massimo VIDEO_MAX insieme, gli altri in pausa.
 */

type Voce = {
  video: HTMLVideoElement | null;
  videoTex: THREE.VideoTexture | null;
  copertina: THREE.Texture;
  vuole: number; // importanza in questo fotogramma (0 = non serve)
};

const voci = new Map<string, Voce>();
const caricatore = new THREE.TextureLoader();

function voce(slug: string): Voce {
  let v = voci.get(slug);
  if (!v) {
    const copertina = caricatore.load(`/portfolio/${slug}.jpg`);
    copertina.colorSpace = THREE.SRGBColorSpace;
    v = { video: null, videoTex: null, copertina, vuole: 0 };
    voci.set(slug, v);
  }
  return v;
}

/** La texture da mostrare adesso per questo video (copertina finché il video non è pronto). */
export function texturePer(slug: string): THREE.Texture {
  const v = voce(slug);
  if (v.video && v.videoTex && v.video.readyState >= 2) return v.videoTex;
  return v.copertina;
}

/** Uno schermo chiede il suo video con una certa importanza (più alta = più vicino e visibile). */
export function chiedi(slug: string, importanza: number) {
  const v = voce(slug);
  v.vuole = Math.max(v.vuole, importanza);
}

/** Chiamato una volta per fotogramma dopo che tutti gli schermi hanno chiesto. */
export function regia(massimo: number) {
  const ordinati = [...voci.entries()].filter(([, v]) => v.vuole > 0).sort((a, b) => b[1].vuole - a[1].vuole);
  const giocano = new Set(ordinati.slice(0, massimo).map(([s]) => s));
  for (const [slug, v] of voci) {
    if (giocano.has(slug)) {
      if (!v.video) {
        const el = document.createElement("video");
        el.src = `/portfolio/${slug}-anteprima.mp4`;
        el.muted = true;
        el.loop = true;
        el.playsInline = true;
        el.preload = "auto";
        el.crossOrigin = "anonymous";
        el.setAttribute("playsinline", "");
        el.setAttribute("muted", "");
        v.video = el;
        const t = new THREE.VideoTexture(el);
        t.colorSpace = THREE.SRGBColorSpace;
        v.videoTex = t;
      }
      if (v.video.paused) v.video.play().catch(() => {});
    } else if (v.video && !v.video.paused) {
      v.video.pause();
    }
    v.vuole = 0;
  }
}

export function fermaTutto() {
  for (const v of voci.values()) v.video?.pause();
}
