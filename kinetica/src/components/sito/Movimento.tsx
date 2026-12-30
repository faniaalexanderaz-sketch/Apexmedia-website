"use client";

// Un solo gesto: gli atleti si spostano appena rispetto al loro riquadro mentre si scorre.
// Solo transform. Con "riduci movimento", o se lo script non parte, la pagina è già completa.

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let pulisci = () => {};
    let vivo = true;
    quandoLibero(() => {
      caricaGsap().then(({ gsap }) => {
        if (!vivo) return;
        const ctx = gsap.context(() => {
          gsap.utils.toArray<HTMLElement>("[data-scia]").forEach((el) => {
            gsap.to(el, { yPercent: Number(el.dataset.scia), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
          });
          gsap.fromTo(".corsi-foto img", { xPercent: 6 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".corsi-foto", start: "top bottom", end: "center center", scrub: true } });
          gsap.fromTo(".prezzi-foto img", { xPercent: 5 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".prezzi-foto", start: "top bottom", end: "center center", scrub: true } });
        });
        pulisci = () => ctx.revert();
      });
    });
    return () => {
      vivo = false;
      pulisci();
    };
  }, []);
  return null;
}
