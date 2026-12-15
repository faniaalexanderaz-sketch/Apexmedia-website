"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { movimentoRidotto } from "@/lib/preferenze";

let istanza: Lenis | null = null;
export const lenis = () => istanza;

/** Lenis collegato al ticker di GSAP. Spento con "Riduci animazioni" e nell'area clienti (deve sembrare un'app). */
export function ScorrimentoMorbido() {
  const path = usePathname();
  const area = path.startsWith("/area-clienti");

  useEffect(() => {
    if (area || movimentoRidotto()) return;
    const l = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false });
    istanza = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      istanza = null;
    };
  }, [area]);

  // a ogni cambio pagina si riparte dall'alto
  useEffect(() => {
    istanza?.scrollTo(0, { immediate: true });
  }, [path]);

  return null;
}
