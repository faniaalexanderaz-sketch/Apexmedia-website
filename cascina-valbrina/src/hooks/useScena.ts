"use client";

import { useEffect, type DependencyList, type RefObject } from "react";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";
import { usePreferenze } from "@/lib/store";

type Pacchetto = Awaited<ReturnType<typeof caricaGsap>>;

/**
 * Monta le animazioni GSAP di una sezione dentro un gsap.context: si smontano da sole
 * quando la sezione esce o quando si accende "Riduci animazioni" (e ripartono se si spegne).
 */
export function useScena<T extends HTMLElement>(ref: RefObject<T | null>, monta: (p: Pacchetto, el: T) => void | (() => void), deps: DependencyList = []) {
  const ridotto = usePreferenze((s) => s.ridotto);
  useEffect(() => {
    if (movimentoRidotto()) return;
    let vivo = true;
    let ctx: { revert: () => void } | undefined;
    let extra: void | (() => void);
    caricaGsap().then((p) => {
      if (!vivo || !ref.current) return;
      const el = ref.current;
      ctx = p.gsap.context(() => {
        extra = monta(p, el);
      }, el);
    });
    return () => {
      vivo = false;
      if (typeof extra === "function") extra();
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ridotto, ...deps]);
}

/** Aspetta che il visitatore abbia passato il gate dell'età. */
export function dopoIlGate(fn: () => void) {
  if (document.documentElement.dataset.eta === "ok") {
    fn();
    return () => {};
  }
  window.addEventListener("cv:entra", fn, { once: true });
  return () => window.removeEventListener("cv:entra", fn);
}
