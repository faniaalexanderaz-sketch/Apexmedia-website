"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

/**
 * Due soli gesti legati allo scorrimento, oltre ai pezzi del manifesto che battono all'inizio (CSS):
 * i barbieri si avvicinano faccia a faccia e le forbici tagliano "spettinato".
 * Lo stato finale è già nel CSS: se lo script non parte non manca niente.
 */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let vivo = true;
    let pulisci = () => {};
    quandoLibero(async () => {
      const { gsap } = await caricaGsap();
      if (!vivo) return;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-verso]").forEach((b) => {
          gsap.from(b, { xPercent: 26 * Number(b.dataset.verso), ease: "none", scrollTrigger: { trigger: ".ring", start: "top bottom", end: "bottom 85%", scrub: 0.4 } });
        });
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".taglio", start: "top 45%", once: true } });
        tl.from(".forbici", { xPercent: 45, duration: 0.5, ease: "power3.in" })
          .from(".taglio-sopra", { x: 0, y: 0, rotation: 0, duration: 0.35, ease: "power4.out" }, "-=0.08")
          .from(".taglio-sotto", { x: 0, y: 0, rotation: 0, duration: 0.35, ease: "power4.out" }, "<");
      });
      pulisci = () => ctx.revert();
    });
    return () => {
      vivo = false;
      pulisci();
    };
  }, []);
  return null;
}
