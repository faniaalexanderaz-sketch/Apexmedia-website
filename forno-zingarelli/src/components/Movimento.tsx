"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Tutto il movimento della pagina, legato allo scorrimento (solo transform):
 * - [data-gira="gradi"]: le pizze ritagliate ruotano piano mentre passano
 * - [data-sposta="px"]: gli ingredienti si spostano di pochi pixel
 * Si carica dopo il primo disegno (vedi Contorno.tsx). Con "riduci movimento" non parte niente.
 */
export default function Movimento() {
  const pagina = useRef<HTMLElement | null>(typeof document === "undefined" ? null : document.getElementById("contenuto"));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-gira]").forEach((el) => {
          gsap.to(el, {
            rotation: Number(el.dataset.gira),
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-sposta]").forEach((el) => {
          gsap.to(el, {
            y: Number(el.dataset.sposta),
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          });
        });
      });
    },
    { scope: pagina },
  );

  return null;
}
