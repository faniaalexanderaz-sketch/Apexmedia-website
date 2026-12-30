// GSAP arriva dopo il primo disegno: l'apertura si anima solo con CSS,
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

/** Movimento ridotto: preferenza del sistema o interruttore "Riduci animazioni" del sito. */
export const movimentoRidotto = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.movimento === "ridotto";

/**
 * Esegue fn al primo segno di vita dell'utente (scroll, tocco, tasto, mouse).
 * Prima di allora sotto la prima schermata non c'è niente da animare: la pagina resta leggera.
 */
let interagito = false;
export function dopoInterazione(fn: () => void) {
  if (interagito) {
    fn();
    return () => {};
  }
  const eventi = ["scroll", "wheel", "pointerdown", "touchstart", "keydown", "mousemove"] as const;
  const via = () => eventi.forEach((e) => window.removeEventListener(e, parti));
  const parti = () => {
    interagito = true;
    via();
    fn();
  };
  eventi.forEach((e) => window.addEventListener(e, parti, { passive: true, once: true }));
  return via;
}
