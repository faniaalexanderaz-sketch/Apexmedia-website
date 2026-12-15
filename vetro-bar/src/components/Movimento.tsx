"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

/**
 * Tutto il movimento legato allo scroll, caricato quando il browser è libero:
 * Lenis (scroll morbido), titoli che entrano per righe, linee di luce che si disegnano,
 * galleria dello spazio bloccata e fatta scorrere di lato. Solo transform e opacity,
 * tranne le linee di luce (stroke-dashoffset su path corti).
 */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) {
      document.documentElement.classList.add("fermo");
      return;
    }
    let pulisci = () => {};
    let vivo = true;

    quandoLibero(async () => {
      const [{ gsap, ScrollTrigger }, { default: Lenis }] = await Promise.all([caricaGsap(), import("lenis")]);
      if (!vivo) return;
      const root = document.documentElement;
      root.classList.add("mosso");

      const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -80 } });
      lenis.on("scroll", ScrollTrigger.update);
      const tic = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tic);
      gsap.ticker.lagSmoothing(0);
      // il cassetto aperto ferma lo scroll della pagina
      const mo = new MutationObserver(() => (root.classList.contains("bloccato") ? lenis.stop() : lenis.start()));
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });

      const ctx = gsap.context(() => {
        // titoli di sezione: le righe salgono da dietro una maschera
        gsap.utils.toArray<HTMLElement>("[data-righe]").forEach((el) => {
          gsap.fromTo(
            el.querySelectorAll(".g, .n"),
            { yPercent: 105 },
            { yPercent: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } },
          );
        });

        // linee di luce che si disegnano scorrendo
        gsap.utils.toArray<SVGPathElement>("[data-luce]").forEach((p) => {
          gsap.fromTo(
            p,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: p.closest("section") ?? p, start: "top 80%", end: "center 45%", scrub: 0.6 } },
          );
        });

        // galleria dello spazio: bloccata, scorre di lato
        const pista = document.querySelector<HTMLElement>("[data-spazio-pista]");
        const sezione = pista?.parentElement;
        if (pista && sezione) {
          const distanza = () => Math.max(0, pista.scrollWidth - window.innerWidth);
          gsap.to(pista, {
            x: () => -distanza(),
            ease: "none",
            scrollTrigger: {
              trigger: sezione,
              start: "top top",
              end: () => `+=${distanza()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        }
      });

      // dopo il cambio Giorno/Notte: i titoli dell'hero rientrano per righe
      const rientro = () => {
        gsap.fromTo(
          "[data-hero-titolo] .riga-in",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.07, overwrite: true },
        );
        gsap.fromTo(".hero-foto-cornice", { scale: 1.06 }, { scale: 1, duration: 1.1, ease: "expo.out", overwrite: true });
        requestAnimationFrame(() => ScrollTrigger.refresh());
      };
      window.addEventListener("vetro:modo", rientro);

      pulisci = () => {
        window.removeEventListener("vetro:modo", rientro);
        mo.disconnect();
        ctx.revert();
        gsap.ticker.remove(tic);
        lenis.destroy();
      };
    });

    return () => {
      vivo = false;
      pulisci();
    };
  }, []);
  return null;
}
