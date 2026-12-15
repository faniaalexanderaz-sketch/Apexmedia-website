"use client";

// GSAP e i plugin arrivano dopo il primo disegno: l'hero compare subito con il CSS.

type Pacchetto = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  SplitText: typeof import("gsap/SplitText").SplitText;
  DrawSVGPlugin: typeof import("gsap/DrawSVGPlugin").DrawSVGPlugin;
  MotionPathPlugin: typeof import("gsap/MotionPathPlugin").MotionPathPlugin;
  Flip: typeof import("gsap/Flip").Flip;
};

let promessa: Promise<Pacchetto> | null = null;

export function caricaGsap(): Promise<Pacchetto> {
  if (!promessa) {
    promessa = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
      import("gsap/DrawSVGPlugin"),
      import("gsap/MotionPathPlugin"),
      import("gsap/Flip"),
    ]).then(([g, st, sp, dr, mp, fl]) => {
      g.gsap.registerPlugin(st.ScrollTrigger, sp.SplitText, dr.DrawSVGPlugin, mp.MotionPathPlugin, fl.Flip);
      return {
        gsap: g.gsap,
        ScrollTrigger: st.ScrollTrigger,
        SplitText: sp.SplitText,
        DrawSVGPlugin: dr.DrawSVGPlugin,
        MotionPathPlugin: mp.MotionPathPlugin,
        Flip: fl.Flip,
      };
    });
  }
  return promessa;
}

/** Movimento ridotto: dal sistema operativo o dall'interruttore nel piè di pagina. */
export function movimentoRidotto() {
  if (typeof window === "undefined") return true;
  return document.documentElement.dataset.movimento === "ridotto" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
