// GSAP arriva dopo il primo disegno: la pagina si vede subito,
// gli oggetti cominciano a ruotare quando il browser è libero.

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

/** Scorre fino a un elemento, con lo scorrimento del browser. */
export function vaiA(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: movimentoRidotto() ? "auto" : "smooth", block: "start" });
}
