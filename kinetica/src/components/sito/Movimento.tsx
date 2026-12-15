"use client";

// Movimento del sito: righe dei titoli, linee cinetiche disegnate dallo scroll, parallasse leggera.
// Tutto con transform/opacity; con "riduci movimento" non parte niente e si vede tutto fermo.

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) {
      document.documentElement.classList.add("fermo");
      return;
    }
    let pulisci = () => {};
    quandoLibero(() => {
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        const ctx = gsap.context(() => {
          gsap.utils.toArray<HTMLElement>("[data-righe]").forEach((el) => {
            gsap.fromTo(
              el.querySelectorAll(".riga-dentro"),
              { yPercent: 105 },
              { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 88%", once: true } },
            );
          });
          gsap.utils.toArray<SVGSVGElement>("[data-linee]").forEach((svg) => {
            gsap.fromTo(
              svg.querySelectorAll("[data-linea]"),
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, ease: "none", stagger: 0.12, scrollTrigger: { trigger: svg, start: "top 95%", end: "bottom 35%", scrub: 0.6 } },
            );
          });
          gsap.utils.toArray<HTMLElement>("[data-scia]").forEach((el) => {
            gsap.to(el, { yPercent: Number(el.dataset.scia) || -12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
          });
          gsap.utils.toArray<HTMLElement>("[data-entra]").forEach((el) => {
            gsap.from(el, { y: 28, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
          });
        });
        ScrollTrigger.refresh();
        pulisci = () => ctx.revert();
      });
    });
    return () => pulisci();
  }, []);
  return null;
}
