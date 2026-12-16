"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, registra, ridotto } from "@/lib/moto";

/** Scorrimento morbido (Lenis) collegato a ScrollTrigger, per le pagine che scorrono. Niente su reduced-motion. */
export function useLenis() {
  useEffect(() => {
    registra();
    if (ridotto()) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}
