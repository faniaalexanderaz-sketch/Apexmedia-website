"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Il movimento legato allo scorrimento, caricato dopo il primo disegno (vedi Pigri.tsx):
 * scorrimento morbido (Lenis) e i ritagli che derivano di pochi punti mentre passano.
 * Solo transform. Con "riduci movimento" non parte niente: la pagina è già completa così.
 * L'ingresso dell'apertura è in CSS, così non aspetta questo file.
 */
export default function Movimento() {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = document.documentElement;
        root.classList.add("mosso");

        const lenis = new Lenis({ lerp: 0.14, anchors: { offset: -72 } });
        lenis.on("scroll", ScrollTrigger.update);
        const tic = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tic);
        gsap.ticker.lagSmoothing(0);
        // il cassetto aperto ferma lo scorrimento della pagina
        const mo = new MutationObserver(() => (root.classList.contains("bloccato") ? lenis.stop() : lenis.start()));
        mo.observe(root, { attributes: true, attributeFilter: ["class"] });

        // i ritagli scorrono un filo più piano della pagina
        gsap.utils.toArray<HTMLElement>("[data-deriva]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: 7 },
            { yPercent: -7, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.4 } },
          );
        });

        // dopo il cambio Giorno/Notte le misure della pagina sono altre
        const rimisura = () => requestAnimationFrame(() => ScrollTrigger.refresh());
        window.addEventListener("vetro:modo", rimisura);

        return () => {
          window.removeEventListener("vetro:modo", rimisura);
          mo.disconnect();
          gsap.ticker.remove(tic);
          lenis.destroy();
          root.classList.remove("mosso");
        };
      });
    },
    { scope: "#contenuto" },
  );
  return null;
}
