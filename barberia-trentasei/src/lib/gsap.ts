// GSAP e Lenis arrivano dopo il primo disegno: l'hero si anima solo con CSS,
// così il telefono mostra la pagina prima di eseguire le animazioni (Lighthouse > 90).

type Pacchetto = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  Flip: typeof import("gsap/Flip").Flip;
};

let promessa: Promise<Pacchetto> | null = null;

export function caricaGsap(): Promise<Pacchetto> {
  if (!promessa) {
    promessa = Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/Flip")]).then(([g, st, f]) => {
      g.gsap.registerPlugin(st.ScrollTrigger, f.Flip);
      return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger, Flip: f.Flip };
    });
  }
  return promessa;
}

/** Esegue fn quando il browser è libero (o dopo al massimo 1,5 s). */
export function quandoLibero(fn: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 });
  else setTimeout(fn, 300);
}

export const movimentoRidotto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lenis vive qui, così il cassetto lo può fermare e i link lo possono usare.
type Lenis = import("lenis").default;
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (lenis = l);
export const getLenis = () => lenis;
