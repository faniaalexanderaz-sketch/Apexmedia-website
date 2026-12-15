// GSAP e Lenis arrivano dopo il primo disegno: la pagina si vede subito,
// le animazioni partono quando il browser è libero.

type Pacchetto = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

let promessa: Promise<Pacchetto> | null = null;

export function caricaGsap(): Promise<Pacchetto> {
  if (!promessa) {
    promessa = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
      g.gsap.registerPlugin(st.ScrollTrigger);
      return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
    });
  }
  return promessa;
}

export function quandoLibero(fn: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1200 });
  else setTimeout(fn, 250);
}

export const movimentoRidotto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Lenis = import("lenis").default;
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (lenis = l);
export const getLenis = () => lenis;

/** Scorre fino a un elemento (con Lenis se c'è). */
export function vaiA(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const l = getLenis();
  if (l) l.scrollTo(el, { offset: -72, duration: 1.1 });
  else el.scrollIntoView({ behavior: movimentoRidotto() ? "auto" : "smooth", block: "start" });
}
