"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

/** L'unico movimento del sito: ogni oggetto ruota di pochi gradi mentre la pagina scorre. */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let vivo = true;
    let annulla = () => {};
    quandoLibero(async () => {
      const { gsap } = await caricaGsap();
      if (!vivo) return;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-gira]").forEach((el) => {
          const gradi = Number(el.dataset.gira);
          const primo = !!el.closest(".apertura");
          // Le forbici partono ferme (la pagina è già sullo schermo), gli altri passano dal centro.
          gsap.fromTo(
            el,
            { rotation: primo ? 0 : -gradi / 2 },
            {
              rotation: primo ? gradi : gradi / 2,
              ease: "none",
              scrollTrigger: {
                trigger: primo ? ".apertura" : el.closest(".oggetto"),
                start: primo ? "top top" : "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      });
      annulla = () => ctx.revert();
    });
    return () => {
      vivo = false;
      annulla();
    };
  }, []);
  return null;
}
