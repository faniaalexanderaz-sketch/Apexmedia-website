"use client";

import { useEffect } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

/** Un solo movimento: mentre scorri la testata scende dietro la testa. Solo transform. */
export function Movimento() {
  useEffect(() => {
    if (movimentoRidotto()) return;
    let pulisci = () => {};
    let vivo = true;
    quandoLibero(async () => {
      const { gsap } = await caricaGsap();
      if (!vivo) return;
      const ctx = gsap.context(() => {
        gsap.to(".copertina-testata", {
          yPercent: 34,
          ease: "none",
          scrollTrigger: { trigger: ".copertina", start: "top top", end: "bottom top", scrub: true },
        });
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
