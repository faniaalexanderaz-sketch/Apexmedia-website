"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero, setLenis } from "@/lib/gsap";

/**
 * Movimento di pagina: scorrimento morbido (Lenis) e titoli che entrano per righe con maschera.
 * Tutto parte quando il browser è libero; con "riduci movimento" non parte niente.
 */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let pulisci = () => {};
    let vivo = true;
    quandoLibero(async () => {
      const [{ gsap, ScrollTrigger }, { default: Lenis }] = await Promise.all([caricaGsap(), import("lenis")]);
      if (!vivo) return;

      const testata = document.querySelector<HTMLElement>(".testata");
      const lenis = new Lenis({ anchors: { offset: -((testata?.offsetHeight ?? 70) + 8) }, lerp: 0.12 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tic = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tic);
      gsap.ticker.lagSmoothing(0);
      if (document.documentElement.classList.contains("bloccato")) lenis.stop();

      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-titolo]").forEach((t) => {
          const righe = t.querySelectorAll(".riga-dentro");
          const r = t.getBoundingClientRect();
          if (r.top < window.innerHeight) return; // già visibile: non lo nascondo sotto gli occhi
          gsap.from(righe, {
            yPercent: 110,
            rotate: 2,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.09,
            scrollTrigger: { trigger: t, start: "top 88%", once: true },
          });
        });
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      pulisci = () => {
        ctx.revert();
        gsap.ticker.remove(tic);
        lenis.destroy();
        setLenis(null);
      };
    });
    return () => {
      vivo = false;
      pulisci();
    };
  }, []);
  return null;
}
