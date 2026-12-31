"use client";

import { useEffect } from "react";
import { caricaGsap, dopoInterazione, movimentoRidotto } from "@/lib/gsap";
import { useStato } from "./Stato";

/**
 * Movimento di pagina, poco e leggero: i ritagli con `data-deriva` ruotano e salgono di pochi
 * pixel seguendo lo scroll (solo transform). Tutto il resto è fermo e già visibile:
 * se questo script non parte, la pagina è identica. Con "Riduci animazioni" non parte.
 */
export function Movimento() {
  const { riduci } = useStato();

  useEffect(() => {
    if (riduci || movimentoRidotto()) return;
    let vivo = true;
    let pulisci = () => {};
    const annulla = dopoInterazione(() =>
      caricaGsap().then(({ gsap }) => {
        if (!vivo) return;
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.utils.toArray<HTMLElement>("[data-deriva]").forEach((el) => {
            const gradi = Number(el.dataset.deriva) || 0;
            gsap.fromTo(
              el,
              { rotation: -gradi, y: 16 },
              { rotation: gradi, y: -16, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
            );
          });
        });
        pulisci = () => mm.revert();
      }),
    );
    return () => {
      vivo = false;
      annulla();
      pulisci();
    };
  }, [riduci]);

  return null;
}
