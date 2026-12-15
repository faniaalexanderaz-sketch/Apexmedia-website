"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero, setLenis } from "@/lib/gsap";

/** Lenis + animazioni allo scroll. Anima solo ciò che è ancora sotto lo schermo all'avvio. */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let annulla = () => {};
    let vivo = true;
    quandoLibero(async () => {
      const [{ gsap, ScrollTrigger }, { default: Lenis }] = await Promise.all([caricaGsap(), import("lenis")]);
      if (!vivo) return;
      const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const sotto = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-righe]").forEach((el) => {
          if (!sotto(el)) return;
          const righe = el.querySelectorAll(".riga > span");
          gsap.set(righe, { yPercent: 108 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () => gsap.to(righe, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }),
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-apri]").forEach((el) => {
          if (!sotto(el)) return;
          const cornice = el.querySelector(".cornice");
          const img = el.querySelector("img");
          if (!cornice) return;
          gsap.set(cornice, { clipPath: "inset(100% 0% 0% 0%)" });
          if (img) gsap.set(img, { scale: 1.18 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 85%",
            once: true,
            onEnter: () => {
              gsap.to(cornice, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" });
              if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: "expo.out" });
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-sale]").forEach((el) => {
          if (!sotto(el)) return;
          gsap.set(el, { y: 28, opacity: 0 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 90%",
            once: true,
            onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 1, ease: "power3.out" }),
          });
        });

        const hero = document.querySelector<HTMLElement>("[data-parallasse]");
        const heroImg = hero?.querySelector(".hero-foto-dentro");
        if (hero && heroImg) {
          gsap.fromTo(
            heroImg,
            { yPercent: -6, scale: 1.1 },
            { yPercent: 8, scale: 1.02, ease: "none", scrollTrigger: { trigger: hero, start: "top bottom", end: "bottom top", scrub: true } },
          );
        }

        gsap.utils.toArray<HTMLElement>(".lavoro-2, .lavoro-4, .lavoro-6").forEach((el) => {
          if (window.innerWidth < 900) return;
          gsap.fromTo(el, { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });

        const mappa = document.querySelector("[data-mappa]");
        if (mappa) {
          const tracce = mappa.querySelectorAll(".traccia");
          gsap.set(tracce, { strokeDasharray: 1, strokeDashoffset: 1 });
          gsap.set(mappa.querySelectorAll(".mappa-t, .mappa-spillo"), { opacity: 0 });
          ScrollTrigger.create({
            trigger: mappa,
            start: "top 80%",
            once: true,
            onEnter: () => {
              const tl = gsap.timeline();
              tl.to(tracce, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: 0.06 });
              tl.to(mappa.querySelectorAll(".mappa-t, .mappa-spillo"), { opacity: 1, duration: 0.6, stagger: 0.03 }, "-=0.5");
            },
          });
        }
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      annulla = () => {
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    });
    return () => {
      vivo = false;
      annulla();
    };
  }, []);
  return null;
}
