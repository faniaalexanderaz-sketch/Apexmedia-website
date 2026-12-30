"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Movimento della home, caricato quando il browser è libero (MovimentoPigro).
 * Solo transform e opacità. Lo stato di partenza lo mette GSAP, mai il CSS: senza script, o con il
 * movimento ridotto, ogni cosa è già al suo posto. Le confezioni dell'apertura si posano in CSS.
 */
export default function Movimento() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // I ritagli sotto la piega si posano sul loro ripiano quando arrivano.
      gsap.utils.toArray<HTMLElement>("[data-posa='giu']").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        const foto = el.querySelector("img");
        const ombra = el.querySelector(".ritaglio-ombra");
        const tl = gsap.timeline({
          defaults: { duration: 0.6, ease: "power3.out" },
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
        tl.from(foto, { y: -56, rotation: -3, autoAlpha: 0 });
        if (ombra) tl.from(ombra, { scale: 0.5, autoAlpha: 0 }, 0);
      });

      // Le erbe a cavallo di due sezioni scivolano piano con lo scroll.
      gsap.utils.toArray<HTMLElement>("[data-posa='scivola']").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -10, rotation: 8 },
          {
            yPercent: 14,
            rotation: 20,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });

      // Il cartellino del prezzo dondola una volta sola, appeso al suo foro.
      gsap.utils.toArray<HTMLElement>("[data-cartellino]").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        gsap.from(el, {
          rotation: 26,
          duration: 1.4,
          ease: "elastic.out(1, 0.32)",
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        });
      });
    });

    const aggiorna = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(aggiorna);
    window.addEventListener("load", aggiorna);
    return () => window.removeEventListener("load", aggiorna);
  });

  return null;
}
