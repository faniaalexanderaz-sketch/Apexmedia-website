"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useIdratato, useNegozio, usePreferenze } from "@/lib/store";
import { caricaGsap, movimentoRidotto } from "@/lib/gsap";

/** Legge lo stato salvato, accende Lenis (se il movimento non è ridotto) e lo collega a ScrollTrigger. */
export function Provider() {
  const ridotto = usePreferenze((s) => s.ridotto);
  const path = usePathname();

  useEffect(() => {
    Promise.resolve(useNegozio.persist.rehydrate()).then(() => useIdratato.setState({ pronto: true }));
    usePreferenze.setState({ ridotto: document.documentElement.dataset.movimento === "ridotto" });
  }, []);

  useEffect(() => {
    if (movimentoRidotto()) return;
    let spento = false;
    let pulisci = () => {};
    Promise.all([import("lenis"), caricaGsap()]).then(([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
      if (spento) return;
      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9, anchors: { offset: -72 } });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      pulisci = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => {
      spento = true;
      pulisci();
    };
  }, [ridotto]);

  // ogni pagina parte dall'alto, poi ScrollTrigger ricalcola
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
    caricaGsap().then(({ ScrollTrigger }) => requestAnimationFrame(() => ScrollTrigger.refresh()));
  }, [path]);

  return null;
}
