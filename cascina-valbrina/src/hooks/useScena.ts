"use client";

import { type DependencyList, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { movimentoRidotto } from "@/lib/gsap";
import { usePreferenze } from "@/lib/store";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Attrezzi = { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger };

/**
 * Animazioni GSAP di una sezione, con useGSAP: i selettori valgono solo dentro `ref` e tutto si
 * smonta da solo quando la sezione esce o quando si accende "Riduci animazioni" (e riparte se si
 * spegne). Con il movimento ridotto non parte niente: il contenuto è già visibile nel CSS.
 */
export function useScena<T extends HTMLElement>(ref: RefObject<T | null>, monta: (a: Attrezzi, el: T) => void | (() => void), deps: DependencyList = []) {
  const ridotto = usePreferenze((s) => s.ridotto);
  useGSAP(
    () => {
      if (!ref.current || movimentoRidotto()) return;
      return monta({ gsap, ScrollTrigger }, ref.current);
    },
    { scope: ref, dependencies: [ridotto, ...deps], revertOnUpdate: true },
  );
}

/** Aspetta che il visitatore abbia passato la soglia dell'età. */
export function dopoIlGate(fn: () => void) {
  if (document.documentElement.dataset.eta === "ok") {
    fn();
    return () => {};
  }
  window.addEventListener("cv:entra", fn, { once: true });
  return () => window.removeEventListener("cv:entra", fn);
}
