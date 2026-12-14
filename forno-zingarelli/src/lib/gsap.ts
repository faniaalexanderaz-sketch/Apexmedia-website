// GSAP arriva dopo il primo disegno della pagina: l'hero si anima solo con CSS,
// così il telefono non deve eseguire GSAP prima di mostrare la pizza.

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

/** Esegue fn quando il browser è libero (o dopo al massimo 1,5 s). */
export function quandoLibero(fn: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 });
  else setTimeout(fn, 300);
}

export const movimentoRidotto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
