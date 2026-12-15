"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero, setLenis } from "@/lib/gsap";

/**
 * Movimento di pagina: Lenis, titoli in Bodoni che entrano lettera per lettera, foto a tendina.
 * Solo transform e opacity, lento e senza rimbalzi. Con "riduci movimento" non parte niente.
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
      const lenis = new Lenis({ anchors: { offset: -((testata?.offsetHeight ?? 64) + 8) }, lerp: 0.1 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tic = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tic);
      gsap.ticker.lagSmoothing(0);
      if (document.documentElement.classList.contains("bloccato")) lenis.stop();

      const sotto = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-titolo]:not(.titolo--subito)").forEach((t) => {
          if (!sotto(t)) return;
          gsap.from(t.querySelectorAll(".lettera"), {
            yPercent: 60,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.028,
            scrollTrigger: { trigger: t, start: "top 85%", once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-tendina]").forEach((c) => {
          if (!sotto(c)) return;
          const tenda = c.querySelector(".foto-tenda");
          const img = c.querySelector("img");
          const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: "top 82%", once: true } });
          tl.fromTo(tenda, { scaleY: 1 }, { scaleY: 0, duration: 1.2, ease: "power3.inOut" });
          if (img) tl.from(img, { scale: 1.14, duration: 1.6, ease: "power3.out" }, 0);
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
